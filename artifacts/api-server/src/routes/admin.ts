import { Router } from "express";
import { db, usersTable, attendancesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAdmin } from "../middleware/auth";

const router = Router();

router.get("/admin/users", requireAdmin, async (req, res) => {
  const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);

  const counts = await db
    .select({
      userId: attendancesTable.userId,
      count: sql<number>`count(*)::int`,
    })
    .from(attendancesTable)
    .groupBy(attendancesTable.userId);

  const countMap = new Map(counts.map((c) => [c.userId, c.count]));

  const result = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt,
    attendanceCount: countMap.get(u.id) ?? 0,
  }));

  res.json(result);
});

router.delete("/admin/users/:id", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "ID inválido." });
    return;
  }

  if (id === req.session.userId) {
    res.status(400).json({ error: "Você não pode deletar sua própria conta." });
    return;
  }

  await db.delete(usersTable).where(eq(usersTable.id, id));
  res.json({ success: true });
});

router.delete("/admin/users/:id/data", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "ID inválido." });
    return;
  }

  await db.delete(attendancesTable).where(eq(attendancesTable.userId, id));
  res.json({ success: true });
});

export default router;
