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
import { useToast } from "@/hooks/use-toast";

type Period = "morning" | "afternoon";
type PeriodValues = { patients: number; exams: number };

function skipSunday(date: Date, direction: 1 | -1): Date {
  let d = direction === 1 ? addDays(date, 1) : subDays(date, 1);
  if (getDay(d) === 0) d = direction === 1 ? addDays(d, 1) : subDays(d, 1);
  return d;
}

function formatDateLabel(date: Date): string {
  const dow = format(date, "EEEE", { locale: ptBR });
  const dmy = format(date, "dd/MM/yyyy");
  return `${dow.charAt(0).toUpperCase() + dow.slice(1)}, ${dmy}`;
}

// ── Fully-controlled period card — no internal state ──────────────────────────
interface PeriodCardProps {
  label: string;
  period: Period;
  patients: number;
  exams: number;
  onChangePatients: (v: number) => void;
  onChangeExams: (v: number) => void;
}

function PeriodCard({ label, period, patients, exams, onChangePatients, onChangeExams }: PeriodCardProps) {
  const color = period === "morning" ? "#f59e0b" : "#3b82f6";
  const bg    = period === "morning" ? "#fffbeb" : "#eff6ff";

  function clamp(v: number) { return Math.max(0, isNaN(v) ? 0 : v); }

  return (
    <div style={{ background: bg, borderRadius: 16, padding: "20px", border: `2px solid ${color}22` }}>
      <div style={{ fontSize: 14, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color, marginBottom: 16 }}>
        {label}
      </div>

      {/* Pacientes */}
      <FieldRow
        label="Pacientes"
        value={patients}
        color={color}
        onIncrement={() => onChangePatients(clamp(patients + 1))}
        onDecrement={() => onChangePatients(clamp(patients - 1))}
        onChange={(v) => onChangePatients(clamp(v))}
      />

      {/* Exames */}
      <div style={{ marginTop: 16 }}>
        <FieldRow
          label="Exames"
          value={exams}
          color={color}
          onIncrement={() => onChangeExams(clamp(exams + 1))}
          onDecrement={() => onChangeExams(clamp(exams - 1))}
          onChange={(v) => onChangeExams(clamp(v))}
        />
      </div>
    </div>
  );
}

interface FieldRowProps {
  label: string;
  value: number;
  color: string;
  onIncrement: () => void;
  onDecrement: () => void;
  onChange: (v: number) => void;
}

