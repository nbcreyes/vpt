import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    role: {
      type: String,
      enum: ["admin", "manager", "viewer"],
      default: "viewer",
    },
    refreshTokenVersion: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    inviteToken: { type: String, select: false },
    inviteExpires: { type: Date, select: false },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

// Same email can exist across different tenants — unique only within a tenant
userSchema.index({ tenantId: 1, email: 1 }, { unique: true });

export const User = mongoose.model("User", userSchema);