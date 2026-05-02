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
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", color: "#111827", overflowX: "hidden" }}>

      {/* ── Navbar ── */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid #e5e7eb",
          padding: "0 24px",
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "linear-gradient(135deg, #0d9488, #0891b2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 4v16M4 12h16" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <span style={{ fontSize: 18, fontWeight: 700, color: "#0d9488" }}>Agenda Médica</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Link
            href="/login"
            style={{
              fontSize: 14,
              fontWeight: 500,
              color: "#374151",
              textDecoration: "none",
              padding: "8px 16px",
              borderRadius: 8,
              border: "1.5px solid #e5e7eb",
              background: "#fff",
              cursor: "pointer",
            }}
          >
            Entrar
          </Link>
          <Link
            href="/register"
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "#fff",
              textDecoration: "none",
              padding: "8px 18px",
              borderRadius: 8,
              background: "linear-gradient(135deg, #0d9488, #0891b2)",
              cursor: "pointer",
            }}
          >
            Criar conta
          </Link>
        </div>
      </header>

      {/* ── Hero ── */}
      <section
        style={{
          background: "linear-gradient(160deg, #f0fdfa 0%, #e0f2fe 50%, #f8fafc 100%)",
          padding: "80px 24px 100px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -60,
            right: -60,
            width: 360,
            height: 360,
            borderRadius: "50%",
            background: "radial-gradient(circle, #99f6e4 0%, transparent 70%)",
            opacity: 0.4,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -80,
            left: -40,
            width: 300,
            height: 300,
            borderRadius: "50%",
            background: "radial-gradient(circle, #bae6fd 0%, transparent 70%)",
            opacity: 0.5,
            pointerEvents: "none",
          }}
        />

        <div style={{ maxWidth: 720, margin: "0 auto", position: "relative" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "#ccfbf1",
              border: "1px solid #99f6e4",
              borderRadius: 20,
              padding: "6px 14px",
              fontSize: 13,
              fontWeight: 600,
              color: "#0d9488",
              marginBottom: 28,
            }}
          >
            <Star size={13} fill="#0d9488" />
            Sistema completo para médicos
          </div>

          <h1
            style={{
              fontSize: "clamp(32px, 5vw, 56px)",
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#0f172a",
              margin: "0 0 20px",
            }}
          >
            Controle de Atendimentos
            <br />
            <span
              style={{
                background: "linear-gradient(90deg, #0d9488, #0891b2)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Simples e Rápido
            </span>
          </h1>

          <p
            style={{
              fontSize: "clamp(16px, 2vw, 20px)",
              color: "#64748b",
              lineHeight: 1.7,
              maxWidth: 560,
              margin: "0 auto 40px",
            }}
          >
            Organize pacientes, exames e sua rotina diária em um só lugar. Calendário inteligente com resumo mensal automático.
          </p>

          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              href="/register"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "linear-gradient(135deg, #0d9488, #0891b2)",
                color: "#fff",
                textDecoration: "none",
                padding: "14px 28px",
                borderRadius: 12,
                fontSize: 16,
                fontWeight: 700,
                boxShadow: "0 4px 20px rgba(13,148,136,0.35)",
              }}
            >
              Começar agora
              <ChevronRight size={18} />
            </Link>
            <Link
              href="/login"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "#fff",
                color: "#0d9488",
                textDecoration: "none",
                padding: "14px 28px",
                borderRadius: 12,
                fontSize: 16,
                fontWeight: 600,
                border: "2px solid #0d9488",
              }}
            >
              Fazer login
            </Link>
          </div>

          <p style={{ marginTop: 18, fontSize: 13, color: "#9ca3af" }}>
            Gratuito · Sem cartão de crédito
          </p>
        </div>
      </section>

      {/* ── Dashboard Mockup ── */}
      <section style={{ padding: "60px 24px", background: "#fff" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div
            style={{
              borderRadius: 20,
              border: "1.5px solid #e2e8f0",
              overflow: "hidden",
              boxShadow: "0 20px 60px rgba(0,0,0,0.1)",
            }}
          >
            <div
              style={{
                background: "#f1f5f9",
                padding: "12px 20px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <div style={{ display: "flex", gap: 6 }}>
                {["#ff5f57", "#febc2e", "#28c840"].map((c, i) => (
                  <div key={i} style={{ width: 12, height: 12, borderRadius: "50%", background: c }} />
                ))}
              </div>
              <div
                style={{
                  flex: 1,
                  background: "#e2e8f0",
                  borderRadius: 6,
                  padding: "4px 12px",
                  fontSize: 12,
                  color: "#94a3b8",
                  maxWidth: 260,
                  margin: "0 auto",
                }}
              >
                agenda-medica.app
              </div>
            </div>

            <div style={{ background: "#f8fafc", padding: "20px" }}>
              <div
                style={{
                  background: "#fff",
                  borderRadius: 10,
                  padding: "12px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  marginBottom: 16,
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                }}
              >
                <span style={{ fontWeight: 700, color: "#0d9488", fontSize: 14 }}>Agenda Médica</span>
                {["Calendário", "Diário", "Resumo"].map((t) => (
                  <span key={t} style={{ fontSize: 13, color: t === "Calendário" ? "#0d9488" : "#94a3b8", fontWeight: t === "Calendário" ? 600 : 400 }}>{t}</span>
                ))}
              </div>

              <div
                style={{
                  background: "#fff",
                  borderRadius: 10,
                  padding: "16px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16, color: "#111" }}>Agenda Médica</div>
                    <div style={{ fontSize: 13, color: "#6b7280" }}>Maio de 2026</div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {["←", "Hoje", "→"].map((b) => (
                      <div key={b} style={{ padding: "4px 10px", background: "#f1f5f9", borderRadius: 6, fontSize: 12, color: "#374151" }}>{b}</div>
                    ))}
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 6, marginBottom: 6 }}>
                  {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
                    <div key={d} style={{ textAlign: "center", fontSize: 11, fontWeight: 600, color: "#9ca3af", padding: "4px 0" }}>{d}</div>
                  ))}
                </div>

                {[
                  [null, null, null, "01", "02", "03"],
                  ["05", "06", "07", "08", "09", "10"],
                  ["12", "13", "14", "15", "16", "17"],
                ].map((week, wi) => (
                  <div key={wi} style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 6, marginBottom: 6 }}>
                    {week.map((day, di) =>
                      day === null ? (
                        <div key={di} style={{ background: "#f9fafb", borderRadius: 8, height: 72, border: "1.5px dashed #e5e7eb" }} />
                      ) : (
                        <div
                          key={di}
                          style={{
                            background: day === "02" ? "#f0fdfa" : "#fff",
                            borderRadius: 8,
                            height: 72,
                            border: day === "02" ? "2px solid #0d9488" : "1px solid #e2e8f0",
                            padding: "6px 8px",
                            fontSize: 11,
                          }}
                        >
                          <div style={{ fontWeight: 600, color: day === "02" ? "#0d9488" : "#374151", marginBottom: 4 }}>{day}</div>
                          {(wi > 0 || di >= 3) && (
                            <>
                              <div style={{ color: "#64748b", marginBottom: 2 }}>☀ {(di * 3 + wi * 2 + 4) % 8 + 4}p</div>
                              {di !== 1 && di !== 5 && <div style={{ color: "#64748b" }}>🌤 {(di + wi + 2) % 5 + 2}p</div>}
                            </>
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
      <section style={{ padding: "80px 24px", background: "#f8fafc" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <h2 style={{ fontSize: "clamp(24px, 3.5vw, 40px)", fontWeight: 800, margin: "0 0 12px", color: "#0f172a" }}>
              Tudo que você precisa para organizar seus atendimentos
            </h2>
            <p style={{ fontSize: 17, color: "#64748b", maxWidth: 500, margin: "0 auto" }}>
              Pensado para médicos que querem foco na rotina, não em planilhas.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24 }}>
            {[
              {
                icon: <CalendarDays size={28} color="#0d9488" />,
                bg: "#f0fdfa", border: "#99f6e4",
                title: "Calendário Inteligente",
                desc: "Visualize toda a sua agenda mensal de segunda a sábado em uma única tela.",
              },
              {
                icon: <Users size={28} color="#3b82f6" />,
                bg: "#eff6ff", border: "#bfdbfe",
                title: "Controle por Período",
                desc: "Registre pacientes e exames separados por manhã e tarde para cada dia.",
              },
              {
                icon: <FlaskConical size={28} color="#8b5cf6" />,
                bg: "#f5f3ff", border: "#ddd6fe",
                title: "Registro de Exames",
                desc: "Acompanhe o volume de exames realizados em cada turno com facilidade.",
              },
              {
                icon: <BarChart3 size={28} color="#f59e0b" />,
                bg: "#fffbeb", border: "#fde68a",
                title: "Resumo Mensal",
                desc: "Totais automáticos de pacientes e exames por semana e mês.",
              },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  background: "#fff",
                  borderRadius: 16,
                  padding: "28px 24px",
                  border: "1.5px solid #e2e8f0",
                  boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 14,
                    background: item.bg,
                    border: `1.5px solid ${item.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 16,
                  }}
                >
                  {item.icon}
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px", color: "#111827" }}>{item.title}</h3>
                <p style={{ fontSize: 14, color: "#6b7280", lineHeight: 1.6, margin: 0 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features + Mobile mockup ── */}
      <section style={{ padding: "80px 24px", background: "#fff" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 60, alignItems: "center" }}>
          <div>
            <h2 style={{ fontSize: "clamp(22px, 3vw, 36px)", fontWeight: 800, margin: "0 0 16px", color: "#0f172a" }}>
              Funcionalidades pensadas para a sua rotina
            </h2>
            <p style={{ fontSize: 16, color: "#64748b", lineHeight: 1.7, marginBottom: 28 }}>
              Do registro diário ao resumo completo, tudo automatizado para que você foque no que importa: seus pacientes.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                "Cadastro de atendimentos por dia",
                "Separação por manhã e tarde",
                "Edição fácil com um clique",
                "Multiusuário — vários médicos",
                "Dados salvos automaticamente",
                "Funciona no celular e no desktop",
              ].map((f) => (
                <div key={f} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <CheckCircle2 size={18} color="#0d9488" />
                  <span style={{ fontSize: 15, color: "#374151" }}>{f}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile mockup */}
          <div style={{ display: "flex", justifyContent: "center" }}>
            <div
              style={{
                width: 260,
                background: "#0f172a",
                borderRadius: 36,
                padding: "12px",
                boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
              }}
            >
              <div style={{ background: "#f8fafc", borderRadius: 26, overflow: "hidden", minHeight: 460 }}>
                <div style={{ background: "#fff", padding: "10px 16px 6px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 11, fontWeight: 600 }}>9:41</span>
                  <div style={{ width: 60, height: 14, background: "#0f172a", borderRadius: 10 }} />
                  <span style={{ fontSize: 11 }}>100%</span>
                </div>
                <div style={{ padding: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: "#fff", border: "1.5px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>←</div>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color: "#111" }}>Sexta, 02/05/2026</div>
                      <div style={{ fontSize: 11, color: "#0d9488", background: "#ccfbf1", borderRadius: 10, padding: "1px 8px", display: "inline-block", marginTop: 2 }}>Hoje</div>
                    </div>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: "#fff", border: "1.5px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>→</div>
                  </div>
                  <div style={{ background: "#fff", borderRadius: 16, padding: "14px", border: "1.5px solid #e2e8f0", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
                    <div style={{ background: "#f0fdf4", borderRadius: 10, padding: "8px 12px", marginBottom: 12, display: "flex", gap: 12, border: "1px solid #bbf7d0" }}>
                      <div style={{ flex: 1, textAlign: "center" }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: "#16a34a" }}>12</div>
                        <div style={{ fontSize: 10, color: "#6b7280" }}>pacientes</div>
                      </div>
                      <div style={{ width: 1, background: "#bbf7d0" }} />
                      <div style={{ flex: 1, textAlign: "center" }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: "#16a34a" }}>7</div>
                        <div style={{ fontSize: 10, color: "#6b7280" }}>exames</div>
                      </div>
                    </div>
                    {[
                      { label: "Manhã", color: "#f59e0b", bg: "#fffbeb", vals: [8, 5] },
                      { label: "Tarde", color: "#3b82f6", bg: "#eff6ff", vals: [4, 2] },
                    ].map(({ label, color, bg, vals }) => (
                      <div key={label} style={{ background: bg, borderRadius: 10, padding: "10px 12px", marginBottom: 8 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, color, textTransform: "uppercase", marginBottom: 8 }}>{label}</div>
                        {["Pacientes", "Exames"].map((l, i) => (
                          <div key={l} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: i === 0 ? 6 : 0 }}>
                            <div style={{ width: 28, height: 28, borderRadius: 6, background: "#fff", border: `1.5px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color }}>{`+`}</div>
                            <div style={{ flex: 1, height: 28, borderRadius: 6, background: "#fff", border: "1.5px solid #d1d5db", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700 }}>{vals[i]}</div>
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
      <section style={{ padding: "80px 24px", background: "linear-gradient(135deg, #f0fdfa, #e0f2fe)" }}>
        <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "center" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: "linear-gradient(135deg, #0d9488, #0891b2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              boxShadow: "0 8px 20px rgba(13,148,136,0.3)",
            }}
          >
            <ShieldCheck size={32} color="#fff" />
          </div>
          <h2 style={{ fontSize: "clamp(22px, 3vw, 36px)", fontWeight: 800, margin: "0 0 14px", color: "#0f172a" }}>
            Seus dados estão seguros
          </h2>
          <p style={{ fontSize: 17, color: "#475569", lineHeight: 1.7, maxWidth: 520, margin: "0 auto 40px" }}>
            Cada médico tem seu próprio acesso com dados completamente separados. Nenhum usuário vê os dados de outro.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 40, flexWrap: "wrap" }}>
            {[
              { icon: <ShieldCheck size={20} color="#0d9488" />, text: "Login seguro com senha criptografada" },
              { icon: <Users size={20} color="#0d9488" />, text: "Dados separados por usuário" },
              { icon: <Clock size={20} color="#0d9488" />, text: "Sessão protegida automaticamente" },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "#374151", fontWeight: 500 }}>
                {item.icon}
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Mobile CTA banner ── */}
      <section style={{ padding: "48px 24px", background: "#fff" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div
            style={{
              background: "linear-gradient(135deg, #0d9488, #0891b2)",
              borderRadius: 24,
              padding: "40px 32px",
              display: "flex",
              alignItems: "center",
              gap: 24,
              flexWrap: "wrap",
              justifyContent: "space-between",
              boxShadow: "0 12px 40px rgba(13,148,136,0.3)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 52, height: 52, background: "rgba(255,255,255,0.2)", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Smartphone size={28} color="#fff" />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 18, color: "#fff", marginBottom: 4 }}>Funciona no celular</div>
                <div style={{ fontSize: 14, color: "rgba(255,255,255,0.8)" }}>O Calendário Diário foi feito para uso rápido no mobile</div>
              </div>
            </div>
            <Link
              href="/register"
              style={{
                background: "#fff",
                color: "#0d9488",
                textDecoration: "none",
                padding: "12px 24px",
                borderRadius: 10,
                fontSize: 15,
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              Experimente grátis
            </Link>
          </div>
        </div>
      </section>

      {/* ── CTA Final ── */}
      <section style={{ padding: "80px 24px", background: "#0f172a", textAlign: "center" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <h2 style={{ fontSize: "clamp(24px, 3.5vw, 44px)", fontWeight: 800, color: "#fff", margin: "0 0 16px", lineHeight: 1.2 }}>
            Comece a organizar seus atendimentos hoje mesmo
          </h2>
          <p style={{ fontSize: 17, color: "#94a3b8", marginBottom: 36, lineHeight: 1.6 }}>
            Rápido de configurar. Fácil de usar. Sem complicações.
          </p>
          <Link
            href="/register"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "linear-gradient(135deg, #0d9488, #0891b2)",
              color: "#fff",
              textDecoration: "none",
              padding: "16px 36px",
              borderRadius: 14,
              fontSize: 17,
              fontWeight: 700,
              boxShadow: "0 8px 24px rgba(13,148,136,0.4)",
            }}
          >
            Criar conta grátis
            <ChevronRight size={20} />
          </Link>
          <p style={{ marginTop: 16, fontSize: 13, color: "#475569" }}>
            Já tem uma conta?{" "}
            <Link href="/login" style={{ color: "#0d9488", textDecoration: "none", fontWeight: 600 }}>
              Fazer login
            </Link>
          </p>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ background: "#0f172a", borderTop: "1px solid #1e293b", padding: "24px", textAlign: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            flexWrap: "wrap",
            marginBottom: 12,
          }}
        >
          <span style={{ fontSize: 15, fontWeight: 700, color: "#0d9488" }}>Agenda Médica</span>
          <span style={{ color: "#334155", fontSize: 12 }}>|</span>
          <Link href="/login" style={{ fontSize: 13, color: "#64748b", textDecoration: "none" }}>Login</Link>
          <Link href="/register" style={{ fontSize: 13, color: "#64748b", textDecoration: "none" }}>Cadastro</Link>
        </div>
        <p style={{ fontSize: 12, color: "#475569", margin: 0 }}>
          © {new Date().getFullYear()} Agenda Médica · Todos os direitos reservados
        </p>
      </footer>
    </div>
  );
}
