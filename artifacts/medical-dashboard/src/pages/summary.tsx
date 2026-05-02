import { useState, useMemo } from "react";
import { format, subMonths, addMonths, getDaysInMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Download, Users, FileText, Activity, CalendarDays } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

import { useGetMonthlySummary, useListAttendances, useExportAttendancesCsv, getGetMonthlySummaryQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function SummaryPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const { toast } = useToast();

  const month = currentDate.getMonth() + 1;
  const year = currentDate.getFullYear();

  const { data: summary, isLoading } = useGetMonthlySummary(
    { month, year },
    { query: { enabled: true, queryKey: getGetMonthlySummaryQueryKey({ month, year }) } }
  );

  const { data: attendances = [] } = useListAttendances({ month, year });

  const { refetch: fetchCsv } = useExportAttendancesCsv(
    { month, year },
    { query: { enabled: false, queryKey: ["exportAttendancesCsv", { month, year }] } }
  );

  const handlePreviousMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  const handleExportCsv = async () => {
    try {
      const { data } = await fetchCsv();
      if (data) {
        const blob = new Blob([data], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `agenda-medica-${year}-${month.toString().padStart(2, "0")}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast({
          title: "Download concluído",
          description: "O arquivo CSV foi exportado com sucesso.",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro na exportação",
        description: "Não foi possível gerar o arquivo CSV.",
      });
    }
  };

  // Build chart data from real attendance records grouped by day
  const chartData = useMemo(() => {
    const totalDays = getDaysInMonth(new Date(year, month - 1, 1));
    return Array.from({ length: totalDays }, (_, i) => {
      const day = i + 1;
      const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const dayRecords = attendances.filter((a) => a.date === dateStr);
      const pacientes = dayRecords.reduce((sum, a) => sum + a.patients, 0);
      const exames = dayRecords.reduce((sum, a) => sum + a.exams, 0);
      return { name: String(day), pacientes, exames };
    });
  }, [attendances, month, year]);

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Resumo Mensal</h1>
          <p className="text-muted-foreground mt-1">Estatísticas e totais de atendimento</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white rounded-md border p-1 shadow-sm">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handlePreviousMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="w-32 text-center font-medium capitalize">
              {format(currentDate, "MMMM yyyy", { locale: ptBR })}
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleNextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          
          <Button onClick={handleExportCsv} className="gap-2 shadow-sm">
            <Download className="h-4 w-4" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {!isLoading && summary ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total de Pacientes</CardTitle>
                <Users className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{summary.totalPatients}</div>
                <div className="mt-1 flex text-xs text-muted-foreground">
                  <span>{summary.totalMorningPatients} manhã</span>
                  <span className="mx-2">•</span>
                  <span>{summary.totalAfternoonPatients} tarde</span>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total de Exames</CardTitle>
                <FileText className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{summary.totalExams}</div>
                <div className="mt-1 flex text-xs text-muted-foreground">
                  <span>{summary.totalMorningExams} manhã</span>
                  <span className="mx-2">•</span>
                  <span>{summary.totalAfternoonExams} tarde</span>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">Média Diária</CardTitle>
                <Activity className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{summary.avgPatientsPerDay.toFixed(1)}</div>
                <p className="mt-1 text-xs text-muted-foreground">
                  pacientes por dia útil
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">Dias com Atendimento</CardTitle>
                <CalendarDays className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{summary.totalDays}</div>
                <p className="mt-1 text-xs text-muted-foreground">
                  no mês selecionado
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-sm border-border">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">Atendimentos Diários</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#64748b' }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#64748b' }}
                    />
                    <Tooltip
                      contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      cursor={{ fill: '#f1f5f9' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    <Bar dataKey="pacientes" name="Pacientes" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    <Bar dataKey="exames" name="Exames" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="flex h-64 items-center justify-center">
          <div className="text-muted-foreground flex items-center gap-2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
            Carregando resumo...
          </div>
        </div>
      )}
    </div>
  );
}
