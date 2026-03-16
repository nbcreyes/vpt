import mongoose from "mongoose";

const webhookDeliverySchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    endpointId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WebhookEndpoint",
      required: true,
    },
    event: { type: String, required: true },
    payload: mongoose.Schema.Types.Mixed,
    statusCode: Number,
    responseBody: String,
    attemptCount: { type: Number, default: 0 },
    nextRetryAt: Date,
    status: {
      type: String,
      enum: ["pending", "delivered", "failed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

webhookDeliverySchema.index({ tenantId: 1, createdAt: -1 });
webhookDeliverySchema.index({ status: 1, nextRetryAt: 1 });

export const WebhookDelivery = mongoose.model(
  "WebhookDelivery",
  webhookDeliverySchema
);