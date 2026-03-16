import { Vendor } from "../models/Vendor.js";
import { PurchaseOrder } from "../models/PurchaseOrder.js";
import { Payment } from "../models/Payment.js";
import { CacheService } from "../services/CacheService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getStats = asyncHandler(async (req, res) => {
  const tenantId = req.tenant._id;
  const cacheKey = `stats:${tenantId}`;

  const cached = await CacheService.get(cacheKey);
  if (cached) return res.json(cached);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const [
    totalVendors,
    activeVendors,
    blacklistedVendors,
    openOrders,
    pendingApprovalOrders,
    overdueOrders,
    spendThisMonthResult,
    spendLastMonthResult,
    spendByCategory,
    recentOrders,
    recentPayments,
  ] = await Promise.all([
    Vendor.countDocuments({ tenantId }),
    Vendor.countDocuments({ tenantId, status: "active" }),
    Vendor.countDocuments({ tenantId, status: "blacklisted" }),
    PurchaseOrder.countDocuments({
      tenantId,
      status: { $in: ["approved", "ordered", "partially_received"] },
    }),
    PurchaseOrder.countDocuments({ tenantId, status: "pending_approval" }),
    PurchaseOrder.countDocuments({
      tenantId,
      status: { $in: ["approved", "ordered"] },
      expectedDeliveryDate: { $lt: now },
    }),
    Payment.aggregate([
      { $match: { tenantId, status: "completed", paidAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Payment.aggregate([
      {
        $match: {
          tenantId,
          status: "completed",
          paidAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Payment.aggregate([
      { $match: { tenantId, status: "completed" } },
      {
        $lookup: {
          from: "vendors",
          localField: "vendorId",
          foreignField: "_id",
          as: "vendor",
        },
      },
      { $unwind: "$vendor" },
      { $group: { _id: "$vendor.category", total: { $sum: "$amount" } } },
    ]),
    PurchaseOrder.find({ tenantId })
      .populate("vendorId", "name")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Payment.find({ tenantId, status: "completed" })
      .populate("vendorId", "name")
      .populate("purchaseOrderId", "poNumber")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const stats = {
    totalVendors,
    activeVendors,
    blacklistedVendors,
    openOrders,
    pendingApprovalOrders,
    overdueOrders,
    spendThisMonth: spendThisMonthResult[0]?.total ?? 0,
    spendLastMonth: spendLastMonthResult[0]?.total ?? 0,
    spendByCategory,
    recentOrders,
    recentPayments,
  };

  await CacheService.set(cacheKey, stats, 60);
  res.json(stats);
});