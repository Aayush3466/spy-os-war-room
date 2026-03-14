"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, Target, Zap, AlertTriangle, Download, Crosshair,
  Activity, Globe, GitCompare, Trophy, Lightbulb, TrendingUp, ChevronDown,
} from "lucide-react";
// ── Types ─────────────────────────────────────────────────────────────────────
interface Vulnerability {
  weakness: string;
  exploit: string;
}

interface KillStep {
  step: string;
  action: string;
  impact: "HIGH" | "MEDIUM" | "LOW";
}

interface Analysis {
  strategic_positioning: {
    core_value_prop: string;
    target_audience: string;
    market_angle: string;
  };
  key_features: string[];
  vulnerabilities: Vulnerability[];
  kill_switch_strategy: KillStep[];
  threat_level: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  one_line_verdict: string;
}
// ── Compare Types ─────────────────────────────────────────────────────────────
interface SiteProfile {
  name: string; tagline: string;
  strengths: string[]; weaknesses: string[];
  target_audience: string; pricing_model: string;
}
interface HeadToHead { category: string; winner: "A" | "B" | "TIE"; reason: string; }
interface MarketGap { gap: string; why_neither_solves_it: string; opportunity_size: "HUGE" | "LARGE" | "MEDIUM"; }
interface NewProductBlueprint {
  name_idea: string; one_liner: string; core_differentiator: string;
  must_have_features: string[]; go_to_market: string; unfair_advantage: string;
}
interface Comparison {
  site_a: SiteProfile; site_b: SiteProfile;
  head_to_head: HeadToHead[];
  market_gaps: MarketGap[];
  new_product_blueprint: NewProductBlueprint;
  overall_winner: "A" | "B" | "TIE";
  verdict: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────
const LOADING_STEPS = [
  "📡 Infiltrating target domain...",
  "🔍 Extracting intelligence vectors...",
  "🧠 Running Groq neural analysis...",
  "⚡ Mapping vulnerabilities...",
  "🎯 Calculating kill-switch strategy...",
];

const threatColors: Record<string, string> = {
  CRITICAL: "text-red-400 border-red-500/50 bg-red-500/10",
  HIGH: "text-orange-400 border-orange-500/50 bg-orange-500/10",
  MEDIUM: "text-yellow-400 border-yellow-500/50 bg-yellow-500/10",
  LOW: "text-green-400 border-green-500/50 bg-green-500/10",
};

const threatTextColor: Record<string, string> = {
  CRITICAL: "text-red-400",
  HIGH: "text-orange-400",
  MEDIUM: "text-yellow-400",
  LOW: "text-green-400",
};

const impactColors: Record<string, string> = {
  HIGH: "bg-red-500/20 text-red-300 border border-red-500/30",
  MEDIUM: "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30",
  LOW: "bg-blue-500/20 text-blue-300 border border-blue-500/30",
};

const threatIcon: Record<string, string> = {
  CRITICAL: "☠",
  HIGH: "⚡",
  MEDIUM: "⚠",
  LOW: "✓",
};
const COMPARE_STEPS = [
  "📡 Scraping Site A...",
  "📡 Scraping Site B...",
  "🧠 Running side-by-side analysis...",
  "🔍 Finding market gaps...",
  "💡 Designing your winning product...",
];

const gapColors: Record<string, string> = {
  HUGE: "bg-red-500/20 text-red-300 border border-red-500/30",
  LARGE: "bg-orange-500/20 text-orange-300 border border-orange-500/30",
  MEDIUM: "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30",
};

// ── Main Component ─────────────────────────────────────────────────────────────
export default function SpyOS() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState("");
  const [scannedUrl, setScannedUrl] = useState("");
  const reportRef = useRef<HTMLDivElement>(null);
  const [urlA, setUrlA] = useState("");
const [urlB, setUrlB] = useState("");
const [comparing, setComparing] = useState(false);
const [compareStep, setCompareStep] = useState(0);
const [comparison, setComparison] = useState<Comparison | null>(null);
const [compareError, setCompareError] = useState("");
const compareRef = useRef<HTMLDivElement>(null);

