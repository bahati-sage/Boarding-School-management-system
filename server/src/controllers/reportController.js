import PDFDocument from "pdfkit";
import Student from "../models/Student.js";
import StudentChecklist from "../models/StudentChecklist.js";
import ChecklistItem from "../models/ChecklistItem.js";
import Payment from "../models/Payment.js";
import BehaviorRecord from "../models/BehaviorRecord.js";

export async function entranceStats(req, res, next) {
  try {
    const totalStudents = await Student.countDocuments();
    const totalChecklistItems = await ChecklistItem.countDocuments({ active: true });
    const totalSubmitted = await StudentChecklist.countDocuments({ status: "SUBMITTED" });
    const totalMissing = await StudentChecklist.countDocuments({ status: "MISSING" });
    const totalIncomplete = await StudentChecklist.countDocuments({ status: "INCOMPLETE" });

    return res.json({
      totalStudents,
      totalChecklistItems,
      totalSubmitted,
      totalMissing,
      totalIncomplete
    });
  } catch (error) {
    return next(error);
  }
}

export async function missingItems(req, res, next) {
  try {
    const data = await StudentChecklist.aggregate([
      { $match: { status: { $in: ["MISSING", "INCOMPLETE"] } } },
      { $group: { _id: "$itemId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    const items = await ChecklistItem.find({ _id: { $in: data.map((d) => d._id) } });
    const mapped = data.map((row) => ({
      itemId: row._id,
      name: items.find((i) => i._id.equals(row._id))?.name || "Unknown",
      count: row.count
    }));

    return res.json({ missingItems: mapped });
  } catch (error) {
    return next(error);
  }
}

export async function financialSummary(req, res, next) {
  try {
    const totals = await Payment.aggregate([
      {
        $group: {
          _id: "$status",
          total: { $sum: "$amountPaid" },
          count: { $sum: 1 }
        }
      }
    ]);

    return res.json({ summary: totals });
  } catch (error) {
    return next(error);
  }
}

export async function behaviorAnalytics(req, res, next) {
  try {
    const average = await BehaviorRecord.aggregate([
      { $group: { _id: null, avgRating: { $avg: "$rating" }, count: { $sum: 1 } } }
    ]);

    const topTags = await BehaviorRecord.aggregate([
      { $unwind: "$tags" },
      { $group: { _id: "$tags", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    return res.json({
      averageRating: average[0]?.avgRating || 0,
      totalRecords: average[0]?.count || 0,
      topTags
    });
  } catch (error) {
    return next(error);
  }
}

export async function entrancePdf(req, res, next) {
  try {
    const totalStudents = await Student.countDocuments();
    const totalSubmitted = await StudentChecklist.countDocuments({ status: "SUBMITTED" });
    const totalMissing = await StudentChecklist.countDocuments({ status: "MISSING" });
    const totalIncomplete = await StudentChecklist.countDocuments({ status: "INCOMPLETE" });

    const doc = new PDFDocument({ margin: 40 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=entrance-report.pdf");

    doc.fontSize(18).text("Entrance Compliance Report", { align: "center" });
    doc.moveDown();
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`);
    doc.moveDown();
    doc.text(`Total students: ${totalStudents}`);
    doc.text(`Checklist submitted: ${totalSubmitted}`);
    doc.text(`Checklist missing: ${totalMissing}`);
    doc.text(`Checklist incomplete: ${totalIncomplete}`);
    doc.moveDown();
    doc.text("This report summarizes current entrance compliance across all students.");

    doc.pipe(res);
    doc.end();
  } catch (error) {
    return next(error);
  }
}
