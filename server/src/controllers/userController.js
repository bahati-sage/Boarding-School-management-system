import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Student from "../models/Student.js";
import { logAudit } from "../utils/audit.js";

const SALT_ROUNDS = 10;

export async function createUser(req, res, next) {
  try {
    const { name, email, password, role, phone, studentIds } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role,
      phone,
      studentIds: role === "PARENT" ? studentIds || [] : []
    });

    if (role === "PARENT" && studentIds?.length) {
      await Student.updateMany(
        { _id: { $in: studentIds } },
        { $addToSet: { parentIds: user._id } }
      );
    }

    await logAudit({
      userId: req.user._id,
      action: "CREATE_USER",
      resource: "User",
      resourceId: user._id.toString(),
      meta: { role },
      ip: req.ip
    });

    return res.status(201).json({ user: user.toJSON() });
  } catch (error) {
    return next(error);
  }
}

export async function listUsers(req, res, next) {
  try {
    const { role, search, status } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    return res.json({ users });
  } catch (error) {
    return next(error);
  }
}

export async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    if (updates.password) {
      updates.passwordHash = await bcrypt.hash(updates.password, SALT_ROUNDS);
      delete updates.password;
    }

    const user = await User.findByIdAndUpdate(id, updates, { new: true });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role === "PARENT" && updates.studentIds) {
      await Student.updateMany(
        { _id: { $in: updates.studentIds } },
        { $addToSet: { parentIds: user._id } }
      );
    }

    await logAudit({
      userId: req.user._id,
      action: "UPDATE_USER",
      resource: "User",
      resourceId: user._id.toString(),
      meta: { updates: Object.keys(req.body) },
      ip: req.ip
    });

    return res.json({ user: user.toJSON() });
  } catch (error) {
    return next(error);
  }
}

export async function disableUser(req, res, next) {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(id, { status: "disabled" }, { new: true });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await logAudit({
      userId: req.user._id,
      action: "DISABLE_USER",
      resource: "User",
      resourceId: user._id.toString(),
      ip: req.ip
    });

    return res.json({ user: user.toJSON() });
  } catch (error) {
    return next(error);
  }
}