function FieldRow({ label, value, color, onIncrement, onDecrement, onChange }: FieldRowProps) {
  // Local input buffer only for the text field — keeps display smooth while typing
  const [inputStr, setInputStr] = useState(String(value));
  useEffect(() => { setInputStr(String(value)); }, [value]);

  const btnStyle = (border: string, col: string): React.CSSProperties => ({
    width: 56, height: 56, borderRadius: 12, background: "#fff",
    border: `2px solid ${border}`, color: col, fontSize: 28, fontWeight: 700,
    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
    flexShrink: 0, touchAction: "manipulation",
  });

  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {/* + button */}
        <button onClick={onIncrement} style={btnStyle(color, color)}>+</button>

        {/* numeric input */}
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={inputStr}
          onChange={(e) => {
            setInputStr(e.target.value);
            const n = parseInt(e.target.value, 10);
            if (!isNaN(n) && n >= 0) onChange(n);
          }}
          onBlur={() => {
            const n = parseInt(inputStr, 10);
            if (isNaN(n) || n < 0) { setInputStr(String(value)); }
          }}
          style={{
            flex: 1, height: 56, borderRadius: 12,
            border: "2px solid #d1d5db", fontSize: 28, fontWeight: 700,
            textAlign: "center", color: "#111827", background: "#fff", outline: "none",
          }}
        />

        {/* − button */}
        {value > 0 && (
          <button onClick={onDecrement} style={btnStyle("#d1d5db", "#6b7280")}>−</button>
        )}
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function DailyPage() {
  const [date, setDate] = useState(() => {
    const today = new Date();
    return getDay(today) === 0 ? addDays(today, 1) : today;
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const dateStr = format(date, "yyyy-MM-dd");
  const year  = date.getFullYear();
  const month = date.getMonth();
  const dow   = getDay(date);
  const hasAfternoon = dow !== 2 && dow !== 6;
  const isToday = isSameDay(date, new Date());

  const { data: attendances = [] } = useListAttendances({ month: month + 1, year });

  const morningRec   = attendances.find((a) => a.date === dateStr && a.period === "morning");
  const afternoonRec = attendances.find((a) => a.date === dateStr && a.period === "afternoon");

  // ── Lifted state: source of truth for UI (not the API response) ──────────
  const [local, setLocal] = useState<Record<string, PeriodValues>>({});

  // Key for the current date+period combination
  const mKey = `${dateStr}-morning`;
  const aKey = `${dateStr}-afternoon`;

  // Sync from API whenever the record changes (e.g. after save, date nav)
  useEffect(() => {
    setLocal((prev) => ({
      ...prev,
      [mKey]: { patients: morningRec?.patients ?? 0, exams: morningRec?.exams ?? 0 },
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [morningRec?.patients, morningRec?.exams, mKey]);

  useEffect(() => {
    setLocal((prev) => ({
      ...prev,
      [aKey]: { patients: afternoonRec?.patients ?? 0, exams: afternoonRec?.exams ?? 0 },
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [afternoonRec?.patients, afternoonRec?.exams, aKey]);

  const getLocal = (key: string): PeriodValues => local[key] ?? { patients: 0, exams: 0 };

  // Totals always derived from local state → update instantly on user interaction
  const morningLocal   = getLocal(mKey);
  const afternoonLocal = getLocal(aKey);
  const totalPatients  = morningLocal.patients + (hasAfternoon ? afternoonLocal.patients : 0);
  const totalExams     = morningLocal.exams    + (hasAfternoon ? afternoonLocal.exams    : 0);

  // ── Debounced save ────────────────────────────────────────────────────────
  const upsertMutation = useUpsertAttendance();
  const upsertRef  = useRef(upsertMutation.mutate);
  upsertRef.current = upsertMutation.mutate;

  // pendingRef: tracks the last-submitted values to avoid stale-closure overwrites
  const pendingRef = useRef<Map<string, PeriodValues>>(new Map());
  const debounceRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const scheduleUpsert = useCallback(
    (period: Period, values: PeriodValues) => {
      const key = `${dateStr}-${period}`;
      pendingRef.current.set(key, values);

      const existing = debounceRef.current.get(key);
      if (existing) clearTimeout(existing);

      debounceRef.current.set(
        key,
        setTimeout(() => {
          const latest = pendingRef.current.get(key) ?? values;
          upsertRef.current(
            { date: dateStr, period, data: latest },
            {
              onSuccess: () => {
                pendingRef.current.delete(key);
                queryClient.invalidateQueries({ queryKey: getListAttendancesQueryKey() });
              },
              onError: () => {
                pendingRef.current.delete(key);
                toast({ variant: "destructive", title: "Erro ao salvar", description: "Não foi possível salvar as alterações." });
              },
            }
          );
        }, 600)
      );
    },
    [dateStr, queryClient, toast]
  );

  // ── Handlers: update local state immediately, then debounce-save ──────────
  const handleChange = useCallback(
    (period: Period, field: "patients" | "exams", value: number) => {
      const key = period === "morning" ? mKey : aKey;
      setLocal((prev) => {
        const current = prev[key] ?? { patients: 0, exams: 0 };
        const updated = { ...current, [field]: value };
        // schedule save using the updated values
        scheduleUpsert(period, updated);
        return { ...prev, [key]: updated };
      });
    },
    [mKey, aKey, scheduleUpsert]
  );

  return (
    <div style={{ minHeight: "calc(100vh - 64px)", background: "#f8fafc", padding: "24px 16px 40px", boxSizing: "border-box" }}>
      <div style={{ maxWidth: 480, margin: "0 auto" }}>

        {/* Date Navigation */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
          <button
            onClick={() => setDate(skipSunday(date, -1))}
            style={{ width: 52, height: 52, borderRadius: 14, background: "#fff", border: "2px solid #e5e7eb", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, touchAction: "manipulation" }}
          >
            <ChevronLeft size={24} color="#374151" />
          </button>

          <div style={{ textAlign: "center", flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#111827", lineHeight: 1.3 }}>
              {formatDateLabel(date)}
            </div>
            {isToday && (
              <div style={{ display: "inline-block", marginTop: 4, fontSize: 12, fontWeight: 600, color: "#0d9488", background: "#ccfbf1", borderRadius: 20, padding: "2px 10px" }}>
                Hoje
              </div>
            )}
          </div>

          <button
            onClick={() => setDate(skipSunday(date, 1))}
            style={{ width: 52, height: 52, borderRadius: 14, background: "#fff", border: "2px solid #e5e7eb", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, touchAction: "manipulation" }}
          >
            <ChevronRight size={24} color="#374151" />
          </button>
        </div>

        {!isToday && (
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <button
              onClick={() => { const t = new Date(); setDate(getDay(t) === 0 ? addDays(t, 1) : t); }}
              style={{ background: "none", border: "none", color: "#0d9488", fontSize: 13, fontWeight: 600, cursor: "pointer", textDecoration: "underline", touchAction: "manipulation" }}
            >
              Ir para hoje
            </button>
          </div>
        )}

        {/* Main Card */}
        <div style={{ background: "#fff", borderRadius: 20, border: "1.5px solid #e5e7eb", boxShadow: "0 4px 24px 0 rgba(0,0,0,0.07)", padding: "24px 20px", marginTop: isToday ? 16 : 0 }}>

          {/* Totals — always up-to-date from local state */}
          {(totalPatients > 0 || totalExams > 0) && (
            <div style={{ display: "flex", gap: 12, marginBottom: 20, padding: "12px 16px", background: "#f0fdf4", borderRadius: 12, border: "1.5px solid #bbf7d0" }}>
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#16a34a" }}>{totalPatients}</div>
                <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 500 }}>pacientes no dia</div>
              </div>
              <div style={{ width: 1, background: "#bbf7d0" }} />
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#16a34a" }}>{totalExams}</div>
                <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 500 }}>exames no dia</div>
              </div>
            </div>
          )}

          {/* Manhã */}
          <PeriodCard
            label="Manhã"
            period="morning"
            patients={morningLocal.patients}
            exams={morningLocal.exams}
            onChangePatients={(v) => handleChange("morning", "patients", v)}
            onChangeExams={(v) => handleChange("morning", "exams", v)}
          />

          {/* Tarde */}
          {hasAfternoon && (
            <div style={{ marginTop: 16 }}>
              <PeriodCard
                label="Tarde"
                period="afternoon"
                patients={afternoonLocal.patients}
                exams={afternoonLocal.exams}
                onChangePatients={(v) => handleChange("afternoon", "patients", v)}
                onChangeExams={(v) => handleChange("afternoon", "exams", v)}
              />
            </div>
          )}

          {!hasAfternoon && (
            <div style={{ marginTop: 16, textAlign: "center", fontSize: 13, color: "#9ca3af", fontStyle: "italic", padding: "12px", background: "#f9fafb", borderRadius: 10 }}>
              {dow === 2 ? "Terças" : "Sábados"} — somente manhã
            </div>
          )}
        </div>

        <div style={{ textAlign: "center", marginTop: 16, fontSize: 12, color: "#9ca3af" }}>
          Salvo automaticamente
        </div>
      </div>
    </div>
  );
}
