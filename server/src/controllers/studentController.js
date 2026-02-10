import Student from "../models/Student.js";
import ChecklistItem from "../models/ChecklistItem.js";
import StudentChecklist from "../models/StudentChecklist.js";
import Fee from "../models/Fee.js";
import Payment from "../models/Payment.js";
import BehaviorRecord from "../models/BehaviorRecord.js";
import User from "../models/User.js";
import { logAudit } from "../utils/audit.js";

async function initializeStudentRecords(studentId, userId) {
  const checklistItems = await ChecklistItem.find({ active: true });
  if (checklistItems.length) {
    const checklistDocs = checklistItems.map((item) => ({
      studentId,
      itemId: item._id,
      status: "MISSING",
      checkedBy: userId
    }));
    await StudentChecklist.insertMany(checklistDocs, { ordered: false }).catch(() => undefined);
  }

  const fees = await Fee.find({ active: true });
  if (fees.length) {
    const paymentDocs = fees.map((fee) => ({
      studentId,
      feeId: fee._id,
      amountPaid: 0,
      status: "UNPAID",
      recordedBy: userId
    }));
    await Payment.insertMany(paymentDocs, { ordered: false }).catch(() => undefined);
  }
}

export async function createStudent(req, res, next) {
  try {
    const isParent = req.user.role === "PARENT";
    const payload = { ...req.body };

    if (isParent) {
      payload.parentIds = [req.user._id];
      payload.enrollmentStatus = "PENDING";
    } else {
      payload.enrollmentStatus = "APPROVED";
      payload.approvedBy = req.user._id;
      payload.approvedAt = new Date();
    }

    const student = await Student.create(payload);

    if (student.enrollmentStatus === "APPROVED") {
      await initializeStudentRecords(student._id, req.user._id);
    }

    if (payload.parentIds?.length) {
      await User.updateMany(
        { _id: { $in: payload.parentIds } },
        { $addToSet: { studentIds: student._id } }
      );
    }

    await logAudit({
      userId: req.user._id,
      action: "CREATE_STUDENT",
      resource: "Student",
      resourceId: student._id.toString(),
      meta: { enrollmentStatus: student.enrollmentStatus },
      ip: req.ip
    });

    return res.status(201).json({ student });
  } catch (error) {
    return next(error);
  }
}

export async function listStudents(req, res, next) {
  try {
    const { search, grade, parentId, status } = req.query;
    const filter = {};

    if (grade) filter.grade = grade;
    if (parentId) filter.parentIds = parentId;
    if (status) filter.enrollmentStatus = status;

    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { admissionNo: { $regex: search, $options: "i" } }
      ];
    }

    if (req.user.role === "PARENT") {
      filter.parentIds = req.user._id;
    }

    const students = await Student.find(filter).sort({ createdAt: -1 });
    return res.json({ students });
  } catch (error) {
    return next(error);
  }
}

export async function getStudent(req, res, next) {
  try {
    const { id } = req.params;
    const student = await Student.findById(id).populate("parentIds", "name email");
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (req.user.role === "PARENT" && !student.parentIds.find((p) => p._id.equals(req.user._id))) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const checklist = await StudentChecklist.find({ studentId: id }).populate("itemId");
    const payments = await Payment.find({ studentId: id }).populate("feeId");
    const behavior = await BehaviorRecord.find({ studentId: id }).sort({ createdAt: -1 });

    return res.json({ student, checklist, payments, behavior });
  } catch (error) {
    return next(error);
  }
}

export async function updateStudent(req, res, next) {
  try {
    const { id } = req.params;
    const student = await Student.findByIdAndUpdate(id, req.body, { new: true });
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (req.body.parentIds?.length) {
      await User.updateMany(
        { _id: { $in: req.body.parentIds } },
        { $addToSet: { studentIds: student._id } }
      );
    }

    await logAudit({
      userId: req.user._id,
      action: "UPDATE_STUDENT",
      resource: "Student",
      resourceId: student._id.toString(),
      meta: { updates: Object.keys(req.body) },
      ip: req.ip
    });

    return res.json({ student });
  } catch (error) {
    return next(error);
  }
}

export async function approveStudent(req, res, next) {
  try {
    const { id } = req.params;
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (student.enrollmentStatus === "APPROVED") {
      return res.json({ student });
    }

    student.enrollmentStatus = "APPROVED";
    student.approvedBy = req.user._id;
    student.approvedAt = new Date();
    await student.save();

    await initializeStudentRecords(student._id, req.user._id);

    await logAudit({
      userId: req.user._id,
      action: "APPROVE_STUDENT",
      resource: "Student",
      resourceId: student._id.toString(),
      ip: req.ip
    });

    return res.json({ student });
  } catch (error) {
    return next(error);
  }
}

export async function updatePocketMoney(req, res, next) {
  try {
    const { id } = req.params;
    const { amount, currency } = req.body;

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (req.user.role === "PARENT" && !student.parentIds.find((p) => p.equals(req.user._id))) {
      return res.status(403).json({ message: "Forbidden" });
    }

    student.pocketMoney.balance = amount;
    if (currency) student.pocketMoney.currency = currency;
    student.pocketMoney.lastUpdated = new Date();
    await student.save();

    await logAudit({
      userId: req.user._id,
      action: "UPDATE_POCKET_MONEY",
      resource: "Student",
      resourceId: student._id.toString(),
      meta: { amount, currency },
      ip: req.ip
    });

    return res.json({ student });
  } catch (error) {
    return next(error);
  }
}

export async function deleteStudent(req, res, next) {
  try {
    const { id } = req.params;
    const student = await Student.findByIdAndDelete(id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    await StudentChecklist.deleteMany({ studentId: id });
    await Payment.deleteMany({ studentId: id });
    await BehaviorRecord.deleteMany({ studentId: id });

    await logAudit({
      userId: req.user._id,
      action: "DELETE_STUDENT",
      resource: "Student",
      resourceId: id,
      ip: req.ip
    });

    return res.json({ message: "Student removed" });
  } catch (error) {
    return next(error);
  }
}
