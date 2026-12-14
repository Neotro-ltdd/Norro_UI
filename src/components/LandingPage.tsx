import React from 'react';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Building2,
  Calculator,
  Clock,
  FileSpreadsheet,
} from 'lucide-react';
import { NorroLogo } from './NorroLogo';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen bg-[#F4F6F4] text-[#12261E] font-sans">
      {/* Navbar */}
      <header className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <NorroLogo />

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
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" /> Quantity Surveying &amp; Commercial Cost Platform
            </span>

            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#12261E] leading-tight">
              Auditable Takeoff &amp; Estimating, Built for Precision.
            </h1>

            <p className="text-base md:text-lg text-[#4A5A50] leading-relaxed max-w-2xl">
              Built for Quantity Surveyors and commercial cost teams—uniting NRM2 dim-paper
              takeoff, deterministic <code className="text-xs bg-[#E9EFEA] px-1.5 py-0.5 rounded">.dxf</code> CAD
              polygon extraction, BS 8666 Bar Bending Schedules, unit rate analysis, and
              3-tab formula-driven BOQ Excel exports.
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

          {/* Visual QS Preview Card */}
          <div className="lg:col-span-5 bg-[#12261E] text-white rounded-2xl p-6 space-y-4 shadow-lg border border-[#1E3F31]">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A7F3D0]">
                QS Takeoff &amp; Audit Proof
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#16382B] border border-[#10B981]/40 text-[11px] font-medium text-[#A7F3D0]">
                NRM2 Verified
              </span>
            </div>

            {/* Top Visual Zone: Mini SVG Floor-Plan / Takeoff Diagram */}
            <div className="bg-[#0D1F18] rounded-xl p-3 border border-white/10">
              <svg viewBox="0 0 320 110" className="w-full h-24" fill="none" aria-label="CAD Takeoff Zone Diagram">
                {/* Grid lines */}
                <line x1="20" y1="15" x2="20" y2="95" stroke="#1E3F31" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="300" y1="15" x2="300" y2="95" stroke="#1E3F31" strokeWidth="1" strokeDasharray="3 3" />
                {/* Measured wall run */}
                <rect x="28" y="34" width="264" height="16" rx="2" fill="#10B981" fillOpacity="0.25" stroke="#10B981" strokeWidth="1.5" />
                {/* Opening deduction marker */}
                <rect x="135" y="32" width="46" height="20" rx="2" fill="#12261E" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="3 2" />
                <text x="158" y="45" textAnchor="middle" fill="#FBBF24" fontSize="9" fontWeight="bold">
                  D1 / W2
                </text>
                {/* Callout tag */}
                <rect x="188" y="64" width="104" height="22" rx="6" fill="#16382B" stroke="#A7F3D0" strokeWidth="1" />
                <text x="240" y="78" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">
                  342.80 m² Net
                </text>
                <text x="28" y="24" fill="#CBD5E1" fontSize="9">
                  225mm Sandcrete Blockwork • Ground Floor
                </text>
              </svg>
            </div>

            {/* Middle Breakdown */}
            <div className="bg-white/5 rounded-xl p-3.5 space-y-2 text-xs border border-white/10">
              <div className="flex justify-between items-center text-white">
                <span>Gross Area</span>
                <span className="font-semibold">368.40 m²</span>
              </div>
              <div className="flex justify-between items-center text-[#FBBF24]">
                <span>Openings Deducted (D1, W2)</span>
                <span className="font-semibold">- 25.60 m²</span>
              </div>
              <div className="flex justify-between items-center text-[#A7F3D0] pt-2 border-t border-white/15 text-sm font-bold">
                <span>Net Takeoff</span>
                <span>342.80 m²</span>
              </div>
            </div>

            {/* Bottom BOQ & Export Strip */}
            <div className="flex items-center justify-between text-[11px] text-[#CBD5E1] pt-1">
              <span>BoqLine AI-001 • Rate Analyzed</span>
              <span className="inline-flex items-center gap-1 text-[#A7F3D0] font-medium">
                <FileSpreadsheet className="w-3.5 h-3.5" /> 3-Tab .xlsx Ready
              </span>
            </div>
          </div>
        </div>

        {/* 2-Column Role Split */}
        <section id="who-its-for" className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl md:text-3xl font-bold text-[#12261E]">
              Built for Quantity Surveying Teams
            </h2>
            <p className="text-sm text-[#4A5A50]">
              One auditable source of truth from drawing measurement to tender pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-[#DCE3DE] p-7 space-y-4">
              <div className="w-11 h-11 rounded-xl bg-[#E9EFEA] text-[#16382B] flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-[#12261E]">Cost Consultants &amp; QS Practices</h3>
              <ul className="space-y-2 text-sm text-[#4A5A50]">
                <li>• NRM2-aligned dim-paper with over-deduction warnings</li>
                <li>• Verifiable `.dxf` CAD calculation logs &amp; coordinate traceability</li>
                <li>• BS 8666 Bar Bending Schedules &amp; clean client-ready BOQs</li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-[#DCE3DE] p-7 space-y-4">
              <div className="w-11 h-11 rounded-xl bg-[#E9EFEA] text-[#16382B] flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-[#12261E]">Commercial &amp; Estimating Teams</h3>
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
          <NorroLogo />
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
