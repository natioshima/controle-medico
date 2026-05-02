import { useState, useCallback, useRef, useEffect } from "react";
import { format, addDays, subDays, getDay, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListAttendances,
  useUpsertAttendance,
  getListAttendancesQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

type Period = "morning" | "afternoon";

function skipSunday(date: Date, direction: 1 | -1): Date {
  let d = direction === 1 ? addDays(date, 1) : subDays(date, 1);
  if (getDay(d) === 0) {
    d = direction === 1 ? addDays(d, 1) : subDays(d, 1);
  }
  return d;
}

function formatDateLabel(date: Date): string {
  const dow = format(date, "EEEE", { locale: ptBR });
  const dmy = format(date, "dd/MM/yyyy");
  return `${dow.charAt(0).toUpperCase() + dow.slice(1)}, ${dmy}`;
}

interface PeriodCardProps {
  label: string;
  dateStr: string;
  period: Period;
  patients: number;
  exams: number;
  onUpdate: (period: Period, field: "patients" | "exams", value: number) => void;
}

function PeriodCard({ label, dateStr: _dateStr, period, patients, exams, onUpdate }: PeriodCardProps) {
  const [localPatients, setLocalPatients] = useState(patients);
  const [localExams, setLocalExams] = useState(exams);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync from API when data changes
  useEffect(() => { setLocalPatients(patients); }, [patients]);
  useEffect(() => { setLocalExams(exams); }, [exams]);

  function triggerSave(field: "patients" | "exams", value: number) {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onUpdate(period, field, value);
    }, 600);
  }

  function handlePatientChange(val: number) {
    const v = Math.max(0, val);
    setLocalPatients(v);
    triggerSave("patients", v);
  }

  function handleExamChange(val: number) {
    const v = Math.max(0, val);
    setLocalExams(v);
    triggerSave("exams", v);
  }

  const periodColor = period === "morning" ? "#f59e0b" : "#3b82f6";
  const periodBg = period === "morning" ? "#fffbeb" : "#eff6ff";

  return (
    <div
      style={{
        background: periodBg,
        borderRadius: 16,
        padding: "20px 20px",
        border: `2px solid ${periodColor}22`,
      }}
    >
      <div
        style={{
          fontSize: 14,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          color: periodColor,
          marginBottom: 16,
        }}
      >
        {label}
      </div>

      {/* Pacientes */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>
          Pacientes
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            onClick={() => handlePatientChange(localPatients + 1)}
            style={{
              width: 56,
              height: 56,
              borderRadius: 12,
              background: "#fff",
              border: `2px solid ${periodColor}`,
              color: periodColor,
              fontSize: 28,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              touchAction: "manipulation",
            }}
          >
            +
          </button>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={localPatients}
            onChange={(e) => handlePatientChange(parseInt(e.target.value) || 0)}
            style={{
              flex: 1,
              height: 56,
              borderRadius: 12,
              border: "2px solid #d1d5db",
              fontSize: 28,
              fontWeight: 700,
              textAlign: "center",
              color: "#111827",
              background: "#fff",
              outline: "none",
            }}
          />
          {localPatients > 0 && (
            <button
              onClick={() => handlePatientChange(Math.max(0, localPatients - 1))}
              style={{
                width: 56,
                height: 56,
                borderRadius: 12,
                background: "#fff",
                border: "2px solid #d1d5db",
                color: "#6b7280",
                fontSize: 28,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                touchAction: "manipulation",
              }}
            >
              −
            </button>
          )}
        </div>
      </div>

      {/* Exames */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>
          Exames
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            onClick={() => handleExamChange(localExams + 1)}
            style={{
              width: 56,
              height: 56,
              borderRadius: 12,
              background: "#fff",
              border: `2px solid ${periodColor}`,
              color: periodColor,
              fontSize: 28,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              touchAction: "manipulation",
            }}
          >
            +
          </button>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={localExams}
            onChange={(e) => handleExamChange(parseInt(e.target.value) || 0)}
            style={{
              flex: 1,
              height: 56,
              borderRadius: 12,
              border: "2px solid #d1d5db",
              fontSize: 28,
              fontWeight: 700,
              textAlign: "center",
              color: "#111827",
              background: "#fff",
              outline: "none",
            }}
          />
          {localExams > 0 && (
            <button
              onClick={() => handleExamChange(Math.max(0, localExams - 1))}
              style={{
                width: 56,
                height: 56,
                borderRadius: 12,
                background: "#fff",
                border: "2px solid #d1d5db",
                color: "#6b7280",
                fontSize: 28,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                touchAction: "manipulation",
              }}
            >
              −
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DailyPage() {
  const [date, setDate] = useState(() => {
    const today = new Date();
    if (getDay(today) === 0) return addDays(today, 1);
    return today;
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const dateStr = format(date, "yyyy-MM-dd");
  const year = date.getFullYear();
  const month = date.getMonth();
  const dow = getDay(date);
  const hasAfternoon = dow !== 2 && dow !== 6;
  const isToday = isSameDay(date, new Date());

  const { data: attendances = [] } = useListAttendances({
    month: month + 1,
    year,
  });

  const upsertMutation = useUpsertAttendance();
  const upsertRef = useRef(upsertMutation.mutate);
  upsertRef.current = upsertMutation.mutate;

  const morningRec = attendances.find((a) => a.date === dateStr && a.period === "morning");
  const afternoonRec = attendances.find((a) => a.date === dateStr && a.period === "afternoon");

  const handleUpdate = useCallback(
    (period: Period, field: "patients" | "exams", value: number) => {
      const existing = period === "morning" ? morningRec : afternoonRec;
      const data = {
        patients: field === "patients" ? value : (existing?.patients ?? 0),
        exams: field === "exams" ? value : (existing?.exams ?? 0),
      };
      upsertRef.current(
        { date: dateStr, period, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListAttendancesQueryKey() });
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
    [dateStr, morningRec, afternoonRec, queryClient, toast]
  );

  const totalPatients =
    (morningRec?.patients ?? 0) + (afternoonRec?.patients ?? 0);
  const totalExams =
    (morningRec?.exams ?? 0) + (afternoonRec?.exams ?? 0);

  return (
    <div
      style={{
        minHeight: "calc(100vh - 64px)",
        background: "#f8fafc",
        padding: "24px 16px 40px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ maxWidth: 480, margin: "0 auto" }}>

        {/* Date Navigation */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 8,
          }}
        >
          <button
            onClick={() => setDate(skipSunday(date, -1))}
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "#fff",
              border: "2px solid #e5e7eb",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              touchAction: "manipulation",
            }}
          >
            <ChevronLeft size={24} color="#374151" />
          </button>

          <div style={{ textAlign: "center", flex: 1 }}>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: "#111827",
                lineHeight: 1.3,
              }}
            >
              {formatDateLabel(date)}
            </div>
            {isToday && (
              <div
                style={{
                  display: "inline-block",
                  marginTop: 4,
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#0d9488",
                  background: "#ccfbf1",
                  borderRadius: 20,
                  padding: "2px 10px",
                }}
              >
                Hoje
              </div>
            )}
          </div>

          <button
            onClick={() => setDate(skipSunday(date, 1))}
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "#fff",
              border: "2px solid #e5e7eb",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              touchAction: "manipulation",
            }}
          >
            <ChevronRight size={24} color="#374151" />
          </button>
        </div>

        {/* Atalho Hoje */}
        {!isToday && (
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <button
              onClick={() => {
                const today = new Date();
                setDate(getDay(today) === 0 ? addDays(today, 1) : today);
              }}
              style={{
                background: "none",
                border: "none",
                color: "#0d9488",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                textDecoration: "underline",
                touchAction: "manipulation",
              }}
            >
              Ir para hoje
            </button>
          </div>
        )}

        {/* Main Card */}
        <div
          style={{
            background: "#fff",
            borderRadius: 20,
            border: "1.5px solid #e5e7eb",
            boxShadow: "0 4px 24px 0 rgba(0,0,0,0.07)",
            padding: "24px 20px",
            marginTop: isToday ? 16 : 0,
          }}
        >
          {/* Totais */}
          {(totalPatients > 0 || totalExams > 0) && (
            <div
              style={{
                display: "flex",
                gap: 12,
                marginBottom: 20,
                padding: "12px 16px",
                background: "#f0fdf4",
                borderRadius: 12,
                border: "1.5px solid #bbf7d0",
              }}
            >
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#16a34a" }}>
                  {totalPatients}
                </div>
                <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 500 }}>
                  pacientes no dia
                </div>
              </div>
              <div
                style={{ width: 1, background: "#bbf7d0" }}
              />
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#16a34a" }}>
                  {totalExams}
                </div>
                <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 500 }}>
                  exames no dia
                </div>
              </div>
            </div>
          )}

          {/* Manhã */}
          <PeriodCard
            label="Manhã"
            dateStr={dateStr}
            period="morning"
            patients={morningRec?.patients ?? 0}
            exams={morningRec?.exams ?? 0}
            onUpdate={handleUpdate}
          />

          {/* Tarde */}
          {hasAfternoon && (
            <div style={{ marginTop: 16 }}>
              <PeriodCard
                label="Tarde"
                dateStr={dateStr}
                period="afternoon"
                patients={afternoonRec?.patients ?? 0}
                exams={afternoonRec?.exams ?? 0}
                onUpdate={handleUpdate}
              />
            </div>
          )}

          {/* Aviso terça/sábado */}
          {!hasAfternoon && (
            <div
              style={{
                marginTop: 16,
                textAlign: "center",
                fontSize: 13,
                color: "#9ca3af",
                fontStyle: "italic",
                padding: "12px",
                background: "#f9fafb",
                borderRadius: 10,
              }}
            >
              {dow === 2 ? "Terças" : "Sábados"} — somente manhã
            </div>
          )}
        </div>

        {/* Salvo automaticamente */}
        <div
          style={{
            textAlign: "center",
            marginTop: 16,
            fontSize: 12,
            color: "#9ca3af",
          }}
        >
          Salvo automaticamente
        </div>
      </div>
    </div>
  );
}
