import { Link } from "wouter";
import {
  CalendarDays,
  Users,
  FlaskConical,
  BarChart3,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  ChevronRight,
  Clock,
  Star,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="w-full overflow-x-hidden font-sans text-gray-900">

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 4v16M4 12h16" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-base font-bold text-teal-600 leading-none">Agenda Médica</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="text-sm font-medium text-gray-700 px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors no-underline"
            >
              Entrar
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold text-white px-3 py-2 rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 hover:opacity-90 transition-opacity no-underline"
            >
              Criar conta
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative bg-gradient-to-br from-teal-50 via-sky-50 to-slate-50 px-4 py-16 sm:py-24 text-center overflow-hidden">
        <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-teal-200/30 pointer-events-none" />
        <div className="absolute -bottom-16 -left-8 w-56 h-56 rounded-full bg-sky-200/40 pointer-events-none" />

        <div className="relative max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 bg-teal-100 border border-teal-200 rounded-full px-3 py-1.5 text-xs font-semibold text-teal-700 mb-6">
            <Star size={12} fill="currentColor" />
            Sistema completo para médicos
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-slate-900 mb-4">
            Controle de Atendimentos
            <br />
            <span className="bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
              Simples e Rápido
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-500 leading-relaxed max-w-lg mx-auto mb-8">
            Organize pacientes, exames e sua rotina diária em um só lugar. Calendário inteligente com resumo mensal automático.
          </p>

          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 text-white no-underline px-6 py-3 rounded-xl text-base font-bold shadow-lg shadow-teal-500/30 hover:opacity-90 transition-opacity"
            >
              Começar agora <ChevronRight size={18} />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-white text-teal-600 no-underline px-6 py-3 rounded-xl text-base font-semibold border-2 border-teal-600 hover:bg-teal-50 transition-colors"
            >
              Fazer login
            </Link>
          </div>

          <p className="mt-4 text-xs text-gray-400">Gratuito · Sem cartão de crédito</p>
        </div>
      </section>

      {/* ── Dashboard Mockup ── */}
      <section className="px-4 py-12 bg-white">
        <div className="max-w-3xl mx-auto">
          <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xl shadow-slate-200/60">
            {/* Browser chrome */}
            <div className="bg-slate-100 px-4 py-3 flex items-center gap-2 border-b border-slate-200">
              <div className="flex gap-1.5">
                {["#ff5f57", "#febc2e", "#28c840"].map((c, i) => (
                  <div key={i} className="w-3 h-3 rounded-full" style={{ background: c }} />
                ))}
              </div>
              <div className="flex-1 bg-slate-200 rounded-md px-3 py-1 text-xs text-slate-400 max-w-[200px] mx-auto text-center">
                agenda-medica.app
              </div>
            </div>

            {/* App content */}
            <div className="bg-slate-50 p-3 sm:p-4">
              {/* Mini navbar */}
              <div className="bg-white rounded-lg px-3 py-2 flex items-center gap-4 mb-3 border border-slate-200 shadow-sm overflow-hidden">
                <span className="font-bold text-teal-600 text-sm shrink-0">Agenda Médica</span>
                {["Calendário", "Diário", "Resumo"].map((t) => (
                  <span
                    key={t}
                    className="text-xs shrink-0 hidden sm:block"
                    style={{ color: t === "Calendário" ? "#0d9488" : "#94a3b8", fontWeight: t === "Calendário" ? 600 : 400 }}
                  >{t}</span>
                ))}
              </div>

              {/* Calendar */}
              <div className="bg-white rounded-xl p-3 border border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="font-bold text-sm text-gray-900">Agenda Médica</div>
                    <div className="text-xs text-gray-500">Maio de 2026</div>
                  </div>
                  <div className="flex gap-1">
                    {["←", "Hoje", "→"].map((b) => (
                      <div key={b} className="px-2 py-1 bg-slate-100 rounded text-xs text-gray-700">{b}</div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-6 gap-1 mb-1">
                  {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
                    <div key={d} className="text-center text-xs font-semibold text-gray-400 py-1">{d}</div>
                  ))}
                </div>

                {[
                  [null, null, null, "01", "02", "03"],
                  ["05", "06", "07", "08", "09", "10"],
                  ["12", "13", "14", "15", "16", "17"],
                ].map((week, wi) => (
                  <div key={wi} className="grid grid-cols-6 gap-1 mb-1">
                    {week.map((day, di) =>
                      day === null ? (
                        <div key={di} className="bg-gray-50 rounded-lg border border-dashed border-gray-200 h-12 sm:h-16" />
                      ) : (
                        <div
                          key={di}
                          className="rounded-lg p-1 border text-xs h-12 sm:h-16"
                          style={{
                            background: day === "02" ? "#f0fdfa" : "#fff",
                            borderColor: day === "02" ? "#0d9488" : "#e2e8f0",
                            borderWidth: day === "02" ? 2 : 1,
                          }}
                        >
                          <div className="font-semibold mb-0.5" style={{ color: day === "02" ? "#0d9488" : "#374151", fontSize: 10 }}>{day}</div>
                          {(wi > 0 || di >= 3) && (
                            <div className="text-gray-500 leading-tight hidden sm:block" style={{ fontSize: 9 }}>
                              <div>☀ {(di * 3 + wi * 2 + 4) % 8 + 4}p</div>
                              {di !== 1 && di !== 5 && <div>🌤 {(di + wi + 2) % 5 + 2}p</div>}
                            </div>
                          )}
                        </div>
                      )
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Benefits ── */}
      <section className="px-4 py-16 bg-slate-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
              Tudo que você precisa para organizar seus atendimentos
            </h2>
            <p className="text-base text-slate-500 max-w-md mx-auto">
              Pensado para médicos que querem foco na rotina, não em planilhas.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                icon: <CalendarDays size={24} color="#0d9488" />,
                bg: "#f0fdfa", border: "#99f6e4",
                title: "Calendário Inteligente",
                desc: "Visualize toda a sua agenda mensal de segunda a sábado em uma única tela.",
              },
              {
                icon: <Users size={24} color="#3b82f6" />,
                bg: "#eff6ff", border: "#bfdbfe",
                title: "Controle por Período",
                desc: "Registre pacientes e exames separados por manhã e tarde para cada dia.",
              },
              {
                icon: <FlaskConical size={24} color="#8b5cf6" />,
                bg: "#f5f3ff", border: "#ddd6fe",
                title: "Registro de Exames",
                desc: "Acompanhe o volume de exames realizados em cada turno com facilidade.",
              },
              {
                icon: <BarChart3 size={24} color="#f59e0b" />,
                bg: "#fffbeb", border: "#fde68a",
                title: "Resumo Mensal",
                desc: "Totais automáticos de pacientes e exames por semana e mês.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: item.bg, border: `1.5px solid ${item.border}` }}
                >
                  {item.icon}
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features + Mobile mockup ── */}
      <section className="px-4 py-16 bg-white">
        <div className="max-w-4xl mx-auto flex flex-col lg:flex-row gap-12 items-center">
          {/* Text list */}
          <div className="w-full lg:w-1/2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-4">
              Funcionalidades pensadas para a sua rotina
            </h2>
            <p className="text-base text-slate-500 leading-relaxed mb-6">
              Do registro diário ao resumo completo, tudo automatizado para que você foque no que importa: seus pacientes.
            </p>
            <div className="flex flex-col gap-3">
              {[
                "Cadastro de atendimentos por dia",
                "Separação por manhã e tarde",
                "Edição fácil com um clique",
                "Multiusuário — vários médicos",
                "Dados salvos automaticamente",
                "Funciona no celular e no desktop",
              ].map((f) => (
                <div key={f} className="flex items-center gap-2.5">
                  <CheckCircle2 size={16} className="text-teal-600 shrink-0" />
                  <span className="text-sm text-gray-700">{f}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile mockup */}
          <div className="w-full lg:w-1/2 flex justify-center">
            <div className="w-56 max-w-full bg-slate-900 rounded-[32px] p-2.5 shadow-2xl shadow-slate-400/30">
              <div className="bg-slate-50 rounded-[24px] overflow-hidden">
                {/* Status bar */}
                <div className="bg-white px-3 py-2 flex justify-between items-center">
                  <span className="text-xs font-semibold">9:41</span>
                  <div className="w-12 h-3 bg-slate-900 rounded-full" />
                  <span className="text-xs">100%</span>
                </div>
                {/* Content */}
                <div className="p-2.5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-sm">←</div>
                    <div className="text-center">
                      <div className="font-bold text-xs text-gray-900">Sex, 02/05/2026</div>
                      <div className="text-xs text-teal-600 bg-teal-50 rounded-full px-2 mt-0.5 inline-block">Hoje</div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-sm">→</div>
                  </div>
                  <div className="bg-white rounded-2xl p-2.5 border border-slate-200 shadow-sm">
                    <div className="bg-green-50 rounded-xl p-2 mb-2 flex gap-2 border border-green-100">
                      <div className="flex-1 text-center">
                        <div className="text-lg font-extrabold text-green-600">12</div>
                        <div className="text-xs text-gray-500">pacientes</div>
                      </div>
                      <div className="w-px bg-green-200" />
                      <div className="flex-1 text-center">
                        <div className="text-lg font-extrabold text-green-600">7</div>
                        <div className="text-xs text-gray-500">exames</div>
                      </div>
                    </div>
                    {[
                      { label: "Manhã", color: "#f59e0b", bg: "#fffbeb", vals: [8, 5] },
                      { label: "Tarde", color: "#3b82f6", bg: "#eff6ff", vals: [4, 2] },
                    ].map(({ label, color, bg, vals }) => (
                      <div key={label} className="rounded-xl p-2 mb-1.5" style={{ background: bg }}>
                        <div className="text-xs font-bold uppercase mb-1.5" style={{ color, fontSize: 9 }}>{label}</div>
                        {["Pacientes", "Exames"].map((l, i) => (
                          <div key={l} className="flex items-center gap-1 mb-1">
                            <div className="w-6 h-6 rounded bg-white flex items-center justify-center text-xs font-bold border" style={{ borderColor: color, color }}>+</div>
                            <div className="flex-1 h-6 rounded bg-white border border-gray-200 flex items-center justify-center text-xs font-bold">{vals[i]}</div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Security ── */}
      <section className="px-4 py-16 bg-gradient-to-br from-teal-50 to-sky-50">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-teal-500/30">
            <ShieldCheck size={28} color="#fff" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
            Seus dados estão seguros
          </h2>
          <p className="text-base text-slate-500 leading-relaxed max-w-md mx-auto mb-8">
            Cada médico tem seu próprio acesso com dados completamente separados. Nenhum usuário vê os dados de outro.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-8 flex-wrap">
            {[
              { icon: <ShieldCheck size={16} className="text-teal-600 shrink-0" />, text: "Login seguro com senha criptografada" },
              { icon: <Users size={16} className="text-teal-600 shrink-0" />, text: "Dados separados por usuário" },
              { icon: <Clock size={16} className="text-teal-600 shrink-0" />, text: "Sessão protegida automaticamente" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-gray-700 font-medium justify-center">
                {item.icon}
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Mobile CTA banner ── */}
      <section className="px-4 py-10 bg-white">
        <div className="max-w-2xl mx-auto">
          <div className="bg-gradient-to-r from-teal-600 to-cyan-600 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-5 justify-between shadow-xl shadow-teal-500/25">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                <Smartphone size={24} color="#fff" />
              </div>
              <div>
                <div className="font-bold text-base text-white mb-0.5">Funciona no celular</div>
                <div className="text-sm text-white/80">Calendário Diário feito para uso rápido no mobile</div>
              </div>
            </div>
            <Link
              href="/register"
              className="bg-white text-teal-600 no-underline px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap hover:bg-teal-50 transition-colors w-full sm:w-auto text-center"
            >
              Experimente grátis
            </Link>
          </div>
        </div>
      </section>

      {/* ── CTA Final ── */}
      <section className="px-4 py-16 bg-slate-900 text-center">
        <div className="max-w-lg mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-4 leading-tight">
            Comece a organizar seus atendimentos hoje mesmo
          </h2>
          <p className="text-base text-slate-400 mb-8 leading-relaxed">
            Rápido de configurar. Fácil de usar. Sem complicações.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 text-white no-underline px-7 py-3.5 rounded-xl text-base font-bold shadow-lg shadow-teal-500/35 hover:opacity-90 transition-opacity"
          >
            Criar conta grátis <ChevronRight size={18} />
          </Link>
          <p className="mt-4 text-xs text-slate-500">
            Já tem uma conta?{" "}
            <Link href="/login" className="text-teal-400 no-underline font-semibold hover:underline">
              Fazer login
            </Link>
          </p>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 border-t border-slate-800 px-4 py-5 text-center">
        <div className="flex items-center justify-center gap-4 flex-wrap mb-2">
          <span className="text-sm font-bold text-teal-500">Agenda Médica</span>
          <span className="text-slate-700 text-xs">|</span>
          <Link href="/login" className="text-xs text-slate-500 no-underline hover:text-slate-300">Login</Link>
          <Link href="/register" className="text-xs text-slate-500 no-underline hover:text-slate-300">Cadastro</Link>
        </div>
        <p className="text-xs text-slate-600">
          © {new Date().getFullYear()} Agenda Médica · Todos os direitos reservados
        </p>
      </footer>
    </div>
  );
}
