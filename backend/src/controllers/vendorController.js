import { Vendor } from "../models/Vendor.js";
import { CacheService } from "../services/CacheService.js";
import { StorageService } from "../services/StorageService.js";
import { WebhookService } from "../services/WebhookService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { getIO } from "../config/socket.js";

export const listVendors = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, category, status, search } = req.query;
  const tenantId = req.tenant._id;
  const cacheKey = `vendors:${tenantId}:p:${page}:${category ?? "all"}:${status ?? "all"}:${search ?? ""}`;

  const cached = await CacheService.get(cacheKey);
  if (cached) return res.json(cached);

  const filter = { tenantId };
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (search) filter.$text = { $search: search };

  const skip = (Number(page) - 1) * Number(limit);
  const [vendors, total] = await Promise.all([
    Vendor.find(filter).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    Vendor.countDocuments(filter),
  ]);

  const result = { vendors, total, page: Number(page), pages: Math.ceil(total / limit) };
  await CacheService.set(cacheKey, result, 180);
  res.json(result);
});

export const getVendor = asyncHandler(async (req, res) => {
  const cacheKey = `vendor:${req.params.id}`;
  const cached = await CacheService.get(cacheKey);
  if (cached) return res.json(cached);

  const vendor = await Vendor.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!vendor) throw new AppError("Vendor not found", 404);

  await CacheService.set(cacheKey, vendor, 300);
  res.json(vendor);
});

export const createVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.create({
    ...req.body,
    tenantId: req.tenant._id,
    createdBy: req.user._id,
  });

  await CacheService.bustVendors(req.tenant._id);

  getIO()
    .to(`tenant:${req.tenant._id}`)
    .emit("vendor:created", {
      vendorId: vendor._id,
      name: vendor.name,
      category: vendor.category,
    });

  await WebhookService.dispatch(req.tenant._id, "vendor.created", {
    vendorId: vendor._id,
    name: vendor.name,
    category: vendor.category,
  });

  req.auditResource = "vendor";
  req.auditResourceId = vendor._id.toString();
  req.auditAfter = vendor.toObject();

  res.status(201).json(vendor);
});

export const updateVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!vendor) throw new AppError("Vendor not found", 404);

  req.auditBefore = vendor.toObject();

  const wasBlacklisted =
    req.body.status === "blacklisted" && vendor.status !== "blacklisted";

  Object.assign(vendor, req.body);
  await vendor.save();

  await CacheService.bustVendor(req.tenant._id, vendor._id);

  const io = getIO();
  io.to(`tenant:${req.tenant._id}`).emit("vendor:updated", {
    vendorId: vendor._id,
    name: vendor.name,
  });

  if (wasBlacklisted) {
    io.to(`tenant:${req.tenant._id}`).emit("vendor:blacklisted", {
      vendorId: vendor._id,
      name: vendor.name,
    });
    await WebhookService.dispatch(req.tenant._id, "vendor.blacklisted", {
      vendorId: vendor._id,
      name: vendor.name,
    });
  } else {
    await WebhookService.dispatch(req.tenant._id, "vendor.updated", {
      vendorId: vendor._id,
      name: vendor.name,
    });
  }

  req.auditResource = "vendor";
  req.auditResourceId = vendor._id.toString();
  req.auditAfter = vendor.toObject();

  res.json(vendor);
});

export const deleteVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!vendor) throw new AppError("Vendor not found", 404);

  // Delete all associated Cloudinary documents
  for (const doc of vendor.documents) {
    if (doc.cloudinaryPublicId) {
      await StorageService.delete(doc.cloudinaryPublicId);
    }
  }

  await vendor.deleteOne();
  await CacheService.bustVendor(req.tenant._id, vendor._id);

  req.auditResource = "vendor";
  req.auditResourceId = vendor._id.toString();
  req.auditBefore = vendor.toObject();

  res.json({ message: "Vendor deleted successfully" });
});

export const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError("No file provided", 400);

  const vendor = await Vendor.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!vendor) throw new AppError("Vendor not found", 404);

  const result = await StorageService.upload(
    req.file.buffer,
    req.file.mimetype,
    req.file.originalname,
    { tenantId: req.tenant._id, type: "documents" }
  );

  const doc = {
    name: req.body.name || req.file.originalname,
    cloudinaryPublicId: result.cloudinaryPublicId,
    url: result.url,
    format: result.format,
    bytes: result.bytes,
    uploadedBy: req.user._id,
  };

  vendor.documents.push(doc);
  await vendor.save();
  await CacheService.bustVendor(req.tenant._id, vendor._id);

  res.status(201).json(vendor.documents[vendor.documents.length - 1]);
});

export const deleteDocument = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!vendor) throw new AppError("Vendor not found", 404);

  const doc = vendor.documents.id(req.params.docId);
  if (!doc) throw new AppError("Document not found", 404);

  await StorageService.delete(doc.cloudinaryPublicId);
  doc.deleteOne();
  await vendor.save();
  await CacheService.bustVendor(req.tenant._id, vendor._id);

  res.json({ message: "Document deleted successfully" });
});