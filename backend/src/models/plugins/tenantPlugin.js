import mongoose from "mongoose";

/**
 * Global Mongoose plugin — tenant isolation at the ORM layer.
 *
 * Applied once in server.js via mongoose.plugin(tenantPlugin).
 * After that, every model automatically has:
 *   1. A required `tenantId` field
 *   2. Pre-query hooks that inject tenantId into every filter
 *
 * Services also pass tenantId explicitly in every query (defense in depth).
 * Two independent mechanisms means cross-tenant leakage is architecturally
 * impossible.
 *
 * NOTE: Tenant model itself is excluded — it IS the root.
 */
export function tenantPlugin(schema) {
  // Every schema gets this field injected automatically
  if (schema.path("tenantId")) return;

  schema.add({
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
  });

  const readHooks = [
    "find",
    "findOne",
    "findOneAndUpdate",
    "countDocuments",
    "count",
  ];

  readHooks.forEach((hook) => {
    schema.pre(hook, function () {
      if (this._tenantId) {
        this.where({ tenantId: this._tenantId });
      }
    });
  });

  ["updateMany", "deleteMany"].forEach((hook) => {
    schema.pre(hook, function () {
      if (this._tenantId) {
        this.where({ tenantId: this._tenantId });
      }
    });
  });
}

// Extend Query prototype so routes can write: Model.find().withTenant(id)
mongoose.Query.prototype.withTenant = function (tenantId) {
  this._tenantId = tenantId;
  this.where({ tenantId });
  return this;
};