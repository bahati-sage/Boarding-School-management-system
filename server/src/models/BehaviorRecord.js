import mongoose from "mongoose";

const BehaviorRecordSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    observedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rating: { type: Number, min: 1, max: 5, default: 3 },
    tags: [{ type: String }],
    notes: { type: String }
  },
  { timestamps: true }
);

BehaviorRecordSchema.index({ studentId: 1, createdAt: -1 });

export default mongoose.model("BehaviorRecord", BehaviorRecordSchema);
