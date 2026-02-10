import Fee from "../models/Fee.js";
import Payment from "../models/Payment.js";
import Student from "../models/Student.js";
import Notification from "../models/Notification.js";
import { logAudit } from "../utils/audit.js";

async function notifyParents(student, title, message) {
  if (!student.parentIds?.length) return;
  const notifications = student.parentIds.map((parentId) => ({
    userId: parentId,
    title,
    message,
    type: "alert"
  }));
  await Notification.insertMany(notifications, { ordered: false }).catch(() => undefined);
}

export async function listFees(req, res, next) {
  try {
    const fees = await Fee.find({}).sort({ createdAt: -1 });
    return res.json({ fees });
  } catch (error) {
    return next(error);
  }
}

export async function createFee(req, res, next) {
  try {
    const fee = await Fee.create({ ...req.body, createdBy: req.user._id });
    const students = await Student.find({ enrollmentStatus: "APPROVED" }, "_id");
    if (students.length) {
      const docs = students.map((student) => ({
        studentId: student._id,
        feeId: fee._id,
        amountPaid: 0,
        status: "UNPAID",
        recordedBy: req.user._id
      }));
      await Payment.insertMany(docs, { ordered: false }).catch(() => undefined);
    }
    await logAudit({
      userId: req.user._id,
      action: "CREATE_FEE",
      resource: "Fee",
      resourceId: fee._id.toString(),
      ip: req.ip
    });
    return res.status(201).json({ fee });
  } catch (error) {
    return next(error);
  }
}

export async function updateFee(req, res, next) {
  try {
    const { id } = req.params;
    const fee = await Fee.findByIdAndUpdate(id, req.body, { new: true });
    if (!fee) {
      return res.status(404).json({ message: "Fee not found" });
    }
    await logAudit({
      userId: req.user._id,
      action: "UPDATE_FEE",
      resource: "Fee",
      resourceId: fee._id.toString(),
      meta: { updates: Object.keys(req.body) },
      ip: req.ip
    });
    return res.json({ fee });
  } catch (error) {
    return next(error);
  }
}

export async function getStudentFinancials(req, res, next) {
  try {
    const { studentId } = req.params;
    if (req.user.role === "PARENT") {
      const student = await Student.findById(studentId);
      if (!student || !student.parentIds.find((p) => p.equals(req.user._id))) {
        return res.status(403).json({ message: "Forbidden" });
      }
    }
    const payments = await Payment.find({ studentId }).populate("feeId");
    return res.json({ payments });
  } catch (error) {
    return next(error);
  }
}

export async function listPayments(req, res, next) {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const payments = await Payment.find(filter).populate("feeId studentId");
    return res.json({ payments });
  } catch (error) {
    return next(error);
  }
}

export async function updatePayment(req, res, next) {
  try {
    const { studentId, feeId } = req.params;
    const { amountPaid, status, method } = req.body;

    const payment = await Payment.findOneAndUpdate(
      { studentId, feeId },
      {
        amountPaid,
        status,
        method,
        paidAt: status === "PAID" ? new Date() : null,
        recordedBy: req.user._id
      },
      { new: true, upsert: true }
    ).populate("feeId");

    const student = await Student.findById(studentId);
    if (student && status !== "PAID") {
      await notifyParents(
        student,
        "Financial requirement pending",
        `${payment.feeId?.name || "Fee"} is marked as ${status.toLowerCase()}.`
      );
    }

    await logAudit({
      userId: req.user._id,
      action: "UPDATE_PAYMENT",
      resource: "Payment",
      resourceId: payment._id.toString(),
      meta: { studentId, feeId, status },
      ip: req.ip
    });

    return res.json({ payment });
  } catch (error) {
    return next(error);
  }
}
