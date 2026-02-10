import AuditLog from "../models/AuditLog.js";

export async function logAudit({ userId, action, resource, resourceId, meta, ip }) {
  try {
    await AuditLog.create({
      userId,
      action,
      resource,
      resourceId,
      meta,
      ip
    });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Audit log error", error);
    }
  }
}
