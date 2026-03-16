import mongoose from "mongoose";

const apiKeySchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    keyHash: { type: String, required: true, select: false },
    prefix: { type: String, required: true },
    name: { type: String, required: true },
    scopes: [String],
    lastUsedAt: Date,
    expiresAt: Date,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

apiKeySchema.index({ tenantId: 1, isActive: 1 });

export const ApiKey = mongoose.model("ApiKey", apiKeySchema);