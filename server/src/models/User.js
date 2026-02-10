import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["ADMIN", "PREFECT", "PARENT"], required: true },
    status: { type: String, enum: ["active", "disabled"], default: "active" },
    phone: { type: String },
    studentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    lastLogin: { type: Date }
  },
  { timestamps: true }
);

UserSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    return ret;
  }
});

export default mongoose.model("User", UserSchema);
