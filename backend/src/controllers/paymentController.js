import { Payment } from "../models/Payment.js";
import { PurchaseOrder } from "../models/PurchaseOrder.js";
import { PayPalService } from "../services/PayPalService.js";
import { WebhookService } from "../services/WebhookService.js";
import { AuditService } from "../services/AuditService.js";
import { CacheService } from "../services/CacheService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { getIO } from "../config/socket.js";

export const listPayments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const tenantId = req.tenant._id;

  const filter = { tenantId };
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .populate("purchaseOrderId", "poNumber totalAmount")
      .populate("vendorId", "name")
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    Payment.countDocuments(filter),
  ]);

  res.json({ payments, total, page: Number(page), pages: Math.ceil(total / limit) });
});

export const createPayPalOrder = asyncHandler(async (req, res) => {
  const { purchaseOrderId } = req.body;

  const order = await PurchaseOrder.findOne({
    _id: purchaseOrderId,
    tenantId: req.tenant._id,
  });
  if (!order) throw new AppError("Purchase order not found", 404);
  if (order.paymentStatus === "paid") {
    throw new AppError("This order has already been paid", 400);
  }

  const paypalOrderId = await PayPalService.createOrder({
    totalAmount: order.totalAmount,
    currency: order.currency,
    poNumber: order.poNumber,
    poId: order._id,
  });

  order.paypalOrderId = paypalOrderId;
  await order.save();

  res.json({ orderId: paypalOrderId });
});

export const capturePayPalOrder = asyncHandler(async (req, res) => {
  const { orderId, purchaseOrderId } = req.body;

  const captureResult = await PayPalService.captureOrder(orderId);

  if (captureResult.status !== "COMPLETED") {
    throw new AppError(`Payment not completed — status: ${captureResult.status}`, 400);
  }

  const capture = captureResult.purchaseUnits?.[0]?.payments?.captures?.[0];

  const po = await PurchaseOrder.findOne({
    _id: purchaseOrderId,
    tenantId: req.tenant._id,
  });
  if (!po) throw new AppError("Purchase order not found", 404);

  const payment = await Payment.create({
    tenantId: req.tenant._id,
    purchaseOrderId: po._id,
    vendorId: po.vendorId,
    amount: po.totalAmount,
    currency: po.currency,
    method: "paypal",
    status: "completed",
    paypalOrderId: orderId,
    paypalCaptureId: capture?.id,
    paidAt: new Date(),
  });

  po.paymentStatus = "paid";
  po.paypalPayerId = captureResult.payer?.payerId;
  await po.save();

  await CacheService.bustOrder(req.tenant._id, po._id);

  getIO()
    .to(`tenant:${req.tenant._id}`)
    .emit("payment:completed", {
      poId: po._id,
      poNumber: po.poNumber,
      amount: po.totalAmount,
      currency: po.currency,
      paidAt: payment.paidAt,
    });

  await WebhookService.dispatch(req.tenant._id, "payment.completed", {
    poId: po._id,
    poNumber: po.poNumber,
    amount: po.totalAmount,
    currency: po.currency,
  });

  await AuditService.write({
    tenantId: req.tenant._id,
    userId: req.user._id,
    action: "payment.completed",
    resource: "payment",
    resourceId: payment._id.toString(),
    after: payment.toObject(),
    req,
  });

  res.json({ payment });
});

export const paypalWebhook = asyncHandler(async (req, res) => {
  // Acknowledge immediately — PayPal expects a fast 200
  res.sendStatus(200);

  const event = req.body;
  const eventId = event.id;

  // Idempotency check — skip if already processed
  const existing = await Payment.findOne({ paypalWebhookEventId: eventId });
  if (existing) return;

  await AuditService.write({
    tenantId: null,
    userId: null,
    action: "paypal.webhook",
    resource: "payment",
    resourceId: eventId,
    after: event,
  });

  if (event.event_type === "PAYMENT.CAPTURE.COMPLETED") {
    const customId = event.resource?.custom_id;
    if (customId) {
      await PurchaseOrder.findByIdAndUpdate(customId, { paymentStatus: "paid" });
      await Payment.findOneAndUpdate(
        { paypalOrderId: event.resource?.supplementary_data?.related_ids?.order_id },
        { paypalWebhookEventId: eventId, status: "completed" }
      );
    }
  }

  if (event.event_type === "PAYMENT.CAPTURE.DENIED") {
    const customId = event.resource?.custom_id;
    if (customId) {
      await Payment.findOneAndUpdate(
        { paypalOrderId: event.resource?.supplementary_data?.related_ids?.order_id },
        { paypalWebhookEventId: eventId, status: "failed" }
      );
    }
  }
});