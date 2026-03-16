import { User } from "../models/User.js";
import { CacheService } from "../services/CacheService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";

export const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ tenantId: req.tenant._id }).select(
    "-passwordHash -inviteToken -inviteExpires"
  );
  res.json(users);
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!user) throw new AppError("User not found", 404);
  if (user._id.toString() === req.user._id.toString()) {
    throw new AppError("You cannot change your own role", 400);
  }

  user.role = req.body.role;
  await user.save();
  await CacheService.del(`user:${user._id}`);

  res.json(user);
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    _id: req.params.id,
    tenantId: req.tenant._id,
  });
  if (!user) throw new AppError("User not found", 404);
  if (user._id.toString() === req.user._id.toString()) {
    throw new AppError("You cannot delete yourself", 400);
  }

  user.isActive = false;
  await user.save();
  await CacheService.del(`user:${user._id}`);

  res.json({ message: "User deactivated successfully" });
});