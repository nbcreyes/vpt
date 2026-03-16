import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    purchaseOrderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PurchaseOrder",
      required: true,
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
    },
    amount: { type: Number, required: true },
    currency: { type: String, default: "USD" },
    method: {
      type: String,
      enum: ["paypal", "bank", "cash", "check"],
      default: "paypal",
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending",
    },
    paypalOrderId: String,
    paypalCaptureId: String,
    paypalWebhookEventId: { type: String, index: true },
    paidAt: Date,
    notes: String,
  },
  { timestamps: true }
);

paymentSchema.index({ tenantId: 1, status: 1 });
paymentSchema.index({ tenantId: 1, createdAt: -1 });

export const Payment = mongoose.model("Payment", paymentSchema);