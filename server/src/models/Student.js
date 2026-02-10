import mongoose from "mongoose";

const StudentSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    admissionNo: { type: String, required: true, unique: true, index: true },
    grade: { type: String, required: true },
    dorm: { type: String },
    gender: { type: String, enum: ["M", "F", "O"], default: "O" },
    dateOfBirth: { type: Date },
    parentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    enrollmentStatus: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      index: true
    },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedAt: { type: Date },
    pocketMoney: {
      balance: { type: Number, default: 0 },
      currency: { type: String, default: "USD" },
      lastUpdated: { type: Date }
    },
    entranceStatus: {
      complianceScore: { type: Number, default: 0 },
      lastCheckedAt: { type: Date }
    }
  },
  { timestamps: true }
);

export default mongoose.model("Student", StudentSchema);
