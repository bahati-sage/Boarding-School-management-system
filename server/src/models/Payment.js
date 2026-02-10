import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    feeId: { type: mongoose.Schema.Types.ObjectId, ref: "Fee", required: true },
    amountPaid: { type: Number, default: 0 },
    status: { type: String, enum: ["PAID", "PARTIAL", "UNPAID"], default: "UNPAID" },
    method: { type: String, default: "cash" },
    paidAt: { type: Date },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

PaymentSchema.index({ studentId: 1, feeId: 1 }, { unique: true });

export default mongoose.model("Payment", PaymentSchema);
