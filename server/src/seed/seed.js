import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import env from "../config/env.js";
import { connectDb } from "../config/db.js";
import User from "../models/User.js";
import Student from "../models/Student.js";
import ChecklistItem from "../models/ChecklistItem.js";
import StudentChecklist from "../models/StudentChecklist.js";
import Fee from "../models/Fee.js";
import Payment from "../models/Payment.js";
import BehaviorRecord from "../models/BehaviorRecord.js";
import Notification from "../models/Notification.js";

async function seed() {
  await connectDb();

  await Promise.all([
    User.deleteMany({}),
    Student.deleteMany({}),
    ChecklistItem.deleteMany({}),
    StudentChecklist.deleteMany({}),
    Fee.deleteMany({}),
    Payment.deleteMany({}),
    BehaviorRecord.deleteMany({}),
    Notification.deleteMany({})
  ]);

  const passwordAdmin = await bcrypt.hash("Admin123!", 10);
  const passwordPrefect = await bcrypt.hash("Prefect123!", 10);
  const passwordParent = await bcrypt.hash("Parent123!", 10);

  const [admin, prefect] = await User.insertMany([
    {
      name: "Mary Wanjiku",
      email: "admin@boarding.edu",
      passwordHash: passwordAdmin,
      role: "ADMIN",
      phone: "+1-555-0100"
    },
    {
      name: "Samuel Otieno",
      email: "prefect@boarding.edu",
      passwordHash: passwordPrefect,
      role: "PREFECT",
      phone: "+1-555-0101"
    }
  ]);

  const parents = await User.insertMany([
    {
      name: "Grace Njeri",
      email: "grace.njeri@example.com",
      passwordHash: passwordParent,
      role: "PARENT",
      phone: "+1-555-0102"
    },
    {
      name: "David Mwangi",
      email: "david.mwangi@example.com",
      passwordHash: passwordParent,
      role: "PARENT",
      phone: "+1-555-0103"
    }
  ]);

  const students = await Student.insertMany([
    {
      firstName: "Amina",
      lastName: "Kariuki",
      admissionNo: "BS-2026-001",
      grade: "Form 1",
      dorm: "Sunrise",
      gender: "F",
      parentIds: [parents[0]._id],
      enrollmentStatus: "APPROVED",
      approvedBy: prefect._id,
      approvedAt: new Date(),
      pocketMoney: { balance: 120, currency: "USD" }
    },
    {
      firstName: "Brian",
      lastName: "Okello",
      admissionNo: "BS-2026-002",
      grade: "Form 2",
      dorm: "Hillside",
      gender: "M",
      parentIds: [parents[1]._id],
      enrollmentStatus: "APPROVED",
      approvedBy: prefect._id,
      approvedAt: new Date(),
      pocketMoney: { balance: 80, currency: "USD" }
    }
  ]);

  await User.updateOne({ _id: parents[0]._id }, { studentIds: [students[0]._id] });
  await User.updateOne({ _id: parents[1]._id }, { studentIds: [students[1]._id] });

  const checklistItems = await ChecklistItem.insertMany([
    { name: "Soap", category: "Hygiene", createdBy: prefect._id },
    { name: "Hygienic paper", category: "Hygiene", createdBy: prefect._id },
    { name: "School uniform", category: "Clothing", createdBy: prefect._id },
    { name: "Shoes", category: "Clothing", createdBy: prefect._id },
    { name: "Mattress", category: "Bedding", createdBy: prefect._id }
  ]);

  const fees = await Fee.insertMany([
    { name: "Transport ticket", amount: 50, currency: "USD", createdBy: prefect._id },
    { name: "Haircut fee", amount: 10, currency: "USD", createdBy: prefect._id },
    { name: "Medical kit", amount: 25, currency: "USD", createdBy: prefect._id }
  ]);

  const checklistDocs = [];
  students.forEach((student, index) => {
    checklistItems.forEach((item, itemIndex) => {
      checklistDocs.push({
        studentId: student._id,
        itemId: item._id,
        status: index === 0 && itemIndex < 3 ? "SUBMITTED" : "MISSING",
        checkedBy: prefect._id,
        checkedAt: new Date()
      });
    });
  });

  await StudentChecklist.insertMany(checklistDocs);

  const paymentDocs = [];
  students.forEach((student, index) => {
    fees.forEach((fee, feeIndex) => {
      paymentDocs.push({
        studentId: student._id,
        feeId: fee._id,
        amountPaid: index === 0 && feeIndex < 2 ? fee.amount : 0,
        status: index === 0 && feeIndex < 2 ? "PAID" : "UNPAID",
        recordedBy: prefect._id,
        paidAt: index === 0 && feeIndex < 2 ? new Date() : null
      });
    });
  });

  await Payment.insertMany(paymentDocs);

  await BehaviorRecord.insertMany([
    {
      studentId: students[0]._id,
      observedBy: prefect._id,
      rating: 4,
      tags: ["Polite", "Prepared"],
      notes: "Arrived on time and followed instructions."
    },
    {
      studentId: students[1]._id,
      observedBy: prefect._id,
      rating: 2,
      tags: ["Late", "Unprepared"],
      notes: "Missing several entrance items; needs follow-up."
    }
  ]);

  await Notification.insertMany([
    {
      userId: parents[0]._id,
      title: "Entrance checklist update",
      message: "Amina has 2 items pending verification.",
      type: "info"
    },
    {
      userId: parents[1]._id,
      title: "Payment pending",
      message: "Transport ticket fee is unpaid for Brian.",
      type: "alert"
    }
  ]);

  console.log("Seed data created successfully.");
  await mongoose.connection.close();
}

seed().catch((error) => {
  console.error(error);
  mongoose.connection.close();
  process.exit(1);
});
