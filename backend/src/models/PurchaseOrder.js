import mongoose from "mongoose";

const lineItemSchema = new mongoose.Schema({
  description: { type: String, required: true },
  quantity: { type: Number, required: true, min: 0 },
  unitPrice: { type: Number, required: true, min: 0 },
  unit: String,
  total: { type: Number, default: 0 },
});

const invoiceSchema = new mongoose.Schema({
  cloudinaryPublicId: String,
  url: String,
  filename: String,
  format: String,
  bytes: Number,
  uploadedAt: { type: Date, default: Date.now },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
});

const statusHistorySchema = new mongoose.Schema({
  status: String,
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  changedAt: { type: Date, default: Date.now },
  note: String,
});

const poSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    poNumber: { type: String, required: true },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
    },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: {
      type: String,
      enum: [
        "draft",
        "pending_approval",
        "approved",
        "rejected",
        "ordered",
        "partially_received",
        "received",
        "cancelled",
      ],
      default: "draft",
    },
    lineItems: [lineItemSchema],
    subtotal: { type: Number, default: 0 },
    taxRate: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    currency: { type: String, default: "USD" },
    expectedDeliveryDate: Date,
    actualDeliveryDate: Date,
    invoices: [invoiceSchema],
    notes: String,
    internalNotes: String,
    paymentStatus: {
      type: String,
      enum: ["unpaid", "partial", "paid"],
      default: "unpaid",
    },
    paypalOrderId: String,
    paypalPayerId: String,
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

poSchema.index({ tenantId: 1, status: 1 });
poSchema.index({ tenantId: 1, vendorId: 1 });
poSchema.index({ tenantId: 1, poNumber: 1 }, { unique: true });
poSchema.index({ tenantId: 1, createdAt: -1 });

export const PurchaseOrder = mongoose.model("PurchaseOrder", poSchema);