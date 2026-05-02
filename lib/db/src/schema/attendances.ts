import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const attendancesTable = pgTable("attendances", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  period: text("period").notNull(),
  patients: integer("patients").notNull().default(0),
  exams: integer("exams").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertAttendanceSchema = createInsertSchema(attendancesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type Attendance = typeof attendancesTable.$inferSelect;
