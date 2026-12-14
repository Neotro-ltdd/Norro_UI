import React, { useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Building2,
  HardHat,
  Clock,
} from 'lucide-react';
import { NorroLogo, LogoConcept } from './NorroLogo';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const [logoConcept, setLogoConcept] = useState<LogoConcept>('A');
  const [previewMode, setPreviewMode] = useState<'qs' | 'contractor'>('qs');

  return (
    <div className="min-h-screen bg-[#F4F6F4] text-[#12261E] font-sans">
      {/* Navbar */}
      <header className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <NorroLogo concept={logoConcept} />
          <div className="hidden sm:flex items-center gap-1 bg-white border border-[#DCE3DE] rounded-full px-2 py-1 text-[11px]">
            <span className="text-[#5C6E63] px-1">Logo:</span>
            {(['A', 'B', 'C'] as LogoConcept[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setLogoConcept(c)}
                className={`px-2 py-0.5 rounded-full font-semibold transition-colors ${
                  logoConcept === c
                    ? 'bg-[#16382B] text-white'
                    : 'text-[#4A5A50] hover:bg-[#E9EFEA]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A5A50]">
          <a href="#how-it-works" className="hover:text-[#12261E] transition-colors">
            How It Works
          </a>
          <a href="#who-its-for" className="hover:text-[#12261E] transition-colors">
            Who It&apos;s For
          </a>
          <a href="#capabilities" className="hover:text-[#12261E] transition-colors">
            Capabilities
          </a>
        </nav>

        <button
          type="button"
          onClick={onGetStarted}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#16382B] hover:bg-[#12261E] text-white text-sm font-semibold transition-colors"
        >
          Sign In <ArrowRight className="w-4 h-4" />
        </button>
      </header>

      {/* Hero Section */}
      <main id="how-it-works" className="max-w-7xl mx-auto px-6 pt-6 pb-20 space-y-16">
        <div className="bg-white rounded-3xl border border-[#DCE3DE] p-8 md:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E9EFEA] text-[#16382B] text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" /> QS &amp; Contractor Commercial Platform
            </span>

            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#12261E] leading-tight">
              Auditable Takeoff &amp; Estimating, Built for Precision.
            </h1>

            <p className="text-base md:text-lg text-[#4A5A50] leading-relaxed max-w-2xl">
              Unite deterministic <code className="text-xs bg-[#E9EFEA] px-1.5 py-0.5 rounded">.dxf</code> CAD
              extraction, NRM2 dim-paper entry, BS 8666 rebar schedules, unit rate buildup, and
              formula-driven BOQ exports—serving both Cost Consultants and Contractors.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#16382B] hover:bg-[#12261E] text-white text-sm font-semibold transition-colors shadow-sm"
              >
                Launch Norro QS <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#capabilities"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#DCE3DE] hover:bg-[#E9EFEA] text-[#12261E] text-sm font-semibold transition-colors"
              >
                Explore Capabilities
              </a>
            </div>
          </div>

          {/* Interactive Preview Card */}
          <div className="lg:col-span-5 bg-[#12261E] text-white rounded-2xl p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                {previewMode === 'qs' ? 'QS Audit Proof' : 'Contractor Rate Buildup'}
              </span>
              <div className="flex bg-white/10 rounded-full p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setPreviewMode('qs')}
                  className={`px-2.5 py-1 rounded-full font-medium transition-colors ${
                    previewMode === 'qs' ? 'bg-[#10B981] text-[#12261E]' : 'text-white/70'
                  }`}
                >
                  QS Audit View
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('contractor')}
                  className={`px-2.5 py-1 rounded-full font-medium transition-colors ${
                    previewMode === 'contractor' ? 'bg-[#10B981] text-[#12261E]' : 'text-white/70'
                  }`}
                >
                  Contractor View
                </button>
              </div>
            </div>

            {previewMode === 'qs' ? (
              <div className="space-y-3 text-sm">
                <div className="bg-white/10 rounded-xl p-3 space-y-1">
                  <div className="text-xs text-white/70">225mm Sandcrete Blockwork (Ground Floor)</div>
                  <div className="flex justify-between font-mono text-xs pt-1">
                    <span>Gross Area:</span>
                    <span>368.40 m²</span>
                  </div>
                  <div className="flex justify-between font-mono text-xs text-amber-300">
                    <span>Less Openings (D1, W2):</span>
                    <span>- 25.60 m²</span>
                  </div>
                  <div className="flex justify-between font-mono text-sm font-bold text-[#10B981] pt-1 border-t border-white/10">
                    <span>Net Quantity:</span>
                    <span>342.80 m²</span>
                  </div>
                </div>
                <div className="text-[11px] font-mono text-white/70">
                  CAD Handle #4A9F • Synced to BoqLine AI-001 • Excel =SUMIFS()
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="bg-white/10 rounded-xl p-3 space-y-1">
                  <div className="text-xs text-white/70">Unit Rate Buildup (₦ / m²)</div>
                  <div className="flex justify-between font-mono text-xs pt-1">
                    <span>Blocks + Mortar (5% waste):</span>
                    <span>₦1,820.00</span>
                  </div>
                  <div className="flex justify-between font-mono text-xs">
                    <span>Mason &amp; Labour Gang:</span>
                    <span>₦480.00</span>
                  </div>
                  <div className="flex justify-between font-mono text-xs">
                    <span>Overhead &amp; Profit (15%):</span>
                    <span>₦345.00</span>
                  </div>
                  <div className="flex justify-between font-mono text-sm font-bold text-[#10B981] pt-1 border-t border-white/10">
                    <span>Tender Unit Rate:</span>
                    <span>₦2,645.00 / m²</span>
                  </div>
                </div>
                <div className="text-[11px] font-mono text-white/70">
                  342.80 m² × ₦2,645.00 = ₦906,706.00
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 2-Column Role Split */}
        <section id="who-its-for" className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl md:text-3xl font-bold text-[#12261E]">
              Built for Both Sides of the Project
            </h2>
            <p className="text-sm text-[#4A5A50]">
              One shared source of truth from drawing measurement to tender pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-[#DCE3DE] p-7 space-y-4">
              <div className="w-11 h-11 rounded-xl bg-[#E9EFEA] text-[#16382B] flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-[#12261E]">Quantity Surveyors &amp; Consultants</h3>
              <ul className="space-y-2 text-sm text-[#4A5A50]">
                <li>• NRM2-aligned dim-paper with over-deduction warnings</li>
                <li>• Verifiable `.dxf` CAD calculation logs &amp; coordinate traceability</li>
                <li>• BS 8666 Bar Bending Schedules &amp; clean client-ready BOQs</li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-[#DCE3DE] p-7 space-y-4">
              <div className="w-11 h-11 rounded-xl bg-[#E9EFEA] text-[#16382B] flex items-center justify-center">
                <HardHat className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-[#12261E]">Contractors &amp; Estimators</h3>
              <ul className="space-y-2 text-sm text-[#4A5A50]">
                <li>• Material, labour &amp; plant unit rate buildup</li>
                <li>• 1D rebar nesting &amp; offcut optimization</li>
                <li>• Live market price tracking &amp; rapid tender pricing</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Capabilities & Roadmap */}
        <section id="capabilities" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#DCE3DE] p-7 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#16382B]">
              <CheckCircle2 className="w-4 h-4 text-[#10B981]" /> Live Core Capabilities
            </div>
            <ul className="space-y-2.5 text-sm text-[#4A5A50]">
              <li>• Deterministic `.dxf` Polygon Extraction (LM, m², m³, Nr)</li>
              <li>• QS Dim-Paper Takeoff &amp; Deductions</li>
              <li>• BS 8666 Bar Bending Schedule &amp; 1D Rebar Nesting</li>
              <li>• Unit Rate Buildup &amp; Market Price Libraries</li>
              <li>• 3-Tab Formula-Driven Excel (`.xlsx`) BOQ Export</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-[#DCE3DE] p-7 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#4A5A50]">
              <Clock className="w-4 h-4 text-amber-500" /> Commercial Roadmap (Coming Soon)
            </div>
            <ul className="space-y-2.5 text-sm text-[#4A5A50]">
              <li className="flex items-center justify-between">
                <span>• Interactive PDF Scale Canvas</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#E9EFEA] text-[#16382B] font-medium">
                  Beta
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span>• Vendor RFQ &amp; Margin Sensitivity Hub</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-medium">
                  Coming Soon
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span>• Interim Valuations &amp; Variations Register</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-medium">
                  Coming Soon
                </span>
              </li>
            </ul>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#DCE3DE] bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <NorroLogo concept={logoConcept} />
          <div className="flex items-center gap-6 text-xs text-[#5C6E63]">
            <a href="#how-it-works" className="hover:text-[#12261E]">How It Works</a>
            <a href="#who-its-for" className="hover:text-[#12261E]">Who It&apos;s For</a>
            <a href="#capabilities" className="hover:text-[#12261E]">Capabilities</a>
            <button type="button" onClick={onGetStarted} className="font-semibold text-[#16382B] hover:underline">
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
