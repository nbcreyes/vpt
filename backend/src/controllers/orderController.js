import { PurchaseOrder } from "../models/PurchaseOrder.js";
import { CacheService } from "../services/CacheService.js";
import { StorageService } from "../services/StorageService.js";
import { WebhookService } from "../services/WebhookService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { generatePoNumber } from "../utils/generatePoNumber.js";
import { getIO } from "../config/socket.js";

function computeTotals(po) {
  po.lineItems.forEach((item) => {
    item.total = item.quantity * item.unitPrice;
  });
  po.subtotal = po.lineItems.reduce((sum, i) => sum + i.total, 0);
  po.taxAmount = po.subtotal * (po.taxRate / 100);
  po.totalAmount = po.subtotal + po.taxAmount;
}

async function emitAndWebhook(tenantId, socketEvent, socketData, webhookEvent, webhookData) {
  getIO().to(`tenant:${tenantId}`).emit(socketEvent, socketData);
  await WebhookService.dispatch(tenantId, webhookEvent, webhookData);
}

export const listOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, vendorId, from, to } = req.query;
  const tenantId = req.tenant._id;
  const cacheKey = `orders:${tenantId}:p:${page}:${status ?? "all"}:${vendorId ?? "all"}`;

  const cached = await CacheService.get(cacheKey);
  if (cached) return res.json(cached);

  const filter = { tenantId };
  if (status) filter.status = status;
  if (vendorId) filter.vendorId = vendorId;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    PurchaseOrder.find(filter)
      .populate("vendorId", "name category")
      .populate("requestedBy", "email")
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    PurchaseOrder.countDocuments(filter),
  ]);

  const result = { orders, total, page: Number(page), pages: Math.ceil(total / limit) };
  await CacheService.set(cacheKey, result, 120);
  res.json(result);
});

export const getOrder = asyncHandler(async (req, res) => {
  const cacheKey = `order:${req.params.id}`;
  const cached = await CacheService.get(cacheKey);
  if (cached) return res.json(cached);

  const order = await PurchaseOrder.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  })
    .populate("vendorId", "name email category")
    .populate("requestedBy", "email role")
    .populate("approvedBy", "email role")
    .populate("statusHistory.changedBy", "email");

  if (!order) throw new AppError("Purchase order not found", 404);

  await CacheService.set(cacheKey, order, 300);
  res.json(order);
});

export const createOrder = asyncHandler(async (req, res) => {
  const poNumber = await generatePoNumber(req.tenant._id);

  const order = new PurchaseOrder({
    ...req.body,
    tenantId: req.tenant._id,
    poNumber,
    requestedBy: req.user._id,
    status: "draft",
  });

  computeTotals(order);
  order.statusHistory.push({
    status: "draft",
    changedBy: req.user._id,
    note: "Order created",
  });

  await order.save();
  await CacheService.bustOrders(req.tenant._id);

  await emitAndWebhook(
    req.tenant._id,
    "po:created",
    { poId: order._id, poNumber, total: order.totalAmount, createdBy: req.user.email },
    "order.created",
    { poId: order._id, poNumber, total: order.totalAmount }
  );

  req.auditResource = "order";
  req.auditResourceId = order._id.toString();
  req.auditAfter = order.toObject();

  res.status(201).json(order);
});

export const updateOrder = asyncHandler(async (req, res) => {
  const order = await PurchaseOrder.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!order) throw new AppError("Purchase order not found", 404);
  if (order.status !== "draft") {
    throw new AppError("Only draft orders can be edited", 400);
  }

  req.auditBefore = order.toObject();
  Object.assign(order, req.body);
  computeTotals(order);
  await order.save();

  await CacheService.bustOrder(req.tenant._id, order._id);

  req.auditResource = "order";
  req.auditResourceId = order._id.toString();
  req.auditAfter = order.toObject();

  res.json(order);
});

export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await PurchaseOrder.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!order) throw new AppError("Purchase order not found", 404);
  if (order.status !== "draft") {
    throw new AppError("Only draft orders can be deleted", 400);
  }

  for (const inv of order.invoices) {
    if (inv.cloudinaryPublicId) await StorageService.delete(inv.cloudinaryPublicId);
  }

  await order.deleteOne();
  await CacheService.bustOrder(req.tenant._id, order._id);

  req.auditResource = "order";
  req.auditResourceId = order._id.toString();
  req.auditBefore = order.toObject();

  res.json({ message: "Order deleted successfully" });
});

