import React from 'react';
import { ArrowRight, Bot, Ruler, Briefcase, FileCheck2, ShieldCheck } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen bg-[#F4F6F4] text-[#18221C] font-sans">
      {/* Top Navigation */}
      <header className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#3B4D42] text-white flex items-center justify-center font-bold text-lg">
            N
          </div>
          <span className="text-xl font-bold tracking-tight text-[#18221C]">Norro QS</span>
        </div>

        <button
          type="button"
          onClick={onGetStarted}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3B4D42] hover:bg-[#2A3B31] text-white text-sm font-medium transition-colors"
        >
          Sign In <ArrowRight className="w-4 h-4" />
        </button>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-12 pb-20">
        <div className="bg-white rounded-3xl border border-[#DCE3DE] p-8 md:p-14 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E9EFEA] text-[#2A3B31] text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" /> QS Takeoff & Commercial Platform
            </span>

            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#18221C] leading-tight">
              Auditable Quantity Surveying, Built for Precision.
            </h1>

            <p className="text-base md:text-lg text-[#4A5A50] leading-relaxed max-w-2xl">
              Norro QS turns CAD (.dxf) and PDF drawings into auditable Bills of Quantities (BOQ),
              automated unit rate analyses, vendor quote comparisons, and interim valuations—with
              zero guesswork.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#3B4D42] hover:bg-[#2A3B31] text-white text-sm font-semibold transition-colors shadow-sm"
              >
                Explore Norro QS <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Preview Card */}
          <div className="lg:col-span-5 bg-[#2A3B31] text-white rounded-2xl p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <span className="text-sm font-semibold">Norro QS BOQ Takeoff</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-xs text-[#D1E2D7]">
                Live Calc
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/10 rounded-xl p-3">
                <div className="text-xs text-[#C2D4C9]">Wall Area</div>
                <div className="text-xl font-bold mt-0.5">342.8 m²</div>
              </div>
              <div className="bg-white/10 rounded-xl p-3">
                <div className="text-xs text-[#C2D4C9]">Concrete Volume</div>
                <div className="text-xl font-bold mt-0.5">48.5 m³</div>
              </div>
            </div>
            <div className="bg-black/25 rounded-xl p-3 font-mono text-xs text-[#D1E2D7]">
              [TAKEOFF 04-A] 225mm Blockwall: 342.8 m² @ ₦2,450/m²
            </div>
          </div>
        </div>

        {/* 4 Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
          {[
            {
              icon: Bot,
              title: 'Neoppe AI (.dxf)',
              desc: 'Deterministic CAD polygon extraction in LM, m², m³, and Nr with calculation proofs.',
            },
            {
              icon: Ruler,
              title: 'PDF Scale Canvas',
              desc: '2-point scale calibration and click-to-measure linear, area, and count tools.',
            },
            {
              icon: Briefcase,
              title: 'RFQ & Margin Hub',
              desc: 'Side-by-side vendor quote anomalies, preliminaries, FX, and margin sensitivity.',
            },
            {
              icon: FileCheck2,
              title: 'Valuations & VOs',
              desc: 'Interim payment certificates with retention tracking and variation order registers.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-[#DCE3DE] p-5 space-y-2.5"
            >
              <div className="w-10 h-10 rounded-xl bg-[#E9EFEA] text-[#3B4D42] flex items-center justify-center">
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#18221C]">{item.title}</h3>
              <p className="text-sm text-[#4A5A50] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};
