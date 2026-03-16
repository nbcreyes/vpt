import mongoose from "mongoose";

const documentSchema = new mongoose.Schema({
  name: String,
  cloudinaryPublicId: String,
  url: String,
  format: String,
  bytes: Number,
  uploadedAt: { type: Date, default: Date.now },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
});

const vendorSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    phone: String,
    website: String,
    address: String,
    category: {
      type: String,
      enum: ["supplier", "contractor", "service", "logistics"],
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "blacklisted"],
      default: "active",
    },
    contactPerson: {
      name: String,
      email: String,
      phone: String,
    },
    documents: [documentSchema],
    rating: { type: Number, min: 1, max: 5 },
    paymentTerms: String,
    notes: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

vendorSchema.index({ tenantId: 1, status: 1 });
vendorSchema.index({ tenantId: 1, category: 1 });
vendorSchema.index({ tenantId: 1, name: "text", email: "text" });

export const Vendor = mongoose.model("Vendor", vendorSchema);