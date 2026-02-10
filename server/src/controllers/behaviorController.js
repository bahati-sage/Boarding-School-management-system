import BehaviorRecord from "../models/BehaviorRecord.js";
import Student from "../models/Student.js";
import { logAudit } from "../utils/audit.js";

export async function listBehavior(req, res, next) {
  try {
    const { studentId } = req.params;
    if (req.user.role === "PARENT") {
      const student = await Student.findById(studentId);
      if (!student || !student.parentIds.find((p) => p.equals(req.user._id))) {
        return res.status(403).json({ message: "Forbidden" });
      }
    }
    const records = await BehaviorRecord.find({ studentId }).sort({ createdAt: -1 });
    return res.json({ records });
  } catch (error) {
    return next(error);
  }
}

export async function createBehavior(req, res, next) {
  try {
    const { studentId } = req.params;
    const record = await BehaviorRecord.create({
      ...req.body,
      studentId,
      observedBy: req.user._id
    });

    await logAudit({
      userId: req.user._id,
      action: "CREATE_BEHAVIOR_RECORD",
      resource: "BehaviorRecord",
      resourceId: record._id.toString(),
      meta: { studentId },
      ip: req.ip
    });

    return res.status(201).json({ record });
  } catch (error) {
    return next(error);
  }
}
