import mongoose from "mongoose";

const StudentChecklistSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: "ChecklistItem", required: true },
    status: { type: String, enum: ["SUBMITTED", "MISSING", "INCOMPLETE"], default: "MISSING" },
    notes: { type: String },
    checkedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    checkedAt: { type: Date }
  },
  { timestamps: true }
);

StudentChecklistSchema.index({ studentId: 1, itemId: 1 }, { unique: true });

export default mongoose.model("StudentChecklist", StudentChecklistSchema);
