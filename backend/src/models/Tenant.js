import mongoose from "mongoose";
import crypto from "crypto";

const tenantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    plan: {
      type: String,
      enum: ["free", "pro", "enterprise"],
      default: "free",
    },
    isActive: { type: Boolean, default: true },
    webhookSecret: {
      type: String,
      default: () => crypto.randomBytes(32).toString("hex"),
    },
    settings: {
      currency: { type: String, default: "USD" },
      timezone: { type: String, default: "UTC" },
      logoPublicId: String,
      logoUrl: String,
    },
  },
  { timestamps: true }
);

// Tenant does NOT use the tenantPlugin — it is the root document.
export const Tenant = mongoose.model("Tenant", tenantSchema);