import mongoose from "mongoose";

const webhookEndpointSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    url: { type: String, required: true },
    events: { type: [String], required: true },
    secret: String,
    isActive: { type: Boolean, default: true },
    failureCount: { type: Number, default: 0 },
    lastTriggeredAt: Date,
  },
  { timestamps: true }
);

export const WebhookEndpoint = mongoose.model(
  "WebhookEndpoint",
  webhookEndpointSchema
);