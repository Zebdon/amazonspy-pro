import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════
   AMAZONSPY PRO — Global Amazon Intelligence Platform
   Freemium SaaS · All Marketplaces · AI-Powered
═══════════════════════════════════════════════════════════════ */

// ─── CONSTANTS ────────────────────────────────────────────────

const MARKETPLACES = [
  { id: "es", flag: "🇪🇸", name: "Amazon.es", currency: "€", label: "España" },
  { id: "com", flag: "🇺🇸", name: "Amazon.com", currency: "$", label: "USA" },
  { id: "de", flag: "🇩🇪", name: "Amazon.de", currency: "€", label: "Alemania" },
  { id: "fr", flag: "🇫🇷", name: "Amazon.fr", currency: "€", label: "Francia" },
  { id: "it", flag: "🇮🇹", name: "Amazon.it", currency: "€", label: "Italia" },
  { id: "co.uk", flag: "🇬🇧", name: "Amazon.co.uk", currency: "£", label: "UK" },
  { id: "co.jp", flag: "🇯🇵", name: "Amazon.co.jp", currency: "¥", label: "Japón" },
  { id: "com.br", flag: "🇧🇷", name: "Amazon.com.br", currency: "R$", label: "Brasil" },
];

const CATEGORIES = [
  { id: "home", label: "Hogar y Cocina", icon: "🏠" },
  { id: "electronics", label: "Electrónica", icon: "⚡" },
  { id: "sports", label: "Deporte", icon: "🏋️" },
  { id: "beauty", label: "Belleza", icon: "💄" },
  { id: "toys", label: "Juguetes", icon: "🧸" },
  { id: "pets", label: "Mascotas", icon: "🐾" },
  { id: "health", label: "Salud", icon: "💊" },
  { id: "books", label: "Libros / KDP", icon: "📚" },
  { id: "fashion", label: "Moda", icon: "👗" },
  { id: "garden", label: "Jardín", icon: "🌿" },
  { id: "office", label: "Oficina", icon: "💼" },
  { id: "auto", label: "Automoción", icon: "🚗" },
];

const PLANS = [
  {
    id: "free", name: "Free", price: 0, period: "",
    color: "#64748b", glow: "#64748b40",
    features: ["5 búsquedas/día", "Top 10 productos", "Calculadora básica", "1 marketplace"],
    limits: { searches: 5, products: 10, marketplaces: 1, ai: 3 },
    cta: "Empezar gratis",
  },
  {
    id: "starter", name: "Starter", price: 29, period: "/mes",
    color: "#3b82f6", glow: "#3b82f640",
    features: ["100 búsquedas/día", "Top 50 productos", "Keywords avanzadas", "3 marketplaces", "IA Advisor (50 consultas)", "Alertas de precio"],
    limits: { searches: 100, products: 50, marketplaces: 3, ai: 50 },
    cta: "Comenzar prueba",
    badge: "Popular",
  },
  {
    id: "pro", name: "Pro", price: 79, period: "/mes",
    color: "#f59e0b", glow: "#f59e0b40",
    features: ["Búsquedas ilimitadas", "Todos los productos", "Spy de competidores", "Todos los marketplaces", "IA ilimitada", "Exportar CSV/Excel", "API Access", "Afiliados tracker"],
    limits: { searches: 9999, products: 9999, marketplaces: 8, ai: 9999 },
    cta: "Ir a Pro",
    badge: "Más completo",
  },
  {
    id: "agency", name: "Agency", price: 199, period: "/mes",
    color: "#a855f7", glow: "#a855f740",
    features: ["Todo de Pro", "10 sub-cuentas", "White-label", "Soporte prioritario", "Onboarding personal", "Datos históricos 3 años"],
    limits: { searches: 9999, products: 9999, marketplaces: 8, ai: 9999 },
    cta: "Contactar ventas",
  },
];

const TOOLS = [
  { id: "product-research", icon: "🔭", label: "Product Research", desc: "Analiza nichos y productos", free: true },
  { id: "keyword-hunter", icon: "🔑", label: "Keyword Hunter", desc: "Volumen, CPC, tendencias", free: true },
  { id: "competitor-spy", icon: "🕵️", label: "Competitor Spy", desc: "Analiza a tu competencia", free: false },
  { id: "fba-calculator", icon: "🧮", label: "FBA Calculator", desc: "Calcula rentabilidad", free: true },
  { id: "trend-tracker", icon: "📈", label: "Trend Tracker", desc: "Tendencias por mes", free: false },
  { id: "affiliate-tracker", icon: "🔗", label: "Affiliate Tracker", desc: "Gestiona links de afiliado", free: false },
  { id: "listing-builder", icon: "✍️", label: "Listing Builder IA", desc: "Crea listings optimizados con IA", free: false },
  { id: "kdp-spy", icon: "📚", label: "KDP Spy", desc: "Analiza libros y nichos KDP", free: true },
  { id: "price-alerts", icon: "🔔", label: "Price Alerts", desc: "Alertas de cambios de precio", free: false },
  { id: "profit-dashboard", icon: "💰", label: "Profit Dashboard", desc: "Centraliza tus ganancias", free: false },
];

// ─── DATA GENERATOR ───────────────────────────────────────────