export const submitOrder = asyncHandler(async (req, res) => {
  const order = await PurchaseOrder.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!order) throw new AppError("Purchase order not found", 404);
  if (order.status !== "draft") {
    throw new AppError("Only draft orders can be submitted", 400);
  }

  const oldStatus = order.status;
  order.status = "pending_approval";
  order.statusHistory.push({
    status: "pending_approval",
    changedBy: req.user._id,
    note: req.body.note ?? "",
  });
  await order.save();
  await CacheService.bustOrder(req.tenant._id, order._id);

  await emitAndWebhook(
    req.tenant._id,
    "po:submitted",
    { poId: order._id, poNumber: order.poNumber, submittedBy: req.user.email },
    "order.submitted",
    { poId: order._id, poNumber: order.poNumber, oldStatus, newStatus: order.status }
  );

  res.json(order);
});

export const approveOrder = asyncHandler(async (req, res) => {
  const order = await PurchaseOrder.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!order) throw new AppError("Purchase order not found", 404);
  if (order.status !== "pending_approval") {
    throw new AppError("Only pending orders can be approved", 400);
  }

  order.status = "approved";
  order.approvedBy = req.user._id;
  order.statusHistory.push({
    status: "approved",
    changedBy: req.user._id,
    note: req.body.note ?? "",
  });
  await order.save();
  await CacheService.bustOrder(req.tenant._id, order._id);

  await emitAndWebhook(
    req.tenant._id,
    "po:approved",
    { poId: order._id, poNumber: order.poNumber, approvedBy: req.user.email },
    "order.approved",
    { poId: order._id, poNumber: order.poNumber }
  );

  res.json(order);
});

export const rejectOrder = asyncHandler(async (req, res) => {
  const order = await PurchaseOrder.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!order) throw new AppError("Purchase order not found", 404);
  if (order.status !== "pending_approval") {
    throw new AppError("Only pending orders can be rejected", 400);
  }
  if (!req.body.reason) throw new AppError("Rejection reason is required", 400);

  order.status = "rejected";
  order.statusHistory.push({
    status: "rejected",
    changedBy: req.user._id,
    note: req.body.reason,
  });
  await order.save();
  await CacheService.bustOrder(req.tenant._id, order._id);

  await emitAndWebhook(
    req.tenant._id,
    "po:rejected",
    {
      poId: order._id,
      poNumber: order.poNumber,
      rejectedBy: req.user.email,
      reason: req.body.reason,
    },
    "order.rejected",
    { poId: order._id, poNumber: order.poNumber, reason: req.body.reason }
  );

  res.json(order);
});

export const uploadInvoice = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError("No file provided", 400);

  const order = await PurchaseOrder.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!order) throw new AppError("Purchase order not found", 404);

  const result = await StorageService.upload(
    req.file.buffer,
    req.file.mimetype,
    req.file.originalname,
    { tenantId: req.tenant._id, type: "invoices" }
  );

  const invoice = {
    cloudinaryPublicId: result.cloudinaryPublicId,
    url: result.url,
    filename: req.file.originalname,
    format: result.format,
    bytes: result.bytes,
    uploadedBy: req.user._id,
  };

  order.invoices.push(invoice);
  await order.save();
  await CacheService.bustOrder(req.tenant._id, order._id);

  getIO()
    .to(`tenant:${req.tenant._id}`)
    .emit("po:invoice_added", {
      poId: order._id,
      filename: req.file.originalname,
      url: result.url,
      uploadedBy: req.user.email,
    });

  await WebhookService.dispatch(req.tenant._id, "invoice.uploaded", {
    poId: order._id,
    poNumber: order.poNumber,
    filename: req.file.originalname,
  });

  res.status(201).json(order.invoices[order.invoices.length - 1]);
});

export const deleteInvoice = asyncHandler(async (req, res) => {
  const order = await PurchaseOrder.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!order) throw new AppError("Purchase order not found", 404);

  const invoice = order.invoices.id(req.params.invoiceId);
  if (!invoice) throw new AppError("Invoice not found", 404);

  await StorageService.delete(invoice.cloudinaryPublicId);
  invoice.deleteOne();
  await order.save();
  await CacheService.bustOrder(req.tenant._id, order._id);

  res.json({ message: "Invoice deleted successfully" });
});