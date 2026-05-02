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

// 6-day week: Mon–Sat (no Sunday)
const DAY_HEADERS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

/**
 * Build a list of 6-column weeks for the given month.
 * Sundays are completely excluded from the grid.
 * Empty cells (null) represent days before the 1st of the month in that row.
 */
function getMonthWeeks(year: number, month: number): (Date | null)[][] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month, getDaysInMonth(firstDay));

  // All days of the month, excluding Sundays (getDay() === 0)
  const workDays = eachDayOfInterval({ start: firstDay, end: lastDay }).filter(
    (d) => getDay(d) !== 0
  );

  // How many empty cells before the first work-day?
  // Mon=1→0, Tue=2→1, Wed=3→2, Thu=4→3, Fri=5→4, Sat=6→5, Sun=0→0
  const firstDow = getDay(firstDay);
  const offset = firstDow === 0 ? 0 : firstDow - 1;

  const cells: (Date | null)[] = [
    ...Array<null>(offset).fill(null),
    ...workDays,
  ];

  // Pad to a multiple of 6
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
  const month = currentDate.getMonth(); // 0-indexed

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
        const dayName = format(day, "EEEE", { locale: ptBR });
        text += `${dayName} (${format(day, "dd/MM")}):\n`;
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

  const handleUpdate = useCallback(
    (
      dateStr: string,
      period: Period,
      field: "patients" | "exams",
      value: number
    ) => {
      const existing = attendances.find(
        (a) => a.date === dateStr && a.period === period
      );
      const data = {
        patients: field === "patients" ? value : (existing?.patients ?? 0),
        exams: field === "exams" ? value : (existing?.exams ?? 0),
      };

      upsertMutationRef.current(
        { date: dateStr, period, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({
              queryKey: getListAttendancesQueryKey(),
            });
          },
          onError: () => {
            toast({
              variant: "destructive",
              title: "Erro ao salvar",
              description: "Não foi possível salvar as alterações.",
            });
          },
        }
      );
    },
    [attendances, queryClient, toast]
  );

  const monthLabel = format(currentDate, "MMMM 'de' yyyy", { locale: ptBR }).replace(
    /^\w/,
    (c) => c.toUpperCase()
  );

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Agenda Médica
          </h1>
          <p className="text-muted-foreground mt-1 text-lg font-medium">
            {monthLabel}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePreviousMonth}
            data-testid="btn-prev-month"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            onClick={handleToday}
            data-testid="btn-today"
          >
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
          <div className="ml-2 h-6 w-px bg-border" />
          <Button
            variant="secondary"
            className="gap-2"
            onClick={handleCopyMonth}
            data-testid="btn-copy-month"
          >
            <Copy className="h-4 w-4" />
            Copiar mês
          </Button>
        </div>
      </div>

      {/* Calendar */}
      <div className="w-full overflow-x-auto">
        <div style={{ minWidth: 640 }}>
          {/* Column headers: Mon–Sat */}
          <div className="grid grid-cols-6 gap-1 mb-1">
            {DAY_HEADERS.map((h) => (
              <div
                key={h}
                className="text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground py-2"
              >
                {h}
              </div>
            ))}
          </div>

          {/* Weeks */}
          <div className="flex flex-col gap-1">
            {weeks.map((week, wi) => (
              <div key={wi} className="grid grid-cols-6 gap-1">
                {week.map((day, di) => {
                  if (!day) {
                    return (
                      <div
                        key={`empty-${wi}-${di}`}
                        className="rounded-lg bg-muted/20 border border-dashed border-muted/40 min-h-[160px]"
                      />
                    );
                  }

                  const dateStr = format(day, "yyyy-MM-dd");
                  const isToday = isSameDay(day, new Date());
                  const dow = getDay(day); // 0=Sun,1=Mon,2=Tue,6=Sat
                  // Terça (2) e sábado (6) → só manhã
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
                          className={`overflow-hidden transition-all duration-150 cursor-default ${
                            isToday
                              ? "ring-2 ring-primary ring-offset-1 shadow-md"
                              : "hover:border-primary/40 hover:shadow-sm"
                          }`}
                        >
                          {/* Day header */}
                          <div
                            className={`px-2 py-1.5 text-center border-b ${
                              isToday
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted/40"
                            }`}
                          >
                            <div className="text-[10px] font-semibold uppercase tracking-wider opacity-70">
                              {format(day, "EEE", { locale: ptBR })}
                            </div>
                            <div className="text-xl font-bold leading-tight">
                              {format(day, "dd")}
                            </div>
                          </div>

                          {/* Morning */}
                          <div className="p-2">
                            <div className="mb-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                              Manhã
                            </div>
                            <div className="space-y-1.5">
                              <PeriodCounter
                                label="Pacientes"
                                value={morningRec?.patients ?? 0}
                                onChange={(v) =>
                                  handleUpdate(dateStr, "morning", "patients", v)
                                }
                                testId={`${dateStr}-morning-patients`}
                              />
                              <PeriodCounter
                                label="Exames"
                                value={morningRec?.exams ?? 0}
                                onChange={(v) =>
                                  handleUpdate(dateStr, "morning", "exams", v)
                                }
                                testId={`${dateStr}-morning-exams`}
                              />
                            </div>
                          </div>

                          {/* Afternoon or "no attendance" note */}
                          {hasAfternoon ? (
                            <div className="p-2 border-t bg-muted/10">
                              <div className="mb-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                                Tarde
                              </div>
                              <div className="space-y-1.5">
                                <PeriodCounter
                                  label="Pacientes"
                                  value={afternoonRec?.patients ?? 0}
                                  onChange={(v) =>
                                    handleUpdate(
                                      dateStr,
                                      "afternoon",
                                      "patients",
                                      v
                                    )
                                  }
                                  testId={`${dateStr}-afternoon-patients`}
                                />
                                <PeriodCounter
                                  label="Exames"
                                  value={afternoonRec?.exams ?? 0}
                                  onChange={(v) =>
                                    handleUpdate(
                                      dateStr,
                                      "afternoon",
                                      "exams",
                                      v
                                    )
                                  }
                                  testId={`${dateStr}-afternoon-exams`}
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="border-t px-2 py-1 text-[10px] text-muted-foreground/50 italic text-center bg-muted/5">
                              Sem atendimento
                            </div>
                          )}
                        </Card>
                      </TooltipTrigger>
                      <TooltipContent>
                        <div className="space-y-1 text-sm">
                          <p className="font-semibold">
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
    <div className="flex items-center justify-between gap-1">
      <Label className="text-[10px] text-muted-foreground leading-none">
        {label}
      </Label>
      <div className="flex items-center gap-0.5">
        <Button
          variant="outline"
          size="icon"
          className="h-5 w-5 rounded-sm text-primary hover:bg-primary/10 hover:text-primary transition-colors"
          onClick={handleIncrement}
          data-testid={`btn-increment-${testId}`}
        >
          <Plus className="h-2.5 w-2.5" />
        </Button>
        <Input
          type="number"
          min="0"
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onBlur={handleBlur}
          data-testid={`input-${testId}`}
          className="h-5 w-10 text-center text-[11px] px-0.5 hide-spin-button bg-transparent border-transparent hover:border-input focus-visible:border-input focus-visible:ring-1 focus-visible:ring-primary/30"
        />
      </div>
    </div>
  );
}
