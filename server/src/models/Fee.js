import mongoose from "mongoose";

const FeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "USD" },
    required: { type: Boolean, default: true },
    active: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

FeeSchema.index({ name: 1 });

export default mongoose.model("Fee", FeeSchema);