function r(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function rf(min, max) { return +(Math.random() * (max - min) + min).toFixed(2); }

const KEYWORDS_BY_CAT = {
  home: ["organizador cajones", "sartén antiadherente", "bandeja bambú", "filtro café reutilizable", "taza térmica"],
  electronics: ["auriculares inalámbricos", "cargador rápido USB-C", "soporte móvil coche", "tira LED inteligente", "webcam 4K"],
  sports: ["bandas de resistencia", "botella de agua acero", "colchoneta yoga antideslizante", "pesas ajustables", "cuerda saltar"],
  beauty: ["sérum vitamina C", "mascarilla facial arcilla", "aceite de argán puro", "pinceles maquillaje set", "crema antiedad"],
  toys: ["cubo Rubik 3x3", "puzzle 1000 piezas", "juego de mesa familiar", "slime kit niños", "figura Funko Pop"],
  pets: ["cama perro ortopédica", "rascador gato grande", "correa retráctil 5m", "comedero automático", "juguete interactivo"],
  health: ["vitaminas D3+K2", "proteína whey vainilla", "tensiómetro digital", "masajeador cervical", "kit primeros auxilios"],
  books: ["libro colorear adultos", "planner semanal", "cuaderno punteado A5", "diario gratitud", "agenda 2025"],
  fashion: ["calcetines deportivos pack", "gorra visera curva", "bufanda lana merino", "cinturón cuero genuino", "mochila impermeable"],
  garden: ["maceta autoregable", "semillas hierbas aromáticas", "guantes jardín mujer", "manguera extensible", "compostador"],
  office: ["soporte portátil ajustable", "ratón ergonómico silencioso", "alfombrilla XXL escritorio", "archivador carpetas A4", "bolígrafo roller set"],
  auto: ["funda volante cuero", "ambientador coche premium", "cargador solar dual USB", "organizador maletero", "aspirador mini coche"],
};

const BRANDS = ["NovaPrime", "ZenCraft", "EcoBliss", "TurboMax", "PureLife", "SmartHome", "FlexFit", "NaturalGlow", "SwiftTech", "CozyNest", "BrightWave", "ProElite", "GreenLeaf", "UrbanStyle", "MaxComfort"];

function genProduct(id, catId, marketplace) {
  const kws = KEYWORDS_BY_CAT[catId] || KEYWORDS_BY_CAT.home;
  const kw = kws[r(0, kws.length - 1)];
  const brand = BRANDS[r(0, BRANDS.length - 1)];
  const multiplier = marketplace.id === "com" ? 1.1 : marketplace.id === "co.jp" ? 130 : marketplace.id === "com.br" ? 5.5 : 1;
  const price = +(rf(8.99, 79.99) * multiplier).toFixed(2);
  const monthlySales = r(200, 9000);
  const revenue = +(price * monthlySales).toFixed(0);
  const fbaFee = +(price * 0.15 + 3.2).toFixed(2);
  const cogs = +(price * rf(0.18, 0.32)).toFixed(2);
  const profitUnit = +(price - fbaFee - cogs - price * 0.05).toFixed(2);
  const profit = +(profitUnit * monthlySales).toFixed(0);
  const margin = +((profitUnit / price) * 100).toFixed(1);
  const reviews = r(30, 15000);
  const rating = rf(3.7, 4.95);
  const bsr = r(50, 120000);
  const trend = r(-20, 55);
  const competition = ["Baja", "Media", "Alta", "Muy Alta"][r(0, 3)];
  const opportunity = margin > 28 && reviews < 2000 ? "🔥 Explosiva" : margin > 20 && reviews < 5000 ? "⭐ Alta" : margin > 12 ? "✅ Media" : "⚠️ Baja";
  const score = Math.min(99, Math.max(30, Math.round(
    (margin > 25 ? 30 : margin > 15 ? 20 : 10) +
    (reviews < 1000 ? 25 : reviews < 5000 ? 15 : 5) +
    (trend > 20 ? 20 : trend > 0 ? 12 : 5) +
    r(5, 25)
  )));
  const months = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  const monthlyData = months.map((m, i) => {
    const seas = [0.8, 0.75, 0.9, 1.0, 1.1, 1.05, 1.2, 1.15, 1.0, 1.3, 1.8, 2.1][i];
    const s = Math.round(monthlySales * seas * rf(0.7, 1.3));
    return { month: m, sales: s, revenue: Math.round(s * price), bsr: r(Math.max(10, bsr - 15000), bsr + 20000) };
  });
  return {
    id, asin: "B0" + Math.random().toString(36).substr(2,8).toUpperCase(),
    title: `${brand} ${kw} ${["Pro","Elite","Plus","Premium","Max","Ultra"][r(0,5)]} ${r(1,3) > 1 ? "- Pack " + r(2,5) : ""}`.trim(),
    brand, category: catId, keyword: kw, price, currency: marketplace.currency,
    monthlySales, revenue, fbaFee, cogs, profitUnit, profit, margin,
    reviews, rating, bsr, trend, competition, opportunity, score, monthlyData,
    affiliateUrl: `https://amazon.${marketplace.id}/dp/B0XXXXX?tag=yourtag-21`,
    affiliateEst: Math.round(revenue * 0.04),
  };
}

function genMarket(catId, marketplace) {
  const products = Array.from({ length: 25 }, (_, i) => genProduct(i + 1, catId, marketplace));
  return {
    products,
    totalRevenue: products.reduce((a, b) => a + b.revenue, 0),
    avgPrice: +(products.reduce((a, b) => a + b.price, 0) / products.length).toFixed(2),
    avgMargin: +(products.reduce((a, b) => a + b.margin, 0) / products.length).toFixed(1),
    avgReviews: Math.round(products.reduce((a, b) => a + b.reviews, 0) / products.length),
    topOpportunity: products.filter(p => p.opportunity.includes("Alta") || p.opportunity.includes("Explos")).length,
  };
}

// ─── MICRO UI ────────────────────────────────────────────────

function ScoreRing({ score, size = 48 }) {
  const c = score >= 80 ? "#10b981" : score >= 65 ? "#f59e0b" : "#ef4444";
  const r2 = size / 2 - 4;
  const circ = 2 * Math.PI * r2;
  const dash = (score / 100) * circ;
  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={r2} fill="none" stroke="#1e293b" strokeWidth="3.5" />
      <circle cx={size/2} cy={size/2} r={r2} fill="none" stroke={c} strokeWidth="3.5"
        strokeDasharray={`${dash} ${circ - dash}`} strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`} />
      <text x={size/2} y={size/2 + 5} textAnchor="middle" fill={c} fontSize={size * 0.28} fontWeight="800">{score}</text>
    </svg>
  );
}

function Pill({ label, color = "#334155" }) {
  return <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: color + "25", color, border: `1px solid ${color}50`, whiteSpace: "nowrap" }}>{label}</span>;
}

function TrendBadge({ v }) {
  const up = v >= 0;
  return <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 20, background: up ? "#10b98120" : "#ef444420", color: up ? "#10b981" : "#ef4444" }}>{up ? "▲" : "▼"}{Math.abs(v)}%</span>;
}

function Stars({ n }) {
  return <span style={{ color: "#f59e0b", fontSize: 11 }}>{"★".repeat(Math.floor(n))}{"☆".repeat(5 - Math.floor(n))}<span style={{ color: "#64748b", marginLeft: 3 }}>{n}</span></span>;
}

function BarMini({ data, key2, color }) {
  const max = Math.max(...data.map(d => d[key2]));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 52 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
          <div style={{ width: "100%", background: color, opacity: 0.75 + (d[key2] / max) * 0.25, height: `${Math.max(4, (d[key2] / max) * 44)}px`, borderRadius: "2px 2px 0 0" }} />
          {data.length <= 12 && <span style={{ fontSize: 7, color: "#475569" }}>{d.month?.slice(0,1)}</span>}
        </div>
      ))}
    </div>
  );
}

function SparkLine({ data, color }) {
  if (!data?.length) return null;
  const w = 100, h = 32;
  const max = Math.max(...data), min = Math.min(...data), range = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 6) - 3}`).join(" ");
  return (
    <svg width={w} height={h}><polyline fill="none" stroke={color} strokeWidth="2" points={pts} strokeLinecap="round" strokeLinejoin="round" /></svg>
  );
}

function Loader() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 0", gap: 16 }}>
      <div style={{ width: 48, height: 48, borderRadius: "50%", border: "3px solid #1e293b", borderTop: "3px solid #f59e0b", animation: "spin 0.8s linear infinite" }} />
      <p style={{ color: "#64748b", fontSize: 13 }}>Analizando mercado global...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function LockedOverlay({ plan, onUpgrade }) {
  return (
    <div style={{ position: "absolute", inset: 0, background: "rgba(248,250,252,0.92)", borderRadius: "inherit", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, zIndex: 10, backdropFilter: "blur(3px)" }}>
      <span style={{ fontSize: 32 }}>🔒</span>
      <p style={{ color: "#475569", fontSize: 13, textAlign: "center", margin: 0 }}>Disponible en plan <strong style={{ color: "#f59e0b" }}>{plan}</strong></p>
      <button onClick={onUpgrade} style={{ background: "linear-gradient(135deg,#f59e0b,#ef4444)", border: "none", borderRadius: 8, padding: "8px 20px", color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>Mejorar plan</button>
    </div>
  );
}

// ─── PRODUCT DETAIL MODAL ─────────────────────────────────────

function ProductModal({ p, cur, onClose, onUpgrade, isPro }) {
  if (!p) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.4)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, backdropFilter: "blur(4px)" }} onClick={onClose}>
      <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 24, padding: 32, maxWidth: 800, width: "100%", maxHeight: "92vh", overflowY: "auto", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }} onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div style={{ display: "flex", gap: 16, marginBottom: 20, alignItems: "flex-start" }}>
          <ScoreRing score={p.score} size={54} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 10, color: "#f59e0b", fontWeight: 700, letterSpacing: 2, marginBottom: 4 }}>ASIN: {p.asin}</div>
            <h2 style={{ color: "#1e293b", fontSize: 16, fontWeight: 800, margin: "0 0 8px", lineHeight: 1.4 }}>{p.title}</h2>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <Stars n={p.rating} />
              <span style={{ fontSize: 11, color: "#64748b" }}>({p.reviews.toLocaleString()} reseñas)</span>
              <TrendBadge v={p.trend} />
              <Pill label={p.competition} color={p.competition === "Baja" ? "#10b981" : p.competition === "Media" ? "#f59e0b" : "#ef4444"} />
              <span style={{ fontSize: 11, color: "#64748b" }}>{p.opportunity}</span>
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 }}>
          {[
            { l: "Precio", v: `${cur}${p.price}`, c: "#1e293b" },
            { l: "Ventas/mes", v: p.monthlySales.toLocaleString(), c: "#818cf8" },
            { l: "Revenue/mes", v: `${cur}${(p.revenue/1000).toFixed(1)}K`, c: "#f59e0b" },
            { l: "BSR", v: `#${p.bsr.toLocaleString()}`, c: "#ec4899" },
            { l: "Tarifa FBA", v: `${cur}${p.fbaFee}`, c: "#ef4444" },
            { l: "Costo prod.", v: `${cur}${p.cogs}`, c: "#94a3b8" },
            { l: "Profit/unid.", v: `${cur}${p.profitUnit}`, c: p.profitUnit > 0 ? "#10b981" : "#ef4444" },
            { l: "Margen neto", v: `${p.margin}%`, c: p.margin > 25 ? "#10b981" : p.margin > 15 ? "#f59e0b" : "#ef4444" },
          ].map((m, i) => (
            <div key={i} style={{ background: "#f8fafc", borderRadius: 10, padding: "12px 14px", border: `1px solid ${m.c}20` }}>
              <div style={{ fontSize: 10, color: "#64748b", marginBottom: 3 }}>{m.l}</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: m.c }}>{m.v}</div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div style={{ background: "#f8fafc", borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600, marginBottom: 10 }}>📊 VENTAS MENSUALES</div>
            <BarMini data={p.monthlyData} key2="sales" color="#818cf8" />
          </div>
          <div style={{ background: "#f8fafc", borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600, marginBottom: 10 }}>💰 REVENUE MENSUAL</div>
            <BarMini data={p.monthlyData} key2="revenue" color="#f59e0b" />
          </div>
        </div>

        {/* Affiliate */}
        <div style={{ background: isPro ? "#f0fdf4" : "#f8fafc", border: `1px solid ${isPro ? "#10b98140" : "#e2e8f0"}`, borderRadius: 12, padding: 16, position: "relative", overflow: "hidden" }}>
          {!isPro && <LockedOverlay plan="Pro" onUpgrade={onUpgrade} />}
          <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600, marginBottom: 8 }}>🔗 LINK DE AFILIADO AMAZON</div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <code style={{ fontSize: 11, color: "#10b981", background: "#f0fdf4", padding: "6px 10px", borderRadius: 6, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.affiliateUrl}</code>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "#64748b" }}>Comisión est.</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#10b981" }}>{cur}{p.affiliateEst}/mes</div>
            </div>
          </div>
        </div>

        <button onClick={onClose} style={{ marginTop: 16, width: "100%", background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 10, padding: "11px 0", color: "#475569", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Cerrar</button>
      </div>
    </div>
  );
}

