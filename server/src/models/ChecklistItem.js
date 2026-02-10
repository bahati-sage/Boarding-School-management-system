import mongoose from "mongoose";

const ChecklistItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: "General" },
    required: { type: Boolean, default: true },
    active: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

ChecklistItemSchema.index({ name: 1 });

export default mongoose.model("ChecklistItem", ChecklistItemSchema);
