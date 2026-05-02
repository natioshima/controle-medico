import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const attendancesTable = pgTable("attendances", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  period: text("period").notNull(),
  patients: integer("patients").notNull().default(0),
  exams: integer("exams").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Attendance = typeof attendancesTable.$inferSelect;
export type InsertAttendance = typeof attendancesTable.$inferInsert;