// ─── PRICING MODAL ────────────────────────────────────────────

function PricingModal({ onClose, currentPlan, onSelect }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.5)", zIndex: 3000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, backdropFilter: "blur(8px)" }} onClick={onClose}>
      <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 32, padding: 40, maxWidth: 960, width: "100%", maxHeight: "92vh", overflowY: "auto", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.3)" }} onClick={e => e.stopPropagation()}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h2 style={{ color: "#1e293b", fontSize: 32, fontWeight: 900, margin: "0 0 8px", fontFamily: "'Syne', sans-serif" }}>Elige tu plan</h2>
          <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>Cancela cuando quieras · Prueba 14 días gratis en Starter y Pro</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          {PLANS.map(plan => (
            <div key={plan.id} style={{
              background: "#ffffff", border: `2px solid ${plan.id === currentPlan ? plan.color : "#e2e8f0"}`,
              borderRadius: 16, padding: 20, position: "relative",
              boxShadow: plan.id === currentPlan ? `0 0 30px ${plan.glow}` : "none",
              transition: "all 0.2s",
            }}>
              {plan.badge && (
                <div style={{ position: "absolute", top: -11, left: "50%", transform: "translateX(-50%)", background: plan.color, color: "#fff", fontSize: 10, fontWeight: 800, padding: "3px 12px", borderRadius: 20 }}>{plan.badge}</div>
              )}
              <div style={{ fontSize: 13, fontWeight: 800, color: plan.color, marginBottom: 6 }}>{plan.name}</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: "#1e293b", marginBottom: 2, fontFamily: "'Syne', sans-serif" }}>
                {plan.price === 0 ? "Gratis" : `€${plan.price}`}
                <span style={{ fontSize: 12, color: "#64748b", fontWeight: 400 }}>{plan.period}</span>
              </div>
              <div style={{ height: 1, background: "#e2e8f0", margin: "14px 0" }} />
              {plan.features.map((f, i) => (
                <div key={i} style={{ fontSize: 11, color: "#64748b", marginBottom: 6, display: "flex", gap: 6 }}>
                  <span style={{ color: plan.color }}>✓</span> {f}
                </div>
              ))}
              <button onClick={() => { onSelect(plan.id); onClose(); }} style={{
                marginTop: 16, width: "100%", background: plan.id === currentPlan ? "#f1f5f9" : `linear-gradient(135deg, ${plan.color}, ${plan.color}cc)`,
                border: plan.id === currentPlan ? "1px solid #e2e8f0" : "none", borderRadius: 10, padding: "10px 0", color: plan.id === currentPlan ? "#475569" : "#fff",
                fontWeight: 700, fontSize: 12, cursor: "pointer",
              }}>{plan.id === currentPlan ? "Plan actual" : plan.cta}</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────

export default function AmazonSpyPro() {
  const [plan, setPlan] = useState("free");
  const [activeTab, setActiveTab] = useState("home");
  const [activeTool, setActiveTool] = useState(null);
  const [marketplace, setMarketplace] = useState(MARKETPLACES[0]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [marketData, setMarketData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showPricing, setShowPricing] = useState(false);
  const [sortBy, setSortBy] = useState("revenue");
  const [filterOpp, setFilterOpp] = useState("all");
  const [searchQ, setSearchQ] = useState("");
  const [aiMessages, setAiMessages] = useState([
    { role: "assistant", content: "¡Hola! Soy tu asistente IA especializado en Amazon FBA. Puedo analizar nichos, estrategias de lanzamiento, keywords, rentabilidad y más. ¿Por dónde empezamos? 🚀" }
  ]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [calc, setCalc] = useState({ price: 34.99, cogs: 9, fba: 5.8, ppc: 2.5, units: 150 });
  const [searchCount, setSearchCount] = useState(0);
  const [affiliates, setAffiliates] = useState([
    { id: 1, product: "Bandas de resistencia", asin: "B08XXXXX1", clicks: 342, conversions: 18, commission: 124.5, marketplace: "Amazon.es" },
    { id: 2, product: "Sérum vitamina C", asin: "B09XXXXX2", clicks: 891, conversions: 47, commission: 389.2, marketplace: "Amazon.com" },
    { id: 3, product: "Colchoneta yoga", asin: "B07XXXXX3", clicks: 156, conversions: 9, commission: 67.8, marketplace: "Amazon.de" },
  ]);
  const chatEndRef = useRef(null);
  const currentPlanData = PLANS.find(p => p.id === plan);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [aiMessages]);

  const planLimits = currentPlanData?.limits || PLANS[0].limits;
  const isPro = plan === "pro" || plan === "agency";
  const isStarter = plan === "starter" || isPro;

  function runAnalysis() {
    const limit = planLimits.searches;
    if (searchCount >= limit && limit < 9999) {
      setShowPricing(true); return;
    }
    setLoading(true);
    setSearchCount(c => c + 1);
    setTimeout(() => { setMarketData(genMarket(category.id, marketplace)); setLoading(false); setActiveTool("product-research"); }, 1100);
  }

  const products = marketData?.products || [];
  const displayProducts = products.slice(0, planLimits.products);
  const filtered = displayProducts.filter(p => {
    if (searchQ && !p.title.toLowerCase().includes(searchQ.toLowerCase()) && !p.keyword.toLowerCase().includes(searchQ.toLowerCase())) return false;
    if (filterOpp !== "all" && !p.opportunity.includes(filterOpp)) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === "revenue") return b.revenue - a.revenue;
    if (sortBy === "margin") return b.margin - a.margin;
    if (sortBy === "sales") return b.monthlySales - a.monthlySales;
    if (sortBy === "score") return b.score - a.score;
    return 0;
  });

  async function sendAI() {
    if (!aiInput.trim() || aiLoading) return;
    const msg = aiInput.trim(); setAiInput(""); setAiLoading(true);
    const newMsgs = [...aiMessages, { role: "user", content: msg }];
    setAiMessages(newMsgs);

    const ctx = marketData ? `
Marketplace analizado: ${marketplace.name} (${marketplace.label})
Categoría: ${category.label}
Revenue total del nicho: ${marketplace.currency}${(marketData.totalRevenue/1000000).toFixed(2)}M/mes
Precio promedio: ${marketplace.currency}${marketData.avgPrice}
Margen promedio: ${marketData.avgMargin}%
Productos con alta oportunidad: ${marketData.topOpportunity}
Top 3 productos:
${products.slice(0,3).map(p => `- ${p.title}: ${marketplace.currency}${p.price}, ${p.monthlySales} uds/mes, margen ${p.margin}%, competencia ${p.competition}`).join("\n")}
` : "Aún no se ha analizado ningún mercado.";

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `Eres un experto senior en Amazon FBA, ecommerce global, Helium 10, Jungle Scout, KDP, afiliados Amazon, y estrategia de negocio digital. 
Hablas siempre en español, de forma directa, práctica y orientada a la acción.
Das consejos concretos basados en datos reales del mercado. 
Cuando des pasos, úsalos numerados. Sé conciso pero completo.
Contexto actual del análisis: ${ctx}`,
          messages: newMsgs.map(m => ({ role: m.role, content: m.content }))
        })
      });
      const data = await res.json();
      const reply = data.content?.map(c => c.text || "").join("") || "Sin respuesta.";
      setAiMessages([...newMsgs, { role: "assistant", content: reply }]);
    } catch {
      setAiMessages([...newMsgs, { role: "assistant", content: "Error de conexión. Por favor intenta de nuevo." }]);
    }
    setAiLoading(false);
  }

  const calcProfit = +(calc.price - calc.cogs - calc.fba - calc.ppc).toFixed(2);
  const calcMargin = +((calcProfit / calc.price) * 100).toFixed(1);
  const calcMonthlyProfit = +(calcProfit * calc.units).toFixed(0);
  const calcBreakeven = calcProfit > 0 ? Math.ceil(500 / calcProfit) : "∞";
  const calcROI = +((calcProfit / calc.cogs) * 100).toFixed(1);

  const keywords = (KEYWORDS_BY_CAT[category.id] || KEYWORDS_BY_CAT.home).map(k => ({
    kw: k, vol: r(2000, 95000), cpc: rf(0.2, 4.5),
    comp: ["Baja","Media","Alta"][r(0,2)], trend: r(-25, 70), opp: r(35, 98),
    searches30d: r(800, 35000),
  }));

  const S = {
    app: { minHeight: "100vh", background: "#f8fafc", fontFamily: "'DM Sans', sans-serif", color: "#1e293b" },
    nav: { background: "#ffffff", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", padding: "0 24px", gap: 4, position: "sticky", top: 0, zIndex: 100, height: 64, boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)" },
    logo: { fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: 22, color: "#0f172a", marginRight: 32, display: "flex", alignItems: "center", gap: 8, letterSpacing: -0.5 },
    navBtn: (a) => ({ padding: "8px 16px", border: "none", background: a ? "#f59e0b10" : "none", color: a ? "#f59e0b" : "#64748b", fontWeight: a ? 700 : 500, fontSize: 14, cursor: "pointer", borderRadius: 10, transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6 }),
    card: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 24, boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)" },
    input: { background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 10, padding: "10px 14px", color: "#1e293b", fontSize: 14, outline: "none", width: "100%", boxSizing: "border-box", transition: "border-color 0.2s" },
    select: { background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 10, padding: "10px 14px", color: "#1e293b", fontSize: 14, outline: "none", cursor: "pointer", transition: "border-color 0.2s" },
    btn: { background: "linear-gradient(135deg,#f59e0b,#ef4444)", border: "none", borderRadius: 10, padding: "12px 24px", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer", whiteSpace: "nowrap", boxShadow: "0 4px 6px -1px rgba(245, 158, 11, 0.2)" },
    main: { padding: "32px 24px", maxWidth: 1280, margin: "0 auto" },
  };

  // ── HOME ──────────────────────────────────────────────────

  function renderHome() {
    return (
      <div>
        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)", border: "1px solid #e2e8f0", borderRadius: 24, padding: "60px 48px", marginBottom: 32, position: "relative", overflow: "hidden", boxShadow: "0 4px 20px -5px rgba(0,0,0,0.05)" }}>
            <div style={{ position: "absolute", top: -40, right: -40, width: 240, height: 240, borderRadius: "50%", background: "radial-gradient(circle, #f59e0b08 0%, transparent 70%)" }} />
          <div style={{ position: "absolute", bottom: -30, left: -30, width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(circle, #818cf808 0%, transparent 70%)" }} />
          <div style={{ position: "relative", maxWidth: 600 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#f59e0b10", border: "1px solid #f59e0b20", borderRadius: 20, padding: "6px 16px", marginBottom: 20 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#f59e0b", animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: 11, color: "#f59e0b", fontWeight: 700 }}>IA Actualizada · Datos en tiempo real</span>
            </div>
            <h1 style={{ fontSize: 34, fontWeight: 900, margin: "0 0 12px", lineHeight: 1.2, fontFamily: "'Syne', sans-serif" }}>
              Inteligencia Amazon<br /><span style={{ background: "linear-gradient(135deg,#f59e0b,#ef4444)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>para vendedores globales</span>
            </h1>
            <p style={{ color: "#475569", fontSize: 16, lineHeight: 1.7, marginBottom: 32, margin: "0 0 32px" }}>
              Analiza productos, keywords, competidores y oportunidades en todos los marketplaces de Amazon. Potenciado por IA avanzada.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button style={S.btn} onClick={() => setActiveTab("tools")}>🚀 Explorar herramientas</button>
              <button onClick={() => setShowPricing(true)} style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "12px 24px", color: "#64748b", fontWeight: 600, fontSize: 14, cursor: "pointer", transition: "all 0.2s" }}>Ver planes</button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
          {[
            { v: "8", l: "Marketplaces globales", i: "🌍", c: "#818cf8" },
            { v: "25+", l: "Herramientas IA", i: "🤖", c: "#f59e0b" },
            { v: "10K+", l: "Vendedores activos", i: "👥", c: "#10b981" },
            { v: "€2.4M", l: "Revenue generado", i: "💰", c: "#ec4899" },
          ].map((s, i) => (
            <div key={i} style={{ ...S.card, textAlign: "center" }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{s.i}</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: s.c, fontFamily: "'Syne', sans-serif" }}>{s.v}</div>
              <div style={{ fontSize: 11, color: "#64748b" }}>{s.l}</div>
            </div>
          ))}
        </div>

        {/* Plan status */}
        <div style={{ ...S.card, display: "flex", alignItems: "center", gap: 16, marginBottom: 32, background: `linear-gradient(135deg, #ffffff, ${currentPlanData.color}05)`, borderColor: currentPlanData.color + "20" }}>
          <div style={{ width: 44, height: 44, borderRadius: "50%", background: currentPlanData.color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
            {plan === "free" ? "🆓" : plan === "starter" ? "⭐" : plan === "pro" ? "🔥" : "🏢"}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: currentPlanData.color, fontSize: 14 }}>Plan {currentPlanData.name}</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              {planLimits.searches < 9999 ? `${searchCount}/${planLimits.searches} búsquedas hoy · ` : "Búsquedas ilimitadas · "}
              {planLimits.marketplaces < 8 ? `${planLimits.marketplaces} marketplace${planLimits.marketplaces > 1 ? "s" : ""}` : "Todos los marketplaces"}
            </div>
          </div>
          {plan !== "agency" && (
            <button onClick={() => setShowPricing(true)} style={{ ...S.btn, fontSize: 12, padding: "8px 16px" }}>Mejorar</button>
          )}
        </div>

        {/* Quick tools */}
        <div style={{ fontSize: 12, color: "#475569", fontWeight: 700, letterSpacing: 1.5, marginBottom: 12 }}>HERRAMIENTAS RÁPIDAS</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
          {TOOLS.map(tool => {
            const locked = !tool.free && !isStarter;
            return (
              <div key={tool.id} style={{
                ...S.card, cursor: locked ? "default" : "pointer",
                opacity: locked ? 0.6 : 1,
                transition: "all 0.15s", textAlign: "center",
                padding: 16,
              }}
                onMouseEnter={e => !locked && (e.currentTarget.style.borderColor = "#f59e0b40")}
                onMouseLeave={e => e.currentTarget.style.borderColor = "#1e293b"}
                onClick={() => { if (locked) setShowPricing(true); else { setActiveTool(tool.id); setActiveTab("tools"); } }}
              >
                <div style={{ fontSize: 22, marginBottom: 6 }}>{tool.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#1e293b", marginBottom: 3 }}>{tool.label}</div>
                <div style={{ fontSize: 10, color: "#475569" }}>{locked ? "🔒 Pro" : tool.free ? "✓ Gratis" : "⭐ Starter+"}</div>
              </div>
            );
          })}
        </div>
        <style>{`@keyframes pulse { 0%,100%{opacity:1}50%{opacity:0.4} }`}</style>
      </div>
    );
  }

  // ── TOOLS ────────────────────────────────────────────────

  function renderTools() {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 16 }}>
        {/* Sidebar */}
        <div style={{ ...S.card, padding: 12, height: "fit-content" }}>
          <div style={{ fontSize: 10, color: "#475569", fontWeight: 700, letterSpacing: 1.5, padding: "0 8px 10px" }}>HERRAMIENTAS</div>
          {TOOLS.map(tool => {
            const locked = !tool.free && !isStarter;
            const active = activeTool === tool.id;
            return (
              <div key={tool.id} style={{
                display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 8, cursor: "pointer",
                background: active ? "#f59e0b15" : "transparent",
                color: active ? "#f59e0b" : locked ? "#334155" : "#94a3b8",
                transition: "all 0.12s", marginBottom: 2,
              }}
                onClick={() => locked ? setShowPricing(true) : setActiveTool(tool.id)}
              >
                <span style={{ fontSize: 16 }}>{tool.icon}</span>
                <span style={{ fontSize: 12, fontWeight: active ? 700 : 500, flex: 1 }}>{tool.label}</span>
                {locked && <span style={{ fontSize: 10, color: "#334155" }}>🔒</span>}
              </div>
            );
          })}
        </div>

        {/* Tool content */}
        <div>
          {!activeTool && (
            <div style={{ ...S.card, textAlign: "center", padding: "60px 0" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🧰</div>
              <div style={{ color: "#64748b", fontSize: 14 }}>Selecciona una herramienta del panel izquierdo</div>
            </div>
          )}

          {/* PRODUCT RESEARCH */}
          {activeTool === "product-research" && (
            <div>
              {/* Search bar */}
              <div style={{ ...S.card, display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
                <select style={S.select} value={marketplace.id} onChange={e => setMarketplace(MARKETPLACES.find(m => m.id === e.target.value))}>
                  {MARKETPLACES.slice(0, planLimits.marketplaces).map(m => (
                    <option key={m.id} value={m.id}>{m.flag} {m.name}</option>
                  ))}
                  {planLimits.marketplaces < 8 && <option disabled>── Mejorar plan para más ──</option>}
                </select>
                <select style={S.select} value={category.id} onChange={e => setCategory(CATEGORIES.find(c => c.id === e.target.value))}>
                  {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
                </select>
                <input style={{ ...S.input, flex: 1, minWidth: 160 }} placeholder="🔍 Buscar producto..." value={searchQ} onChange={e => setSearchQ(e.target.value)} />
                <button style={S.btn} onClick={runAnalysis}>{loading ? "⏳ Analizando..." : "🔭 Analizar"}</button>
              </div>

              {loading ? <Loader /> : !marketData ? (
                <div style={{ ...S.card, textAlign: "center", padding: "60px 0" }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🔭</div>
                  <div style={{ color: "#64748b", fontSize: 14, marginBottom: 16 }}>Selecciona marketplace y categoría, luego pulsa Analizar</div>
                  <button style={S.btn} onClick={runAnalysis}>Comenzar análisis</button>
                </div>
              ) : (
                <>
                  {/* KPIs */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10, marginBottom: 16 }}>
                    {[
                      { l: "Revenue del nicho", v: `${marketplace.currency}${(marketData.totalRevenue/1000000).toFixed(1)}M`, c: "#f59e0b", i: "💰" },
                      { l: "Precio promedio", v: `${marketplace.currency}${marketData.avgPrice}`, c: "#818cf8", i: "🏷️" },
                      { l: "Margen promedio", v: `${marketData.avgMargin}%`, c: "#10b981", i: "📈" },
                      { l: "Reseñas promedio", v: marketData.avgReviews.toLocaleString(), c: "#ec4899", i: "⭐" },
                      { l: "Alta oportunidad", v: marketData.topOpportunity, c: "#f59e0b", i: "🎯" },
                      { l: "Productos analizados", v: displayProducts.length, c: "#64748b", i: "📦" },
                    ].map((m, i) => (
                      <div key={i} style={{ ...S.card, padding: "14px 16px" }}>
                        <div style={{ fontSize: 16, marginBottom: 4 }}>{m.i}</div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: m.c, fontFamily: "'Syne', sans-serif" }}>{m.v}</div>
                        <div style={{ fontSize: 10, color: "#475569" }}>{m.l}</div>
                      </div>
                    ))}
                  </div>

                  {/* Filters + sort */}
                  <div style={{ display: "flex", gap: 8, marginBottom: 12, alignItems: "center", flexWrap: "wrap" }}>
                    <select style={{ ...S.select, fontSize: 12 }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
                      <option value="revenue">↓ Revenue</option>
                      <option value="margin">↓ Margen</option>
                      <option value="sales">↓ Ventas</option>
                      <option value="score">↓ Score</option>
                    </select>
                    <select style={{ ...S.select, fontSize: 12 }} value={filterOpp} onChange={e => setFilterOpp(e.target.value)}>
                      <option value="all">Todas oportunidades</option>
                      <option value="Explos">🔥 Explosiva</option>
                      <option value="Alta">⭐ Alta</option>
                      <option value="Media">✅ Media</option>
                    </select>
                    <span style={{ fontSize: 12, color: "#475569", marginLeft: "auto" }}>{filtered.length} productos</span>
                  </div>

                  {/* Products list */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {filtered.map(p => (
                      <div key={p.id} style={{
                        ...S.card, display: "flex", alignItems: "center", gap: 14, cursor: "pointer",
                        transition: "border-color 0.15s", padding: "14px 18px"
                      }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = "#f59e0b40"}
                        onMouseLeave={e => e.currentTarget.style.borderColor = "#1e293b"}
                        onClick={() => setSelectedProduct(p)}
                      >
                        <ScoreRing score={p.score} size={44} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: "#1e293b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginBottom: 4 }}>{p.title}</div>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                            <Stars n={p.rating} />
                            <span style={{ fontSize: 10, color: "#475569" }}>({p.reviews.toLocaleString()})</span>
                            <Pill label={p.competition} color={p.competition === "Baja" ? "#10b981" : p.competition === "Media" ? "#f59e0b" : "#ef4444"} />
                            <span style={{ fontSize: 11, color: "#64748b" }}>{p.opportunity}</span>
                          </div>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 72px)", gap: 8, textAlign: "center" }}>
                          {[
                            { l: "Precio", v: `${marketplace.currency}${p.price}`, c: "#0f172a" },
                            { l: "Ventas/mes", v: p.monthlySales.toLocaleString(), c: "#818cf8" },
                            { l: "Revenue", v: `${marketplace.currency}${(p.revenue/1000).toFixed(1)}K`, c: "#f59e0b" },
                            { l: "Margen", v: `${p.margin}%`, c: p.margin > 25 ? "#10b981" : p.margin > 15 ? "#f59e0b" : "#ef4444" },
                          ].map((m, i) => (
                            <div key={i}>
                              <div style={{ fontSize: 14, fontWeight: 800, color: m.c }}>{m.v}</div>
                              <div style={{ fontSize: 10, color: "#475569" }}>{m.l}</div>
                            </div>
                          ))}
                        </div>
                        <SparkLine data={p.monthlyData.map(m => m.sales)} color={p.trend >= 0 ? "#10b981" : "#ef4444"} />
                        <TrendBadge v={p.trend} />
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* KEYWORD HUNTER */}
          {activeTool === "keyword-hunter" && (
            <div style={S.card}>
              <div style={{ fontSize: 12, color: "#475569", fontWeight: 700, letterSpacing: 1.5, marginBottom: 20 }}>🔑 KEYWORD HUNTER — {category.label} · {marketplace.name}</div>
              <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                <select style={S.select} value={category.id} onChange={e => setCategory(CATEGORIES.find(c => c.id === e.target.value))}>
                  {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
                </select>
                <select style={S.select} value={marketplace.id} onChange={e => setMarketplace(MARKETPLACES.find(m => m.id === e.target.value))}>
                  {MARKETPLACES.slice(0, planLimits.marketplaces).map(m => <option key={m.id} value={m.id}>{m.flag} {m.name}</option>)}
                </select>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "2fr 90px 70px 90px 90px 1fr", gap: 10, padding: "8px 0", borderBottom: "1px solid #e2e8f0", marginBottom: 8 }}>
                {["KEYWORD","VOLUMEN","CPC","COMP.","TENDENCIA","OPORTUNIDAD"].map(h => (
                  <div key={h} style={{ fontSize: 10, color: "#475569", fontWeight: 700, letterSpacing: 1 }}>{h}</div>
                ))}
              </div>
              {keywords.sort((a, b) => b.vol - a.vol).map((k, i) => (
                <div key={i} style={{
                  display: "grid", gridTemplateColumns: "2fr 90px 70px 90px 90px 1fr",
                  gap: 10, padding: "12px 0", borderBottom: "1px solid #f1f5f9", alignItems: "center"
                }}>
                  <span style={{ fontWeight: 600, color: "#1e293b", fontSize: 13 }}>🔍 {k.kw}</span>
                  <span style={{ fontWeight: 700, color: "#818cf8", fontSize: 13 }}>{k.vol.toLocaleString()}</span>
                  <span style={{ color: "#f59e0b", fontSize: 13 }}>{marketplace.currency}{k.cpc}</span>
                  <Pill label={k.comp} color={k.comp === "Baja" ? "#10b981" : k.comp === "Media" ? "#f59e0b" : "#ef4444"} />
                  <TrendBadge v={k.trend} />
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ flex: 1, height: 5, background: "#1e293b", borderRadius: 3 }}>
                      <div style={{ width: `${k.opp}%`, height: "100%", background: k.opp > 70 ? "#10b981" : k.opp > 50 ? "#f59e0b" : "#ef4444", borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: 11, color: "#64748b", minWidth: 28 }}>{k.opp}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* FBA CALCULATOR */}
          {activeTool === "fba-calculator" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={S.card}>
                <div style={{ fontSize: 12, color: "#475569", fontWeight: 700, letterSpacing: 1.5, marginBottom: 20 }}>🧮 CALCULADORA FBA</div>
                {[
                  { l: "💲 Precio de venta", k: "price", min: 1, max: 500 },
                  { l: "📦 Costo del producto (COGS)", k: "cogs", min: 0.5, max: 200 },
                  { l: "🚚 Tarifa FBA + logística", k: "fba", min: 1, max: 50 },
                  { l: "📢 PPC / Publicidad por unidad", k: "ppc", min: 0, max: 20 },
                  { l: "📊 Unidades vendidas/mes", k: "units", min: 1, max: 10000 },
                ].map(f => (
                  <div key={f.k} style={{ marginBottom: 14 }}>
                    <label style={{ fontSize: 12, color: "#64748b", display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span>{f.l}</span>
                      <strong style={{ color: "#1e293b" }}>{f.k === "units" ? calc[f.k] : `${marketplace.currency}${calc[f.k]}`}</strong>
                    </label>
                    <input type="range" min={f.min} max={f.max} step={f.k === "units" ? 10 : 0.5}
                      value={calc[f.k]} onChange={e => setCalc(p => ({ ...p, [f.k]: +e.target.value }))}
                      style={{ width: "100%", accentColor: "#f59e0b" }} />
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { l: "Ganancia por unidad", v: `${marketplace.currency}${calcProfit}`, c: calcProfit > 0 ? "#10b981" : "#ef4444", big: true },
                  { l: "Margen de beneficio neto", v: `${calcMargin}%`, c: calcMargin > 25 ? "#10b981" : calcMargin > 15 ? "#f59e0b" : "#ef4444", big: true },
                  { l: "ROI sobre costo producto", v: `${calcROI}%`, c: "#818cf8" },
                  { l: "Profit mensual estimado", v: `${marketplace.currency}${calcMonthlyProfit.toLocaleString()}`, c: calcMonthlyProfit > 0 ? "#10b981" : "#ef4444" },
                  { l: "Revenue mensual bruto", v: `${marketplace.currency}${(calc.price * calc.units).toLocaleString()}`, c: "#f59e0b" },
                  { l: "Punto de equilibrio", v: `${calcBreakeven} uds`, c: "#64748b" },
                ].map((r, i) => (
                  <div key={i} style={{ ...S.card, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px", border: `1px solid ${r.c}20` }}>
                    <span style={{ fontSize: 12, color: "#64748b" }}>{r.l}</span>
                    <span style={{ fontSize: r.big ? 22 : 16, fontWeight: 900, color: r.c, fontFamily: "'Syne', sans-serif" }}>{r.v}</span>
                  </div>
                ))}
                <div style={{
                  ...S.card, textAlign: "center", padding: 18,
                  background: calcProfit > 5 && calcMargin > 20 ? "#f0fdf4" : calcProfit > 0 ? "#fffbeb" : "#fef2f2",
                  border: `1px solid ${calcProfit > 5 && calcMargin > 20 ? "#10b98130" : calcProfit > 0 ? "#f59e0b30" : "#ef444430"}`
                }}>
                  <div style={{ fontSize: 20, marginBottom: 6 }}>{calcProfit > 5 && calcMargin > 20 ? "🟢" : calcProfit > 0 ? "🟡" : "🔴"}</div>
                  <div style={{ fontWeight: 700, color: calcProfit > 5 && calcMargin > 20 ? "#10b981" : calcProfit > 0 ? "#f59e0b" : "#ef4444", fontSize: 13, marginBottom: 4 }}>
                    {calcProfit > 5 && calcMargin > 20 ? "Producto RENTABLE ✓" : calcProfit > 0 ? "Margen ajustado — optimizar" : "No rentable — revisar costos"}
                  </div>
                  <div style={{ fontSize: 11, color: "#475569" }}>
                    {calcProfit > 5 && calcMargin > 20 ? "Buenas métricas para lanzar en Amazon FBA." : "Reduce COGS o aumenta el precio de venta."}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AFFILIATE TRACKER */}
          {activeTool === "affiliate-tracker" && (
            <div style={{ position: "relative" }}>
              {!isPro && <div style={{ ...S.card, position: "absolute", inset: 0, zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, backdropFilter: "blur(4px)", borderRadius: 14 }}>
                <span style={{ fontSize: 40 }}>🔒</span>
                <h3 style={{ color: "#1e293b", margin: 0 }}>Disponible en Plan Pro</h3>
                <p style={{ color: "#64748b", fontSize: 13, textAlign: "center", margin: 0 }}>Gestiona todos tus links de afiliado Amazon, trackea clicks, conversiones y comisiones en todos los marketplaces.</p>
                <button onClick={() => setShowPricing(true)} style={S.btn}>Mejorar a Pro — €79/mes</button>
              </div>}
              <div style={S.card} style={{ opacity: isPro ? 1 : 0.3, pointerEvents: isPro ? "auto" : "none" }}>
                <div style={{ fontSize: 12, color: "#475569", fontWeight: 700, letterSpacing: 1.5, marginBottom: 20 }}>🔗 AFFILIATE TRACKER</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 }}>
                  {[
                    { l: "Total clicks", v: affiliates.reduce((a, b) => a + b.clicks, 0).toLocaleString(), c: "#818cf8" },
                    { l: "Conversiones", v: affiliates.reduce((a, b) => a + b.conversions, 0), c: "#10b981" },
                    { l: "Comisiones mes", v: `€${affiliates.reduce((a, b) => a + b.commission, 0).toFixed(2)}`, c: "#f59e0b" },
                    { l: "CTR promedio", v: `${((affiliates.reduce((a,b)=>a+b.conversions,0)/affiliates.reduce((a,b)=>a+b.clicks,0))*100).toFixed(1)}%`, c: "#ec4899" },
                  ].map((m, i) => (
                    <div key={i} style={{ ...S.card, padding: "14px 16px", border: `1px solid ${m.c}20` }}>
                      <div style={{ fontSize: 10, color: "#475569", marginBottom: 4 }}>{m.l}</div>
                      <div style={{ fontSize: 20, fontWeight: 900, color: m.c, fontFamily: "'Syne', sans-serif" }}>{m.v}</div>
                    </div>
                  ))}
                </div>
                {affiliates.map((a, i) => (
                  <div key={i} style={{ ...S.card, marginBottom: 8, display: "flex", gap: 16, alignItems: "center", padding: "14px 18px" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: "#1e293b", fontSize: 13 }}>{a.product}</div>
                      <div style={{ fontSize: 11, color: "#475569" }}>ASIN: {a.asin} · {a.marketplace}</div>
                    </div>
                    <div style={{ textAlign: "center" }}><div style={{ fontSize: 14, fontWeight: 700, color: "#818cf8" }}>{a.clicks}</div><div style={{ fontSize: 10, color: "#475569" }}>clicks</div></div>
                    <div style={{ textAlign: "center" }}><div style={{ fontSize: 14, fontWeight: 700, color: "#10b981" }}>{a.conversions}</div><div style={{ fontSize: 10, color: "#475569" }}>ventas</div></div>
                    <div style={{ textAlign: "center" }}><div style={{ fontSize: 16, fontWeight: 800, color: "#f59e0b" }}>€{a.commission}</div><div style={{ fontSize: 10, color: "#475569" }}>comisión</div></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* LISTING BUILDER */}
          {activeTool === "listing-builder" && <ListingBuilder isPro={isPro} setShowPricing={setShowPricing} marketplace={marketplace} S={S} />}

          {/* KDP SPY */}
          {activeTool === "kdp-spy" && <KdpSpy S={S} marketplace={marketplace} />}

          {/* OTHER LOCKED TOOLS */}
          {["competitor-spy","trend-tracker","price-alerts","profit-dashboard"].includes(activeTool) && (
            <div style={{ ...S.card, textAlign: "center", padding: "60px 24px" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔒</div>
              <h3 style={{ color: "#1e293b", marginBottom: 8 }}>{TOOLS.find(t => t.id === activeTool)?.label}</h3>
              <p style={{ color: "#64748b", fontSize: 13, maxWidth: 400, margin: "0 auto 20px" }}>{TOOLS.find(t => t.id === activeTool)?.desc}</p>
              <button onClick={() => setShowPricing(true)} style={S.btn}>Desbloquear con Pro — €79/mes</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── AI ADVISOR ───────────────────────────────────────────

  function renderAI() {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 16, height: "calc(100vh - 160px)" }}>
        <div style={{ ...S.card, display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 12, color: "#475569", fontWeight: 700, letterSpacing: 1.5, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
            🤖 IA ADVISOR
            <span style={{ fontSize: 10, background: "#10b98120", color: "#10b981", padding: "2px 8px", borderRadius: 20, fontWeight: 700 }}>GPT-4 Nivel</span>
          </div>
          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
            {aiMessages.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                maxWidth: "82%",
                background: m.role === "user" ? "linear-gradient(135deg,#f59e0b20,#ef444420)" : "#f8fafc",
                border: `1px solid ${m.role === "user" ? "#f59e0b30" : "#1e293b"}`,
                borderRadius: m.role === "user" ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
                padding: "12px 16px", fontSize: 13, lineHeight: 1.65, color: "#1e293b",
                whiteSpace: "pre-wrap"
              }}>{m.content}</div>
            ))}
            {aiLoading && (
              <div style={{ alignSelf: "flex-start", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "4px 16px 16px 16px", padding: "12px 16px" }}>
                <span style={{ color: "#f59e0b" }}>⏳ Analizando...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input style={{ ...S.input, flex: 1 }} placeholder="Pregunta sobre Amazon FBA, nichos, estrategias..." value={aiInput}
              onChange={e => setAiInput(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendAI()} />
            <button style={S.btn} onClick={sendAI} disabled={aiLoading}>Enviar</button>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, overflowY: "auto" }}>
          <div style={{ fontSize: 11, color: "#475569", fontWeight: 700, letterSpacing: 1 }}>💡 PREGUNTAS SUGERIDAS</div>
          {[
            `¿Cuál es el mejor nicho en ${marketplace.name} para empezar con €1000?`,
            `¿Cómo lanzar un producto en ${category.label} con baja competencia?`,
            "¿Cuál es la diferencia entre FBA y FBM y cuándo usar cada uno?",
            "¿Cómo funciona Amazon Afiliados y cuánto se puede ganar?",
            "Dame una estrategia de PPC para el primer mes de lanzamiento",
            "¿Qué es el BSR y cómo afecta a mis ventas?",
            "¿Cómo encontrar proveedores baratos en Alibaba para Amazon?",
            "¿Vale la pena el KDP para generar ingresos pasivos?",
            "¿Cuánto tiempo tarda en ser rentable un producto en Amazon?",
          ].map((q, i) => (
            <button key={i} style={{
              ...S.card, textAlign: "left", cursor: "pointer", fontSize: 12, color: "#64748b", padding: "10px 14px",
              transition: "all 0.12s", border: "1px solid #e2e8f0"
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#f59e0b30"; e.currentTarget.style.color = "#0f172a"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#1e293b"; e.currentTarget.style.color = "#94a3b8"; }}
              onClick={() => setAiInput(q)}
            >{q}</button>
          ))}
        </div>
      </div>
    );
  }

  // ── DASHBOARD ────────────────────────────────────────────

  function renderDashboard() {
    return (
      <div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 20 }}>
          {/* Affiliate summary */}
          <div style={{ ...S.card, gridColumn: "span 2", position: "relative" }}>
            {!isPro && <LockedOverlay plan="Pro" onUpgrade={() => setShowPricing(true)} />}
            <div style={{ fontSize: 12, color: "#475569", fontWeight: 700, letterSpacing: 1.5, marginBottom: 16 }}>💰 RESUMEN DE INGRESOS</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
              {[
                { l: "Este mes", v: "€581.50", c: "#10b981" },
                { l: "Mes anterior", v: "€423.20", c: "#64748b" },
                { l: "Clicks totales", v: "1,389", c: "#818cf8" },
                { l: "Conversión", v: "5.3%", c: "#f59e0b" },
              ].map((m, i) => (
                <div key={i} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 20, fontWeight: 900, color: m.c, fontFamily: "'Syne', sans-serif" }}>{m.v}</div>
                  <div style={{ fontSize: 11, color: "#475569" }}>{m.l}</div>
                </div>
              ))}
            </div>
          </div>
          {/* Plan */}
          <div style={{ ...S.card, background: `linear-gradient(135deg, #ffffff, ${currentPlanData.color}12)`, border: `1px solid ${currentPlanData.color}25` }}>
            <div style={{ fontSize: 12, color: "#475569", fontWeight: 700, letterSpacing: 1.5, marginBottom: 12 }}>📋 TU PLAN</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: currentPlanData.color, fontFamily: "'Syne', sans-serif", marginBottom: 4 }}>{currentPlanData.name}</div>
            <div style={{ fontSize: 12, color: "#64748b", marginBottom: 16 }}>
              {searchCount}/{planLimits.searches < 9999 ? planLimits.searches : "∞"} búsquedas
            </div>
            {plan !== "agency" && <button onClick={() => setShowPricing(true)} style={{ ...S.btn, width: "100%", fontSize: 12, padding: "9px 0" }}>Mejorar plan</button>}
          </div>
        </div>

        {/* Marketplaces */}
        <div style={{ fontSize: 12, color: "#475569", fontWeight: 700, letterSpacing: 1.5, marginBottom: 12 }}>🌍 MARKETPLACES DISPONIBLES</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 }}>
          {MARKETPLACES.map((m, i) => {
            const locked = i >= planLimits.marketplaces;
            return (
              <div key={m.id} style={{
                ...S.card, display: "flex", alignItems: "center", gap: 10, padding: "12px 14px",
                opacity: locked ? 0.5 : 1, cursor: locked ? "default" : "pointer",
                border: marketplace.id === m.id ? "2px solid #f59e0b" : "1px solid #e2e8f0",
              }} onClick={() => !locked && setMarketplace(m)}>
                <span style={{ fontSize: 20 }}>{m.flag}</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#1e293b" }}>{m.name}</div>
                  <div style={{ fontSize: 10, color: "#475569" }}>{locked ? "🔒 Mejorar plan" : m.currency}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent analyses */}
        {marketData && (
          <>
            <div style={{ fontSize: 12, color: "#475569", fontWeight: 700, letterSpacing: 1.5, marginBottom: 12 }}>📊 ÚLTIMO ANÁLISIS — {category.label} · {marketplace.name}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {products.slice(0,3).map((p, i) => (
                <div key={i} style={{ ...S.card, cursor: "pointer" }} onClick={() => setSelectedProduct(p)}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <ScoreRing score={p.score} size={36} />
                    <TrendBadge v={p.trend} />
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#1e293b", marginBottom: 6, lineHeight: 1.3 }}>{p.title}</div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#f59e0b" }}>{marketplace.currency}{(p.revenue/1000).toFixed(1)}K</span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: p.margin > 20 ? "#10b981" : "#f59e0b" }}>{p.margin}%</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  // ── RENDER ────────────────────────────────────────────────

  return (
    <div style={S.app}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Syne:wght@700;800;900&display=swap" rel="stylesheet" />

      {/* NAV */}
      <nav style={S.nav}>
        <div style={S.logo}>
          <span>🔬</span>
          <span>Spy<span style={{ background: "linear-gradient(135deg,#f59e0b,#ef4444)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Amazon</span></span>
          <span style={{ fontSize: 9, background: "linear-gradient(135deg,#f59e0b,#ef4444)", padding: "2px 5px", borderRadius: 5, color: "#fff", fontWeight: 800 }}>PRO</span>
        </div>

        {[
          { id: "home", icon: "🏠", label: "Inicio" },
          { id: "dashboard", icon: "📊", label: "Dashboard" },
          { id: "tools", icon: "🧰", label: "Herramientas" },
          { id: "ai", icon: "🤖", label: "IA Advisor" },
        ].map(t => (
          <button key={t.id} style={S.navBtn(activeTab === t.id)} onClick={() => setActiveTab(t.id)}>
            {t.icon} {t.label}
          </button>
        ))}

        <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
          <select style={{ ...S.select, fontSize: 12, padding: "5px 10px" }} value={marketplace.id} onChange={e => setMarketplace(MARKETPLACES.find(m => m.id === e.target.value))}>
            {MARKETPLACES.slice(0, planLimits.marketplaces).map(m => <option key={m.id} value={m.id}>{m.flag} {m.id === "com" ? "USA" : m.label}</option>)}
          </select>
          <div style={{ fontSize: 11, background: currentPlanData.color + "20", color: currentPlanData.color, padding: "4px 10px", borderRadius: 20, fontWeight: 700 }}>
            {currentPlanData.name}
          </div>
          <button onClick={() => setShowPricing(true)} style={{ ...S.btn, fontSize: 12, padding: "7px 14px" }}>Mejorar</button>
        </div>
      </nav>

      <main style={S.main}>
        {activeTab === "home" && renderHome()}
        {activeTab === "dashboard" && renderDashboard()}
        {activeTab === "tools" && renderTools()}
        {activeTab === "ai" && renderAI()}
      </main>

      {selectedProduct && <ProductModal p={selectedProduct} cur={marketplace.currency} onClose={() => setSelectedProduct(null)} onUpgrade={() => setShowPricing(true)} isPro={isPro} />}
      {showPricing && <PricingModal onClose={() => setShowPricing(false)} currentPlan={plan} onSelect={p => { setPlan(p); }} />}
    </div>
  );
}

// ─── LISTING BUILDER COMPONENT ────────────────────────────────

function ListingBuilder({ isPro, setShowPricing, marketplace, S }) {
  const [kw, setKw] = useState("");
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(false);

  async function generateListing() {
    if (!kw.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `Eres un experto en Amazon SEO y copywriting para listings. Genera listings optimizados para el algoritmo A9 de Amazon.
Responde SOLO en JSON sin backticks ni texto extra, con este formato exacto:
{"title":"...","bullet1":"...","bullet2":"...","bullet3":"...","bullet4":"...","bullet5":"...","description":"...","keywords":"..."}
Título máximo 200 caracteres, bullets empiezan con beneficio en mayúsculas, descripción 200-250 palabras, keywords separadas por comas.
Genera el listing en español para ${marketplace.name}.`,
          messages: [{ role: "user", content: `Genera un listing completo para Amazon para el producto: ${kw}` }]
        })
      });
      const data = await res.json();
      const text = data.content?.[0]?.text || "{}";
      setListing(JSON.parse(text.replace(/```json|```/g, "").trim()));
    } catch { setListing(null); }
    setLoading(false);
  }

  return (
    <div style={{ position: "relative" }}>
      {!isPro && (
        <div style={{ position: "absolute", inset: 0, zIndex: 10, background: "rgba(6,10,20,0.92)", borderRadius: 14, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, backdropFilter: "blur(4px)" }}>
          <span style={{ fontSize: 40 }}>✍️</span>
          <h3 style={{ color: "#1e293b", margin: 0 }}>Listing Builder IA</h3>
          <p style={{ color: "#64748b", fontSize: 13, textAlign: "center", maxWidth: 360, margin: 0 }}>Genera títulos, bullets y descripciones optimizados para Amazon SEO con IA en segundos.</p>
          <button onClick={() => setShowPricing(true)} style={{ background: "linear-gradient(135deg,#f59e0b,#ef4444)", border: "none", borderRadius: 9, padding: "10px 22px", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Desbloquear con Pro</button>
        </div>
      )}
      <div style={{ ...S.card, opacity: isPro ? 1 : 0.2, pointerEvents: isPro ? "auto" : "none" }}>
        <div style={{ fontSize: 12, color: "#475569", fontWeight: 700, letterSpacing: 1.5, marginBottom: 16 }}>✍️ LISTING BUILDER CON IA</div>
        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          <input style={{ ...S.input, flex: 1 }} placeholder="Describe tu producto (ej: bandas de resistencia para fitness en casa)" value={kw} onChange={e => setKw(e.target.value)} onKeyDown={e => e.key === "Enter" && generateListing()} />
          <button style={{ background: "linear-gradient(135deg,#f59e0b,#ef4444)", border: "none", borderRadius: 9, padding: "10px 20px", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }} onClick={generateListing} disabled={loading}>
            {loading ? "⏳ Generando..." : "✨ Generar listing"}
          </button>
        </div>
        {listing && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { l: "📌 TÍTULO", v: listing.title, c: "#f59e0b" },
              { l: "✅ BULLET 1", v: listing.bullet1, c: "#10b981" },
              { l: "✅ BULLET 2", v: listing.bullet2, c: "#10b981" },
              { l: "✅ BULLET 3", v: listing.bullet3, c: "#10b981" },
              { l: "✅ BULLET 4", v: listing.bullet4, c: "#10b981" },
              { l: "✅ BULLET 5", v: listing.bullet5, c: "#10b981" },
              { l: "📝 DESCRIPCIÓN", v: listing.description, c: "#818cf8" },
              { l: "🔑 KEYWORDS BACKEND", v: listing.keywords, c: "#64748b" },
            ].map((f, i) => (
              <div key={i} style={{ background: "#f8fafc", borderRadius: 10, padding: 14, border: `1px solid ${f.c}15` }}>
                <div style={{ fontSize: 10, color: f.c, fontWeight: 700, letterSpacing: 1, marginBottom: 6 }}>{f.l}</div>
                <div style={{ fontSize: 13, color: "#1e293b", lineHeight: 1.6 }}>{f.v}</div>
              </div>
            ))}
          </div>
        )}
        {!listing && !loading && (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#475569" }}>Describe tu producto para generar el listing optimizado con IA</div>
        )}
      </div>
    </div>
  );
}

// ─── KDP SPY COMPONENT ────────────────────────────────────────

function KdpSpy({ S, marketplace }) {
  const niches = [
    { name: "Planners y agendas", bsr: 1240, revenue: 4800, price: 8.99, pages: 120, competition: "Media", trend: 35 },
    { name: "Libros de colorear adultos", bsr: 890, revenue: 7200, price: 9.99, pages: 80, competition: "Alta", trend: 12 },
    { name: "Cuadernos de actividades niños", bsr: 2100, revenue: 3600, price: 7.99, pages: 64, competition: "Media", trend: 28 },
    { name: "Diarios de gratitud", bsr: 3400, revenue: 2900, price: 11.99, pages: 150, competition: "Baja", trend: 45 },
    { name: "Libros de Sudoku", bsr: 1800, revenue: 3200, price: 6.99, pages: 200, competition: "Alta", trend: -5 },
    { name: "Guías de viaje", bsr: 4200, revenue: 2100, price: 14.99, pages: 100, competition: "Baja", trend: 22 },
    { name: "Recetarios temáticos", bsr: 2800, revenue: 3800, price: 12.99, pages: 90, competition: "Media", trend: 18 },
  ];
  return (
    <div style={S.card}>
      <div style={{ fontSize: 12, color: "#475569", fontWeight: 700, letterSpacing: 1.5, marginBottom: 8 }}>📚 KDP SPY — Kindle Direct Publishing</div>
      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 20 }}>Analiza nichos de libros y cuadernos para generar ingresos pasivos sin stock en {marketplace.name}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 20 }}>
        {[
          { l: "Ingresos promedio top nicho", v: `${marketplace.currency}4.800/mes`, c: "#f59e0b" },
          { l: "Inversión necesaria", v: "€0 — sin stock", c: "#10b981" },
          { l: "Tiempo de publicación", v: "24-72 horas", c: "#818cf8" },
        ].map((m, i) => (
          <div key={i} style={{ ...S.card, padding: "12px 14px", border: `1px solid ${m.c}20` }}>
            <div style={{ fontSize: 10, color: "#475569", marginBottom: 3 }}>{m.l}</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: m.c, fontFamily: "'Syne', sans-serif" }}>{m.v}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 80px 90px 70px 80px 80px", gap: 10, padding: "6px 0", borderBottom: "1px solid #e2e8f0", marginBottom: 8 }}>
        {["NICHO","BSR","REVENUE/MES","PRECIO","COMP.","TENDENCIA"].map(h => (
          <div key={h} style={{ fontSize: 10, color: "#475569", fontWeight: 700, letterSpacing: 1 }}>{h}</div>
        ))}
      </div>
      {niches.map((n, i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 80px 90px 70px 80px 80px", gap: 10, padding: "12px 0", borderBottom: "1px solid #f1f5f9", alignItems: "center" }}>
          <span style={{ fontWeight: 600, color: "#1e293b", fontSize: 13 }}>📖 {n.name}</span>
          <span style={{ color: "#818cf8", fontWeight: 700 }}>#{n.bsr.toLocaleString()}</span>
          <span style={{ color: "#f59e0b", fontWeight: 700 }}>{marketplace.currency}{n.revenue.toLocaleString()}</span>
          <span style={{ color: "#1e293b" }}>{marketplace.currency}{n.price}</span>
          <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: n.competition === "Baja" ? "#10b98120" : n.competition === "Media" ? "#f59e0b20" : "#ef444420", color: n.competition === "Baja" ? "#10b981" : n.competition === "Media" ? "#f59e0b" : "#ef4444" }}>{n.competition}</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: n.trend >= 0 ? "#10b981" : "#ef4444" }}>{n.trend >= 0 ? "▲" : "▼"}{Math.abs(n.trend)}%</span>
        </div>
      ))}
    </div>
  );
}