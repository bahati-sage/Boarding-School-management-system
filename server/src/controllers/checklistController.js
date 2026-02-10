import ChecklistItem from "../models/ChecklistItem.js";
import StudentChecklist from "../models/StudentChecklist.js";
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

async function updateComplianceScore(studentId) {
  const total = await StudentChecklist.countDocuments({ studentId });
  const submitted = await StudentChecklist.countDocuments({ studentId, status: "SUBMITTED" });
  const score = total ? Math.round((submitted / total) * 100) : 0;
  await Student.findByIdAndUpdate(studentId, {
    "entranceStatus.complianceScore": score,
    "entranceStatus.lastCheckedAt": new Date()
  });
}

export async function listItems(req, res, next) {
  try {
    const items = await ChecklistItem.find({}).sort({ createdAt: -1 });
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
}

export async function createItem(req, res, next) {
  try {
    const item = await ChecklistItem.create({ ...req.body, createdBy: req.user._id });
    const students = await Student.find({ enrollmentStatus: "APPROVED" }, "_id");
    if (students.length) {
      const docs = students.map((student) => ({
        studentId: student._id,
        itemId: item._id,
        status: "MISSING",
        checkedBy: req.user._id
      }));
      await StudentChecklist.insertMany(docs, { ordered: false }).catch(() => undefined);
    }
    await logAudit({
      userId: req.user._id,
      action: "CREATE_CHECKLIST_ITEM",
      resource: "ChecklistItem",
      resourceId: item._id.toString(),
      ip: req.ip
    });
    return res.status(201).json({ item });
  } catch (error) {
    return next(error);
  }
}

export async function updateItem(req, res, next) {
  try {
    const { id } = req.params;
    const item = await ChecklistItem.findByIdAndUpdate(id, req.body, { new: true });
    if (!item) {
      return res.status(404).json({ message: "Checklist item not found" });
    }
    await logAudit({
      userId: req.user._id,
      action: "UPDATE_CHECKLIST_ITEM",
      resource: "ChecklistItem",
      resourceId: item._id.toString(),
      meta: { updates: Object.keys(req.body) },
      ip: req.ip
    });
    return res.json({ item });
  } catch (error) {
    return next(error);
  }
}

export async function getStudentChecklist(req, res, next) {
  try {
    const { studentId } = req.params;
    if (req.user.role === "PARENT") {
      const student = await Student.findById(studentId);
      if (!student || !student.parentIds.find((p) => p.equals(req.user._id))) {
        return res.status(403).json({ message: "Forbidden" });
      }
    }
    const checklist = await StudentChecklist.find({ studentId }).populate("itemId");
    return res.json({ checklist });
  } catch (error) {
    return next(error);
  }
}

export async function updateStudentChecklistItem(req, res, next) {
  try {
    const { studentId, itemId } = req.params;
    const { status, notes } = req.body;

    const updated = await StudentChecklist.findOneAndUpdate(
      { studentId, itemId },
      {
        status,
        notes,
        checkedBy: req.user._id,
        checkedAt: new Date()
      },
      { new: true, upsert: true }
    ).populate("itemId");

    await updateComplianceScore(studentId);

    const student = await Student.findById(studentId);
    if (student && (status === "MISSING" || status === "INCOMPLETE")) {
      await notifyParents(
        student,
        "Entrance checklist issue",
        `${updated.itemId?.name || "Checklist item"} is marked as ${status.toLowerCase()}.`
      );
    }

    await logAudit({
      userId: req.user._id,
      action: "UPDATE_STUDENT_CHECKLIST",
      resource: "StudentChecklist",
      resourceId: updated._id.toString(),
      meta: { studentId, itemId, status },
      ip: req.ip
    });

    return res.json({ checklistItem: updated });
  } catch (error) {
    return next(error);
  }
}
