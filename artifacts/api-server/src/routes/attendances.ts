import { Router } from "express";
import { db, attendancesTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import {
  ListAttendancesQueryParams,
  UpsertAttendanceParams,
  UpsertAttendanceBody,
  ExportAttendancesCsvQueryParams,
  GetMonthlySummaryQueryParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/attendances", requireAuth, async (req, res) => {
  const parsed = ListAttendancesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { month, year } = parsed.data;
  const userId = req.session.userId!;

  let rows = await db
    .select()
    .from(attendancesTable)
    .where(eq(attendancesTable.userId, userId));

  if (month !== undefined && year !== undefined) {
    const prefix = `${year}-${String(month).padStart(2, "0")}`;
    rows = rows.filter((r) => r.date.startsWith(prefix));
  } else if (year !== undefined) {
    rows = rows.filter((r) => r.date.startsWith(`${year}-`));
  }

  res.json(
    rows.map((r) => ({
      id: r.id,
      date: r.date,
      period: r.period,
      patients: r.patients,
      exams: r.exams,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }))
  );
});

router.put("/attendances/:date/:period", requireAuth, async (req, res) => {
  const paramsParsed = UpsertAttendanceParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: paramsParsed.error.message });
    return;
  }

  const bodyParsed = UpsertAttendanceBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }

  const { date, period } = paramsParsed.data;
  const { patients, exams } = bodyParsed.data;
  const userId = req.session.userId!;

  const existing = await db
    .select()
    .from(attendancesTable)
    .where(
      and(
        eq(attendancesTable.userId, userId),
        eq(attendancesTable.date, date),
        eq(attendancesTable.period, period)
      )
    )
    .limit(1);

  let record;
  if (existing.length > 0) {
    const [updated] = await db
      .update(attendancesTable)
      .set({ patients, exams, updatedAt: new Date() })
      .where(
        and(
          eq(attendancesTable.userId, userId),
          eq(attendancesTable.date, date),
          eq(attendancesTable.period, period)
        )
      )
      .returning();
    record = updated;
  } else {
    const [inserted] = await db
      .insert(attendancesTable)
      .values({ userId, date, period, patients, exams })
      .returning();
    record = inserted;
  }

  res.json({
    id: record.id,
    date: record.date,
    period: record.period,
    patients: record.patients,
    exams: record.exams,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  });
});

router.get("/attendances/export", requireAuth, async (req, res) => {
  const parsed = ExportAttendancesCsvQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { month, year } = parsed.data;
  const userId = req.session.userId!;

  let rows = await db
    .select()
    .from(attendancesTable)
    .where(eq(attendancesTable.userId, userId))
    .orderBy(attendancesTable.date, attendancesTable.period);

  if (month !== undefined && year !== undefined) {
    const prefix = `${year}-${String(month).padStart(2, "0")}`;
    rows = rows.filter((r) => r.date.startsWith(prefix));
  } else if (year !== undefined) {
    rows = rows.filter((r) => r.date.startsWith(`${year}-`));
  }

  const lines = [
    "Data,Periodo,Pacientes,Exames",
    ...rows.map(
      (r) =>
        `${r.date},${r.period === "morning" ? "Manha" : "Tarde"},${r.patients},${r.exams}`
    ),
  ];

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="atendimentos.csv"`);
  res.send(lines.join("\n"));
});

router.get("/summary", requireAuth, async (req, res) => {
  const parsed = GetMonthlySummaryQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { month, year } = parsed.data;
  const userId = req.session.userId!;
  const prefix = `${year}-${String(month).padStart(2, "0")}`;

  const rows = await db
    .select()
    .from(attendancesTable)
    .where(
      and(
        eq(attendancesTable.userId, userId),
        sql`${attendancesTable.date} LIKE ${prefix + "%"}`
      )
    );

  const totalPatients = rows.reduce((s, r) => s + r.patients, 0);
  const totalExams = rows.reduce((s, r) => s + r.exams, 0);
  const morningRows = rows.filter((r) => r.period === "morning");
  const afternoonRows = rows.filter((r) => r.period === "afternoon");
  const totalMorningPatients = morningRows.reduce((s, r) => s + r.patients, 0);
  const totalAfternoonPatients = afternoonRows.reduce((s, r) => s + r.patients, 0);
  const totalMorningExams = morningRows.reduce((s, r) => s + r.exams, 0);
  const totalAfternoonExams = afternoonRows.reduce((s, r) => s + r.exams, 0);
  const uniqueDays = new Set(rows.map((r) => r.date));
  const totalDays = uniqueDays.size;
  const avgPatientsPerDay =
    totalDays > 0 ? Math.round((totalPatients / totalDays) * 100) / 100 : 0;

  res.json({
    month,
    year,
    totalPatients,
    totalExams,
    avgPatientsPerDay,
    totalDays,
    totalMorningPatients,
    totalAfternoonPatients,
    totalMorningExams,
    totalAfternoonExams,
  });
});

export default router;
