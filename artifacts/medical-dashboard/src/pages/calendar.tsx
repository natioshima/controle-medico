import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { format, addWeeks, subWeeks, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, getDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Copy, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import { useListAttendances, useUpsertAttendance, getListAttendancesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";

type Period = "morning" | "afternoon";

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const startOfCurrentWeek = startOfWeek(currentDate, { weekStartsOn: 1 });
  const endOfCurrentWeek = endOfWeek(currentDate, { weekStartsOn: 1 });

  const { data: attendances = [] } = useListAttendances({
    month: currentDate.getMonth() + 1,
    year: currentDate.getFullYear()
  });

  const upsertMutation = useUpsertAttendance();
  const upsertMutationRef = useRef(upsertMutation.mutate);
  upsertMutationRef.current = upsertMutation.mutate;

  const days = useMemo(() => {
    return eachDayOfInterval({ start: startOfCurrentWeek, end: endOfCurrentWeek });
  }, [startOfCurrentWeek, endOfCurrentWeek]);

  const handlePreviousWeek = () => setCurrentDate(subWeeks(currentDate, 1));
  const handleNextWeek = () => setCurrentDate(addWeeks(currentDate, 1));
  const handleToday = () => setCurrentDate(new Date());

  const handleCopyWeek = () => {
    let summaryText = `Resumo da semana: ${format(startOfCurrentWeek, "dd/MM")} a ${format(endOfCurrentWeek, "dd/MM")}\n\n`;
    
    days.forEach(day => {
      const dateStr = format(day, "yyyy-MM-dd");
      const morning = attendances.find(a => a.date === dateStr && a.period === "morning");
      const afternoon = attendances.find(a => a.date === dateStr && a.period === "afternoon");
      
      const dayName = format(day, "EEEE", { locale: ptBR });
      
      summaryText += `${dayName} (${format(day, "dd/MM")}):\n`;
      summaryText += `  Manhã: ${morning?.patients || 0} pacientes, ${morning?.exams || 0} exames\n`;
      if (getDay(day) !== 2 && getDay(day) !== 6) { // Tuesday is 2, Saturday is 6
        summaryText += `  Tarde: ${afternoon?.patients || 0} pacientes, ${afternoon?.exams || 0} exames\n`;
      }
      summaryText += "\n";
    });

    navigator.clipboard.writeText(summaryText);
    toast({
      title: "Semana copiada",
      description: "O resumo da semana foi copiado para a área de transferência.",
    });
  };

  const handleUpdate = useCallback((dateStr: string, period: Period, field: "patients" | "exams", value: number) => {
    const existing = attendances.find(a => a.date === dateStr && a.period === period);
    const data = {
      patients: field === "patients" ? value : (existing?.patients || 0),
      exams: field === "exams" ? value : (existing?.exams || 0),
    };

    upsertMutationRef.current(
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
        }
      }
    );
  }, [attendances, queryClient, toast]);

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Agenda Semanal</h1>
          <p className="text-muted-foreground mt-1">
            {format(startOfCurrentWeek, "MMMM 'de' yyyy", { locale: ptBR }).replace(/^\w/, c => c.toUpperCase())}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={handlePreviousWeek}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={handleToday}>
            Hoje
          </Button>
          <Button variant="outline" size="icon" onClick={handleNextWeek}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <div className="ml-2 h-6 w-px bg-border"></div>
          <Button variant="secondary" className="gap-2" onClick={handleCopyWeek}>
            <Copy className="h-4 w-4" />
            Copiar semana
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-7">
        {days.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const isToday = isSameDay(day, new Date());
          const dayOfWeek = getDay(day); // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
          
          const hasAfternoon = dayOfWeek !== 2 && dayOfWeek !== 6;
          
          const morningRecord = attendances.find(a => a.date === dateStr && a.period === "morning");
          const afternoonRecord = attendances.find(a => a.date === dateStr && a.period === "afternoon");

          const totalPatients = (morningRecord?.patients || 0) + (afternoonRecord?.patients || 0);
          const totalExams = (morningRecord?.exams || 0) + (afternoonRecord?.exams || 0);

          return (
            <Tooltip key={dateStr}>
              <TooltipTrigger asChild>
                <Card className={`overflow-hidden transition-all duration-200 ${isToday ? "ring-2 ring-primary ring-offset-2" : "hover:border-primary/50"}`}>
                  <div className={`p-3 text-center border-b ${isToday ? "bg-primary text-primary-foreground" : "bg-muted/50"}`}>
                    <div className="text-xs font-medium uppercase tracking-wider opacity-80">
                      {format(day, "EEE", { locale: ptBR })}
                    </div>
                    <div className="text-2xl font-bold mt-0.5">
                      {format(day, "dd")}
                    </div>
                  </div>
                  
                  <div className="flex flex-col h-full divide-y">
                    {/* Morning Section */}
                    <div className="p-3">
                      <div className="mb-2 text-xs font-semibold text-muted-foreground uppercase">Manhã</div>
                      <div className="space-y-3">
                        <PeriodCounter 
                          label="Pacientes" 
                          value={morningRecord?.patients || 0} 
                          onChange={(val) => handleUpdate(dateStr, "morning", "patients", val)}
                        />
                        <PeriodCounter 
                          label="Exames" 
                          value={morningRecord?.exams || 0} 
                          onChange={(val) => handleUpdate(dateStr, "morning", "exams", val)}
                        />
                      </div>
                    </div>

                    {/* Afternoon Section */}
                    {hasAfternoon ? (
                      <div className="p-3 bg-muted/20">
                        <div className="mb-2 text-xs font-semibold text-muted-foreground uppercase">Tarde</div>
                        <div className="space-y-3">
                          <PeriodCounter 
                            label="Pacientes" 
                            value={afternoonRecord?.patients || 0} 
                            onChange={(val) => handleUpdate(dateStr, "afternoon", "patients", val)}
                          />
                          <PeriodCounter 
                            label="Exames" 
                            value={afternoonRecord?.exams || 0} 
                            onChange={(val) => handleUpdate(dateStr, "afternoon", "exams", val)}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 flex-1 flex items-center justify-center text-xs text-muted-foreground/60 bg-muted/10 italic">
                        Sem atendimento
                      </div>
                    )}
                  </div>
                </Card>
              </TooltipTrigger>
              <TooltipContent>
                <div className="space-y-1 text-sm">
                  <p className="font-semibold">{format(day, "dd 'de' MMMM", { locale: ptBR })}</p>
                  <p>Total de pacientes: {totalPatients}</p>
                  <p>Total de exames: {totalExams}</p>
                </div>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
}

function PeriodCounter({ 
  label, 
  value, 
  onChange 
}: { 
  label: string; 
  value: number; 
  onChange: (val: number) => void;
}) {
  const [localValue, setLocalValue] = useState(value.toString());
  
  // Sync local value when external value changes
  useEffect(() => {
    setLocalValue(value.toString());
  }, [value]);

  const handleIncrement = () => {
    const newVal = value + 1;
    setLocalValue(newVal.toString());
    onChange(newVal);
  };

  const handleBlur = () => {
    const parsed = parseInt(localValue, 10);
    if (!isNaN(parsed) && parsed >= 0) {
      if (parsed !== value) {
        onChange(parsed);
      }
    } else {
      setLocalValue(value.toString());
    }
  };

  return (
    <div className="flex items-center justify-between gap-2">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-1">
        <Button 
          variant="outline" 
          size="icon" 
          className="h-6 w-6 rounded-sm text-primary hover:bg-primary/10 hover:text-primary transition-colors"
          onClick={handleIncrement}
        >
          <Plus className="h-3 w-3" />
        </Button>
        <Input 
          type="number" 
          min="0"
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          onBlur={handleBlur}
          className="h-6 w-12 text-center text-xs px-1 hide-spin-button bg-transparent border-transparent hover:border-input focus-visible:border-input focus-visible:ring-1 focus-visible:ring-primary/30"
        />
      </div>
    </div>
  );
}
