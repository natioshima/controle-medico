import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import {
  format,
  addMonths,
  subMonths,
  eachDayOfInterval,
  isSameDay,
  getDay,
  getDaysInMonth,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Copy, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import {
  useListAttendances,
  useUpsertAttendance,
  getListAttendancesQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";

type Period = "morning" | "afternoon";

const DAY_HEADERS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

// Each card is this wide — never changes
const CARD_WIDTH = 200;
const GAP = 8;
const TOTAL_CALENDAR_WIDTH = CARD_WIDTH * 6 + GAP * 5;

/**
 * Build 6-column weeks (Mon–Sat) for a given month.
 * Sundays are completely excluded.
 */
function getMonthWeeks(year: number, month: number): (Date | null)[][] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month, getDaysInMonth(firstDay));

  const workDays = eachDayOfInterval({ start: firstDay, end: lastDay }).filter(
    (d) => getDay(d) !== 0
  );

  // Mon=1→offset 0, Tue=2→1, …, Sat=6→5, Sun=0→0 (already skipped)
  const firstDow = getDay(firstDay);
  const offset = firstDow === 0 ? 0 : firstDow - 1;

  const cells: (Date | null)[] = [
    ...Array<null>(offset).fill(null),
    ...workDays,
  ];

  while (cells.length % 6 !== 0) cells.push(null);

  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 6) {
    weeks.push(cells.slice(i, i + 6));
  }
  return weeks;
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const weeks = useMemo(() => getMonthWeeks(year, month), [year, month]);

  const { data: attendances = [] } = useListAttendances({
    month: month + 1,
    year,
  });

  const upsertMutation = useUpsertAttendance();
  const upsertMutationRef = useRef(upsertMutation.mutate);
  upsertMutationRef.current = upsertMutation.mutate;

  const handlePreviousMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const handleToday = () => setCurrentDate(new Date());

  const handleCopyMonth = () => {
    const monthLabel = format(currentDate, "MMMM 'de' yyyy", { locale: ptBR });
    let text = `Resumo de ${monthLabel}\n\n`;
    weeks
      .flat()
      .filter((d): d is Date => d !== null)
      .forEach((day) => {
        const dateStr = format(day, "yyyy-MM-dd");
        const dow = getDay(day);
        const morning = attendances.find(
          (a) => a.date === dateStr && a.period === "morning"
        );
        const afternoon = attendances.find(
          (a) => a.date === dateStr && a.period === "afternoon"
        );
        text += `${format(day, "EEEE", { locale: ptBR })} (${format(day, "dd/MM")}):\n`;
        text += `  Manhã: ${morning?.patients ?? 0} pacientes, ${morning?.exams ?? 0} exames\n`;
        if (dow !== 2 && dow !== 6) {
          text += `  Tarde: ${afternoon?.patients ?? 0} pacientes, ${afternoon?.exams ?? 0} exames\n`;
        }
        text += "\n";
      });

    navigator.clipboard.writeText(text);
    toast({
      title: "Mês copiado",
      description: "O resumo do mês foi copiado para a área de transferência.",
    });
  };

  // pendingValues tracks the last-sent values per (date+period) so rapid sequential
  // updates to different fields don't overwrite each other with stale API data.
  const pendingValues = useRef<Map<string, { patients: number; exams: number }>>(new Map());

  const attendancesRef = useRef(attendances);
  attendancesRef.current = attendances;

  const handleUpdate = useCallback(
    (dateStr: string, period: Period, field: "patients" | "exams", value: number) => {
      const key = `${dateStr}-${period}`;
      const existing = attendancesRef.current.find(
        (a) => a.date === dateStr && a.period === period
      );
      // Build on top of the last-pending value (if any) to avoid stale-closure overwrites
      const base = pendingValues.current.get(key) ?? {
        patients: existing?.patients ?? 0,
        exams: existing?.exams ?? 0,
      };
      const data = { ...base, [field]: value };
      pendingValues.current.set(key, data);

      upsertMutationRef.current(
        { date: dateStr, period, data },
        {
          onSuccess: () => {
            pendingValues.current.delete(key);
            queryClient.invalidateQueries({ queryKey: getListAttendancesQueryKey() });
          },
          onError: () => {
            pendingValues.current.delete(key);
            toast({
              variant: "destructive",
              title: "Erro ao salvar",
              description: "Não foi possível salvar as alterações.",
            });
          },
        }
      );
    },
    [queryClient, toast]
  );

  const monthLabel = format(currentDate, "MMMM 'de' yyyy", { locale: ptBR }).replace(
    /^\w/,
    (c) => c.toUpperCase()
  );

  return (
    <div style={{ width: "100%" }}>
      {/* ── Header (contained, never clips) ── */}
      <div style={{ padding: "32px 24px 16px" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0, color: "#111827" }}>
              Agenda Médica
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: 18, fontWeight: 500, color: "#6b7280" }}>
              {monthLabel}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Button
              variant="outline"
              size="icon"
              onClick={handlePreviousMonth}
              data-testid="btn-prev-month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={handleToday} data-testid="btn-today">
              Hoje
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleNextMonth}
              data-testid="btn-next-month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <div style={{ width: 1, height: 24, background: "#e5e7eb", margin: "0 4px" }} />
            <Button
              variant="secondary"
              style={{ display: "flex", alignItems: "center", gap: 8 }}
              onClick={handleCopyMonth}
              data-testid="btn-copy-month"
            >
              <Copy className="h-4 w-4" />
              Copiar mês
            </Button>
          </div>
        </div>
      </div>

      {/* ── Calendar (full-width, always scrolls horizontally — never clips) ── */}
      <div
        data-testid="calendar-scroll-container"
        style={{
          width: "100%",
          overflowX: "auto",
          overflowY: "visible",
          paddingLeft: 24,
          paddingRight: 24,
          paddingBottom: 40,
          boxSizing: "border-box",
        }}
      >
        <div style={{ minWidth: TOTAL_CALENDAR_WIDTH, width: "max-content" }}>
          {/* Day-of-week headers */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(6, ${CARD_WIDTH}px)`,
              gap: GAP,
              marginBottom: GAP,
            }}
          >
            {DAY_HEADERS.map((h) => (
              <div
                key={h}
                style={{
                  textAlign: "center",
                  fontSize: 12,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "#6b7280",
                  padding: "8px 0",
                }}
              >
                {h}
              </div>
            ))}
          </div>

          {/* Weeks */}
          <div style={{ display: "flex", flexDirection: "column", gap: GAP }}>
            {weeks.map((week, wi) => (
              <div
                key={wi}
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(6, ${CARD_WIDTH}px)`,
                  gap: GAP,
                }}
              >
                {week.map((day, di) => {
                  if (!day) {
                    return (
                      <div
                        key={`empty-${wi}-${di}`}
                        style={{
                          width: CARD_WIDTH,
                          minHeight: 200,
                          borderRadius: 12,
                          background: "#f9fafb",
                          border: "1.5px dashed #e5e7eb",
                        }}
                      />
                    );
                  }

                  const dateStr = format(day, "yyyy-MM-dd");
                  const isToday = isSameDay(day, new Date());
                  const dow = getDay(day);
                  const hasAfternoon = dow !== 2 && dow !== 6;

                  const morningRec = attendances.find(
                    (a) => a.date === dateStr && a.period === "morning"
                  );
                  const afternoonRec = attendances.find(
                    (a) => a.date === dateStr && a.period === "afternoon"
                  );

                  const totalPatients =
                    (morningRec?.patients ?? 0) + (afternoonRec?.patients ?? 0);
                  const totalExams =
                    (morningRec?.exams ?? 0) + (afternoonRec?.exams ?? 0);

                  return (
                    <Tooltip key={dateStr}>
                      <TooltipTrigger asChild>
                        <Card
                          data-testid={`day-card-${dateStr}`}
                          style={{
                            width: CARD_WIDTH,
                            overflow: "hidden",
                            outline: isToday ? "2px solid hsl(var(--primary))" : undefined,
                            outlineOffset: isToday ? 2 : undefined,
                            boxShadow: isToday ? "0 4px 12px rgba(0,0,0,0.1)" : undefined,
                            transition: "box-shadow 0.15s, border-color 0.15s",
                          }}
                        >
                          {/* Day header */}
                          <div
                            style={{
                              padding: "10px 14px",
                              textAlign: "center",
                              borderBottom: "1px solid #e5e7eb",
                              background: isToday ? "hsl(var(--primary))" : "#f3f4f6",
                              color: isToday ? "hsl(var(--primary-foreground))" : "inherit",
                            }}
                          >
                            <div
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                textTransform: "uppercase",
                                letterSpacing: "0.05em",
                                opacity: 0.7,
                                marginBottom: 2,
                              }}
                            >
                              {format(day, "EEEE", { locale: ptBR })}
                            </div>
                            <div style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.1 }}>
                              {format(day, "dd")}
                            </div>
                            <div style={{ fontSize: 11, opacity: 0.6, marginTop: 2 }}>
                              {format(day, "MM/yyyy")}
                            </div>
                          </div>

                          {/* Morning */}
                          <div style={{ padding: "12px 14px" }}>
                            <div
                              style={{
                                fontSize: 10,
                                fontWeight: 700,
                                textTransform: "uppercase",
                                letterSpacing: "0.1em",
                                color: "#6b7280",
                                marginBottom: 10,
                              }}
                            >
                              Manhã
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                              <PeriodCounter
                                label="Pacientes"
                                value={morningRec?.patients ?? 0}
                                onChange={(v) => handleUpdate(dateStr, "morning", "patients", v)}
                                testId={`${dateStr}-morning-patients`}
                              />
                              <PeriodCounter
                                label="Exames"
                                value={morningRec?.exams ?? 0}
                                onChange={(v) => handleUpdate(dateStr, "morning", "exams", v)}
                                testId={`${dateStr}-morning-exams`}
                              />
                            </div>
                          </div>

                          {/* Afternoon */}
                          {hasAfternoon ? (
                            <div
                              style={{
                                padding: "12px 14px",
                                borderTop: "1px solid #e5e7eb",
                                background: "#fafafa",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: 10,
                                  fontWeight: 700,
                                  textTransform: "uppercase",
                                  letterSpacing: "0.1em",
                                  color: "#6b7280",
                                  marginBottom: 10,
                                }}
                              >
                                Tarde
                              </div>
                              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                                <PeriodCounter
                                  label="Pacientes"
                                  value={afternoonRec?.patients ?? 0}
                                  onChange={(v) =>
                                    handleUpdate(dateStr, "afternoon", "patients", v)
                                  }
                                  testId={`${dateStr}-afternoon-patients`}
                                />
                                <PeriodCounter
                                  label="Exames"
                                  value={afternoonRec?.exams ?? 0}
                                  onChange={(v) =>
                                    handleUpdate(dateStr, "afternoon", "exams", v)
                                  }
                                  testId={`${dateStr}-afternoon-exams`}
                                />
                              </div>
                            </div>
                          ) : (
                            <div
                              style={{
                                borderTop: "1px solid #e5e7eb",
                                padding: "10px 14px",
                                fontSize: 11,
                                color: "#9ca3af",
                                fontStyle: "italic",
                                textAlign: "center",
                                background: "#fafafa",
                              }}
                            >
                              Sem atendimento à tarde
                            </div>
                          )}
                        </Card>
                      </TooltipTrigger>
                      <TooltipContent>
                        <div style={{ fontSize: 13 }}>
                          <p style={{ fontWeight: 600, marginBottom: 4 }}>
                            {format(day, "dd 'de' MMMM", { locale: ptBR })}
                          </p>
                          <p>Pacientes: {totalPatients}</p>
                          <p>Exames: {totalExams}</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PeriodCounter({
  label,
  value,
  onChange,
  testId,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
  testId: string;
}) {
  const [local, setLocal] = useState(value.toString());

  useEffect(() => {
    setLocal(value.toString());
  }, [value]);

  const handleIncrement = () => {
    const next = value + 1;
    setLocal(next.toString());
    onChange(next);
  };

  const handleBlur = () => {
    const parsed = parseInt(local, 10);
    if (!isNaN(parsed) && parsed >= 0) {
      if (parsed !== value) onChange(parsed);
    } else {
      setLocal(value.toString());
    }
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 4,
      }}
    >
      <Label
        style={{ fontSize: 12, color: "#374151", whiteSpace: "nowrap", flexShrink: 0 }}
      >
        {label}
      </Label>
      <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
        <Button
          variant="outline"
          size="icon"
          style={{
            height: 28,
            width: 28,
            borderRadius: 6,
            flexShrink: 0,
          }}
          className="text-primary hover:bg-primary/10 hover:text-primary"
          onClick={handleIncrement}
          data-testid={`btn-increment-${testId}`}
        >
          <Plus className="h-3 w-3" />
        </Button>
        <Input
          type="number"
          min="0"
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onBlur={handleBlur}
          data-testid={`input-${testId}`}
          style={{
            height: 28,
            width: 52,
            textAlign: "center",
            fontSize: 13,
            fontWeight: 600,
            padding: "0 4px",
            flexShrink: 0,
          }}
          className="hide-spin-button"
        />
      </div>
    </div>
  );
}