  // ── Scan Handler ──────────────────────────────────────────────────────────────
  async function handleScan() {
    if (!url.trim()) return;
    setLoading(true);
    setError("");
    setAnalysis(null);
    setLoadingStep(0);
    setScannedUrl(url);

    const interval = setInterval(() => {
      setLoadingStep((prev) => Math.min(prev + 1, LOADING_STEPS.length - 1));
    }, 1800);

    try {
      const res = await fetch("/api/spy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scan failed");
      setAnalysis(data.analysis);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error occurred");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  }
  async function handleCompare() {
  if (!urlA.trim() || !urlB.trim()) return;
  setComparing(true); setCompareError(""); setComparison(null); setCompareStep(0);
  const iv = setInterval(() => setCompareStep(p => Math.min(p + 1, COMPARE_STEPS.length - 1)), 2000);
  try {
    const res = await fetch("/api/compare", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ urlA: urlA.trim(), urlB: urlB.trim() }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Comparison failed");
    setComparison(data.comparison);
  } catch (e: unknown) {
    setCompareError(e instanceof Error ? e.message : "Unknown error");
  } finally { clearInterval(iv); setComparing(false); }
}

  // ── PDF Export ────────────────────────────────────────────────────────────────
  async function handleDownload(ref: React.RefObject<HTMLDivElement | null>, filename: string) {
  if (!ref.current) return;
  try {
    const { default: html2canvas } = await import("html2canvas");
    const { jsPDF } = await import("jspdf");
    const canvas = await html2canvas(ref.current, { backgroundColor: "#0a0a0f", scale: 2, useCORS: true });
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const w = pdf.internal.pageSize.getWidth();
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, w, (canvas.height * w) / canvas.width);
    pdf.save(filename);
  } catch { alert("PDF export failed. Try again."); }
}

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen bg-[#0a0a0f] text-gray-100 font-mono overflow-x-hidden">
      {/* Animated grid background */}
      <div
        className="fixed inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,255,170,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,170,0.04) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Radial glow */}
      <div className="fixed inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(0,255,170,0.08), transparent)"
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-16">
        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Crosshair className="text-[#00ffaa]" size={36} />
            <h1 className="text-5xl font-black tracking-widest text-white">
              SPY<span className="text-[#00ffaa]">OS</span>
            </h1>
            <Crosshair className="text-[#00ffaa]" size={36} />
          </div>

          <p className="text-gray-500 text-xs tracking-widest uppercase mb-4">
            Autonomous Market Intelligence War Room
          </p>

          <div className="flex justify-center flex-wrap gap-2 text-xs">
            <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
              ✓ Efficient
            </span>
            <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
              ✓ AI
            </span>
            <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
              ✓ Smart
            </span>
            <span className="px-3 py-1 rounded-full bg-[#00ffaa]/10 text-[#00ffaa] border border-[#00ffaa]/20">
              ✓ Zero Cost
            </span>
          </div>
        </motion.div>

        {/* ── Input Console ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-2xl p-6 mb-8 shadow-2xl"
        >
          <p className="text-xs text-gray-600 uppercase tracking-widest mb-3">
            Target Acquisition
          </p>
          <div className="flex gap-3 flex-col sm:flex-row">
            <div className="flex-1 relative">
              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-[#00ffaa]/50" size={16} />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !loading && handleScan()}
                placeholder="https://competitor.com"
                className="w-full bg-black/40 border border-[#00ffaa]/20 rounded-xl py-4 pl-10 pr-4 text-[#00ffaa] placeholder-gray-700 focus:outline-none focus:border-[#00ffaa]/60 focus:ring-1 focus:ring-[#00ffaa]/20 transition-all text-sm"
              />
            </div>
            <button
              onClick={handleScan}
              disabled={loading || !url.trim()}
              className="relative px-8 py-4 rounded-xl font-bold text-black bg-[#00ffaa] hover:bg-[#00ffaa]/80 disabled:opacity-40 disabled:cursor-not-allowed transition-all overflow-hidden text-sm tracking-wider"
            >
              {!loading && (
                <span className="absolute inset-0 rounded-xl border-2 border-[#00ffaa] animate-ping opacity-20" />
              )}
              <span className="relative flex items-center gap-2">
                {loading ? (
                  <Activity size={16} className="animate-pulse" />
                ) : (
                  <Target size={16} />
                )}
                {loading ? "Scanning..." : "Initiate Scan"}
              </span>
            </button>
          </div>
        </motion.div>

        {/* ── Loading State ── */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-20"
            >
              <div className="inline-flex flex-col items-center gap-8">
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 rounded-full border-2 border-[#00ffaa]/10 border-t-[#00ffaa] animate-spin" />
                  <div className="absolute inset-3 rounded-full border border-[#00ffaa]/20 border-b-[#00ffaa]/60 animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
                  <Crosshair className="absolute inset-0 m-auto text-[#00ffaa]/40" size={20} />
                </div>
                <div className="space-y-3">
                  {LOADING_STEPS.map((step, i) => (
                    <motion.p
                      key={step}
                      animate={{
                        opacity: i <= loadingStep ? 1 : 0.15,
                        color: i === loadingStep ? "rgb(0,255,170)" : "rgb(107,114,128)",
                      }}
                      transition={{ duration: 0.3 }}
                      className="text-sm tracking-wide"
                    >
                      <span className="mr-2">
                        {i < loadingStep ? "✓" : i === loadingStep ? "▶" : "○"}
                      </span>
                      {step}
                    </motion.p>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Error State ── */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-8 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-start gap-3"
            >
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-sm">Scan Failed</p>
                <p className="text-red-400/80 text-xs mt-1">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Results Bento Grid ── */}
        <AnimatePresence>
          {analysis && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              ref={reportRef}
            >
              {/* Scanned URL label */}
              <div className="mb-4 flex items-center gap-2 text-xs text-gray-600">
                <Globe size={12} />
                <span>Target: {scannedUrl}</span>
                <span className="ml-auto text-[#00ffaa]/50">
                  {new Date().toLocaleString()}
                </span>
              </div>

              {/* ── Verdict Banner ── */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="mb-4 p-5 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-gray-600 uppercase tracking-widest mb-1">
                    Intelligence Verdict
                  </p>
                  <p className="text-white font-semibold">
                    {analysis.one_line_verdict}
                  </p>
                </div>
                <div
                  className={`px-5 py-2 rounded-xl border font-black tracking-widest text-sm shrink-0 ${threatColors[analysis.threat_level]}`}
                >
                  {analysis.threat_level}
                </div>
              </motion.div>

              {/* ── Bento Grid ── */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">

                {/* Strategic Positioning — spans 2 cols */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="lg:col-span-2 p-6 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-[#00ffaa]/20"
                >
                  <div className="flex items-center gap-2 mb-5">
                    <Shield size={16} className="text-[#00ffaa]" />
                    <h3 className="text-[#00ffaa] font-bold uppercase tracking-widest text-xs">
                      Strategic Positioning
                    </h3>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-gray-600 mb-1 uppercase tracking-wider">
                        Core Value Proposition
                      </p>
                      <p className="text-gray-200 text-sm leading-relaxed">
                        {analysis.strategic_positioning.core_value_prop}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/5">
                      <div>
                        <p className="text-xs text-gray-600 mb-1 uppercase tracking-wider">
                          Target Audience
                        </p>
                        <p className="text-gray-300 text-sm">
                          {analysis.strategic_positioning.target_audience}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1 uppercase tracking-wider">
                          Market Angle
                        </p>
                        <p className="text-gray-300 text-sm">
                          {analysis.strategic_positioning.market_angle}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Threat Meter */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="p-6 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10 flex flex-col justify-center items-center text-center"
                >
                  <p className="text-xs text-gray-600 uppercase tracking-widest mb-5">
                    Threat Level
                  </p>
                  <div
                    className={`w-28 h-28 rounded-full border-4 flex items-center justify-center text-3xl font-black ${threatColors[analysis.threat_level]}`}
                    style={{ boxShadow: "0 0 30px currentColor" }}
                  >
                    {threatIcon[analysis.threat_level]}
                  </div>
                  <p className={`mt-4 font-black tracking-widest text-sm ${threatTextColor[analysis.threat_level]}`}>
                    {analysis.threat_level}
                  </p>
                </motion.div>

                {/* Key Features */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="p-6 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-blue-500/20"
                >
                  <div className="flex items-center gap-2 mb-5">
                    <Zap size={16} className="text-blue-400" />
                    <h3 className="text-blue-400 font-bold uppercase tracking-widest text-xs">
                      Key Features
                    </h3>
                  </div>
                  <ul className="space-y-2.5">
                    {analysis.key_features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm">
                        <span className="text-blue-500 mt-0.5 shrink-0">◆</span>
                        <span className="text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>

                {/* Vulnerabilities — spans 2 cols */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="lg:col-span-2 p-6 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-red-500/20"
                >
                  <div className="flex items-center gap-2 mb-5">
                    <AlertTriangle size={16} className="text-red-400" />
                    <h3 className="text-red-400 font-bold uppercase tracking-widest text-xs">
                      Detected Vulnerabilities
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {analysis.vulnerabilities.map((v, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-xl bg-red-500/5 border border-red-500/10"
                      >
                        <p className="text-red-300 text-sm font-semibold mb-1.5">
                          ⚠ {v.weakness}
                        </p>
                        <p className="text-gray-500 text-xs leading-relaxed">
                          <span className="text-gray-400">Exploit vector:</span> {v.exploit}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Kill-Switch Strategy — full width */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                  className="lg:col-span-3 p-6 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-[#00ffaa]/20"
                >
                  <div className="flex items-center gap-2 mb-6">
                    <Target size={16} className="text-[#00ffaa]" />
                    <h3 className="text-[#00ffaa] font-bold uppercase tracking-widest text-xs">
                      Kill-Switch Strategy
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {analysis.kill_switch_strategy.map((k, i) => (
                      <div
                        key={i}
                        className="p-5 rounded-xl bg-black/30 border border-white/10 hover:border-[#00ffaa]/20 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-3xl font-black text-[#00ffaa]/20">
                            0{i + 1}
                          </span>
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${impactColors[k.impact]}`}>
                            {k.impact}
                          </span>
                        </div>
                        <p className="text-white font-semibold text-sm mb-2">
                          {k.step}
                        </p>
                        <p className="text-gray-500 text-xs leading-relaxed">
                          {k.action}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* ── Download Button ── */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex justify-center pb-8"
              >
                <button
                  onClick={() => handleDownload(reportRef, `SpyOS-Intel-${new Date().toISOString().slice(0,10)}.pdf`)}
                  className="flex items-center gap-3 px-8 py-4 rounded-xl border border-[#00ffaa]/30 text-[#00ffaa] hover:bg-[#00ffaa]/10 hover:border-[#00ffaa]/60 transition-all font-bold tracking-widest text-sm"
                >
                  <Download size={16} />
                  Download Intel Report (PDF)
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* DIVIDER */}
<div className="flex items-center gap-4 my-10">
  <div className="flex-1 h-px bg-white/5"/>
  <ChevronDown size={20} className="text-gray-700"/>
  <div className="flex-1 h-px bg-white/5"/>
</div>

{/* COMPARE SECTION */}
<div className="flex items-center gap-3 mb-4">
  <GitCompare size={18} className="text-purple-400"/>
  <h2 className="text-sm font-bold uppercase tracking-widest text-purple-400">Competitor Comparison</h2>
  <div className="flex-1 h-px bg-purple-400/10"/>
</div>

<div className="backdrop-blur-xl bg-white/[0.03] border border-purple-500/20 rounded-2xl p-6 mb-6">
  <p className="text-xs text-gray-600 uppercase tracking-widest mb-4">Enter Two Competitors to Compare</p>
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
    <div className="relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2">
        <span className="text-xs font-black text-black bg-purple-400 px-1.5 py-0.5 rounded">A</span>
      </div>
      <input type="url" value={urlA} onChange={e=>setUrlA(e.target.value)}
        onKeyDown={e=>e.key==="Enter"&&!comparing&&handleCompare()}
        placeholder="https://site-a.com"
        className="w-full bg-black/40 border border-purple-500/20 rounded-xl py-4 pl-12 pr-4 text-purple-300 placeholder-gray-700 focus:outline-none focus:border-purple-500/60 transition-all text-sm"/>
    </div>
    <div className="relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2">
        <span className="text-xs font-black text-black bg-pink-400 px-1.5 py-0.5 rounded">B</span>
      </div>
      <input type="url" value={urlB} onChange={e=>setUrlB(e.target.value)}
        onKeyDown={e=>e.key==="Enter"&&!comparing&&handleCompare()}
        placeholder="https://site-b.com"
        className="w-full bg-black/40 border border-pink-500/20 rounded-xl py-4 pl-12 pr-4 text-pink-300 placeholder-gray-700 focus:outline-none focus:border-pink-500/60 transition-all text-sm"/>
    </div>
  </div>
  <button onClick={handleCompare} disabled={comparing||!urlA.trim()||!urlB.trim()}
    className="w-full relative py-4 rounded-xl font-bold text-black bg-gradient-to-r from-purple-400 to-pink-400 hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-sm tracking-wider overflow-hidden">
    {!comparing&&<span className="absolute inset-0 rounded-xl border-2 border-purple-400 animate-ping opacity-10"/>}
    <span className="relative flex items-center justify-center gap-2">
      {comparing?<Activity size={16} className="animate-pulse"/>:<GitCompare size={16}/>}
      {comparing?"Comparing...":"Compare & Find Gaps"}
    </span>
  </button>
</div>

<AnimatePresence>
  {comparing&&(
    <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="text-center py-16">
      <div className="inline-flex flex-col items-center gap-8">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-2 border-purple-400/20 border-t-purple-400 animate-spin"/>
          <div className="absolute inset-3 rounded-full border border-pink-400/20 border-b-pink-400/60 animate-spin" style={{animationDirection:"reverse",animationDuration:"1.5s"}}/>
          <GitCompare className="absolute inset-0 m-auto text-purple-400/40" size={20}/>
        </div>
        <div className="space-y-3">
          {COMPARE_STEPS.map((step,i)=>(
            <motion.p key={step} animate={{opacity:i<=compareStep?1:0.15,color:i===compareStep?"rgb(192,132,252)":"rgb(107,114,128)"}} className="text-sm tracking-wide">
              <span className="mr-2">{i<compareStep?"✓":i===compareStep?"▶":"○"}</span>{step}
            </motion.p>
          ))}
        </div>
      </div>
    </motion.div>
  )}
</AnimatePresence>

<AnimatePresence>
  {compareError&&(
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-start gap-3">
      <AlertTriangle size={18} className="mt-0.5 shrink-0"/>
      <div><p className="font-semibold text-sm">Comparison Failed</p><p className="text-red-400/80 text-xs mt-1">{compareError}</p></div>
    </motion.div>
  )}
</AnimatePresence>

<AnimatePresence>
  {comparison&&(
    <motion.div initial={{opacity:0}} animate={{opacity:1}} ref={compareRef}>

      {/* Verdict */}
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="mb-4 p-5 rounded-2xl bg-white/[0.03] border border-purple-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-gray-600 uppercase tracking-widest mb-1">Comparison Verdict</p>
          <p className="text-white font-semibold">{comparison.verdict}</p>
        </div>
        <div className={`px-5 py-2 rounded-xl border font-black tracking-widest text-sm shrink-0 ${
          comparison.overall_winner==="A"?"text-purple-400 border-purple-500/50 bg-purple-500/10":
          comparison.overall_winner==="B"?"text-pink-400 border-pink-500/50 bg-pink-500/10":
          "text-yellow-400 border-yellow-500/50 bg-yellow-500/10"
        }`}>
          {comparison.overall_winner==="TIE"?"🤝 TIE":`Winner: ${comparison.overall_winner}`}
        </div>
      </motion.div>

      {/* A vs B Profiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {(["site_a","site_b"] as const).map((key,idx)=>{
          const site = comparison[key];
          const isA = key==="site_a";
          return (
            <motion.div key={key} initial={{opacity:0,x:isA?-20:20}} animate={{opacity:1,x:0}} transition={{delay:0.1+idx*0.05}}
              className={`p-6 rounded-2xl bg-white/[0.03] border ${isA?"border-purple-500/25":"border-pink-500/25"}`}>
              <div className="flex items-center gap-2 mb-4">
                <span className={`text-xs font-black text-black px-2 py-1 rounded ${isA?"bg-purple-400":"bg-pink-400"}`}>{isA?"A":"B"}</span>
                <div>
                  <p className="text-white font-bold text-sm">{site.name}</p>
                  <p className="text-gray-500 text-xs">{site.tagline}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-600 mb-2 uppercase tracking-wider">Strengths</p>
                  {site.strengths.map((s,i)=><p key={i} className="text-green-400 text-xs mb-1">✓ {s}</p>)}
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-2 uppercase tracking-wider">Weaknesses</p>
                  {site.weaknesses.map((w,i)=><p key={i} className="text-red-400 text-xs mb-1">✗ {w}</p>)}
                </div>
                <div className="pt-2 border-t border-white/5 grid grid-cols-2 gap-2">
                  <div><p className="text-xs text-gray-600 mb-1">Audience</p><p className="text-gray-300 text-xs">{site.target_audience}</p></div>
                  <div><p className="text-xs text-gray-600 mb-1">Pricing</p><p className="text-gray-300 text-xs">{site.pricing_model}</p></div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Head-to-Head */}
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}} className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 mb-4">
        <div className="flex items-center gap-2 mb-5"><Trophy size={16} className="text-yellow-400"/><h3 className="text-yellow-400 font-bold uppercase tracking-widest text-xs">Head-to-Head Breakdown</h3></div>
        <div className="space-y-3">
          {comparison.head_to_head.map((h,i)=>(
            <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-black/20">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                h.winner==="A"?"bg-purple-500/20 text-purple-400 border border-purple-500/30":
                h.winner==="B"?"bg-pink-500/20 text-pink-400 border border-pink-500/30":
                "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
              }`}>{h.winner}</div>
              <div className="flex-1">
                <p className="text-white text-sm font-semibold">{h.category}</p>
                <p className="text-gray-500 text-xs">{h.reason}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Market Gaps */}
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.3}} className="p-6 rounded-2xl bg-white/[0.03] border border-orange-500/20 mb-4">
        <div className="flex items-center gap-2 mb-5"><TrendingUp size={16} className="text-orange-400"/><h3 className="text-orange-400 font-bold uppercase tracking-widest text-xs">Untapped Market Gaps</h3></div>
        <div className="space-y-3">
          {comparison.market_gaps.map((g,i)=>(
            <div key={i} className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10">
              <div className="flex items-start justify-between gap-3 mb-2">
                <p className="text-orange-300 text-sm font-semibold">💡 {g.gap}</p>
                <span className={`px-2 py-0.5 rounded text-xs font-bold shrink-0 ${gapColors[g.opportunity_size]}`}>{g.opportunity_size}</span>
              </div>
              <p className="text-gray-500 text-xs leading-relaxed">{g.why_neither_solves_it}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* New Product Blueprint */}
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.4}}
        className="p-6 rounded-2xl bg-gradient-to-br from-[#00ffaa]/5 to-purple-500/5 border border-[#00ffaa]/30 mb-6">
        <div className="flex items-center gap-2 mb-6"><Lightbulb size={16} className="text-[#00ffaa]"/><h3 className="text-[#00ffaa] font-bold uppercase tracking-widest text-xs">Your Winning Product Blueprint</h3></div>
        <div className="mb-5 p-4 rounded-xl bg-black/30 border border-[#00ffaa]/20 text-center">
          <p className="text-2xl font-black text-[#00ffaa] mb-1">{comparison.new_product_blueprint.name_idea}</p>
          <p className="text-gray-300 text-sm">{comparison.new_product_blueprint.one_liner}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div className="p-4 rounded-xl bg-black/20 border border-white/5">
            <p className="text-xs text-gray-600 uppercase tracking-wider mb-2">Core Differentiator</p>
            <p className="text-gray-200 text-sm">{comparison.new_product_blueprint.core_differentiator}</p>
          </div>
          <div className="p-4 rounded-xl bg-black/20 border border-white/5">
            <p className="text-xs text-gray-600 uppercase tracking-wider mb-2">Unfair Advantage</p>
            <p className="text-gray-200 text-sm">{comparison.new_product_blueprint.unfair_advantage}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-black/20 border border-white/5">
            <p className="text-xs text-gray-600 uppercase tracking-wider mb-3">Must-Have Features</p>
            {comparison.new_product_blueprint.must_have_features.map((f,i)=>(
              <p key={i} className="text-[#00ffaa] text-xs mb-1.5">◆ {f}</p>
            ))}
          </div>
          <div className="p-4 rounded-xl bg-black/20 border border-white/5">
            <p className="text-xs text-gray-600 uppercase tracking-wider mb-2">Go-To-Market Strategy</p>
            <p className="text-gray-200 text-sm leading-relaxed">{comparison.new_product_blueprint.go_to_market}</p>
          </div>
        </div>
      </motion.div>

      <div className="flex justify-center pb-8">
        <button onClick={()=>handleDownload(compareRef,`SpyOS-Compare-${new Date().toISOString().slice(0,10)}.pdf`)}
          className="flex items-center gap-3 px-8 py-4 rounded-xl border border-purple-400/30 text-purple-400 hover:bg-purple-400/10 transition-all font-bold tracking-widest text-sm">
          <Download size={16}/>Download Comparison Report (PDF)
        </button>
      </div>
    </motion.div>
  )}
</AnimatePresence>
      </div>
    </main>
  );
}
