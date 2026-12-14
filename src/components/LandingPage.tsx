import React, { useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Layers,
  Calculator,
  Scissors,
} from 'lucide-react';
import { NorroLogo } from './NorroLogo';

interface LandingPageProps {
  onGetStarted: () => void;
}

type ZoneId = 'zone1' | 'zone2' | 'zone3';
type ProofTab = 'dxf' | 'dim' | 'bbs';

const ZONES: Record<
  ZoneId,
  {
    code: string;
    name: string;
    method: string;
    gross: string;
    deduction: string;
    net: string;
    boqItem: string;
    status: string;
    color: string;
  }
> = {
  zone1: {
    code: 'ZONE 01',
    name: 'Floor Slab & Screed (Ground Floor)',
    method: '.dxf Polygon Extraction (A-AREA)',
    gross: '214.50 m²',
    deduction: '- 8.20 m² (Stairwell Void)',
    net: '206.30 m²',
    boqItem: 'BOQ AI-004 • 50mm Sand-Cement Screed',
    status: 'Verified (Handle #2B14 • 3-Tab .xlsx)',
    color: '#10B981',
  },
  zone2: {
    code: 'ZONE 02',
    name: '225mm Blockwork & Openings',
    method: '.dxf Polygon + Opening Deduction',
    gross: '368.40 m²',
    deduction: '- 25.60 m² (D1, W2)',
    net: '342.80 m²',
    boqItem: 'BOQ AI-001 • 225mm Sandcrete Blockwork',
    status: 'Verified (Handle #4A9F • Rate Analyzed)',
    color: '#F59E0B',
  },
  zone3: {
    code: 'ZONE 03',
    name: 'RC Columns & Rebar BBS',
    method: 'BS 8666 BBS + 1D Nesting',
    gross: '18.40 m³ / 2,410 kg',
    deduction: '0.00 m³ (No Voids)',
    net: '18.40 m³ / 2.41 t',
    boqItem: 'BOQ STR-012 • Grade 25 Concrete + Y16',
    status: 'Verified (96.4% Bar Yield • 3.6% Offcut)',
    color: '#60A5FA',
  },
};

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const [activeZone, setActiveZone] = useState<ZoneId>('zone2');
  const [proofTab, setProofTab] = useState<ProofTab>('dxf');

  const zone = ZONES[activeZone];

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-[#12261E] font-sans">
      {/* Navbar */}
      <header className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <NorroLogo />

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A5A50]">
          <a href="#interactive-plan" className="hover:text-[#12261E] transition-colors">
            Interactive Plan
          </a>
          <a href="#qs-engine" className="hover:text-[#12261E] transition-colors">
            QS Engine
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

      <main className="max-w-7xl mx-auto px-6 pt-4 pb-20 space-y-16">
        {/* Hero + Interactive Zone-to-BOQ Plan Stage */}
        <section
          id="interactive-plan"
          className="bg-white rounded-3xl border border-[#DCE3DE] p-6 md:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          {/* Left Copy */}
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E9EFEA] text-[#16382B] text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" /> Quantity Surveying Platform
            </span>

            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#12261E] leading-tight">
              Auditable Takeoff &amp; Estimating. Built for Quantity Surveyors.
            </h1>

            <p className="text-base text-[#4A5A50] leading-relaxed">
              Transform CAD (<code className="text-xs bg-[#E9EFEA] px-1.5 py-0.5 rounded">.dxf</code>)
              and floor plans into NRM2 dim-paper, BS 8666 Bar Bending Schedules, unit rate
              buildups, and formula-driven Excel BOQs—with 100% auditable calculation traces.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#16382B] hover:bg-[#12261E] text-white text-sm font-semibold transition-colors shadow-sm"
              >
                Launch Norro QS <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#qs-engine"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#DCE3DE] hover:bg-[#E9EFEA] text-[#12261E] text-sm font-semibold transition-colors"
              >
                See Live Zone Demo
              </a>
            </div>
          </div>

          {/* Right: Interactive Zone-to-BOQ Plan Stage */}
          <div className="lg:col-span-7 bg-[#12261E] text-white rounded-2xl p-5 md:p-6 space-y-4 border border-[#1E3F31] shadow-xl">
            {/* Zone Selector Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A7F3D0]">
                Interactive Floor Plan • Click a Zone
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(['zone1', 'zone2', 'zone3'] as ZoneId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveZone(id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                      activeZone === id
                        ? 'bg-[#10B981] text-[#12261E]'
                        : 'bg-white/10 text-[#CBD5E1] hover:bg-white/20 hover:text-white'
                    }`}
                  >
                    {ZONES[id].code}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              {/* Stylized Floor Plan SVG */}
              <div className="md:col-span-7 bg-[#0D1F18] rounded-xl p-3 border border-white/10 flex items-center justify-center">
                <svg viewBox="0 0 320 210" className="w-full h-48" fill="none" aria-label="Interactive QS Floor Plan">
                  {/* Blueprint grid ticks */}
                  <line x1="25" y1="15" x2="25" y2="195" stroke="#1E3F31" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="160" y1="15" x2="160" y2="195" stroke="#1E3F31" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="295" y1="15" x2="295" y2="195" stroke="#1E3F31" strokeWidth="1" strokeDasharray="3 3" />
                  <text x="25" y="12" textAnchor="middle" fill="#A7F3D0" fontSize="8">A</text>
                  <text x="160" y="12" textAnchor="middle" fill="#A7F3D0" fontSize="8">B</text>
                  <text x="295" y="12" textAnchor="middle" fill="#A7F3D0" fontSize="8">C</text>

                  {/* Zone 1: Floor Slab & Screed */}
                  <rect
                    x="32"
                    y="28"
                    width="120"
                    height="155"
                    rx="4"
                    onClick={() => setActiveZone('zone1')}
                    className="cursor-pointer transition-all"
                    fill="#10B981"
                    fillOpacity={activeZone === 'zone1' ? 0.38 : 0.14}
                    stroke="#10B981"
                    strokeWidth={activeZone === 'zone1' ? 2.5 : 1.2}
                  />
                  <text x="92" y="108" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold" className="pointer-events-none">
                    Zone 1: Slab
                  </text>

                  {/* Zone 2: Partition & External Walls */}
                  <rect
                    x="164"
                    y="28"
                    width="124"
                    height="92"
                    rx="4"
                    onClick={() => setActiveZone('zone2')}
                    className="cursor-pointer transition-all"
                    fill="#F59E0B"
                    fillOpacity={activeZone === 'zone2' ? 0.35 : 0.14}
                    stroke="#F59E0B"
                    strokeWidth={activeZone === 'zone2' ? 2.5 : 1.2}
                  />
                  <text x="226" y="77" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold" className="pointer-events-none">
                    Zone 2: Walls
                  </text>

                  {/* Zone 3: Columns & Rebar BBS */}
                  <rect
                    x="164"
                    y="128"
                    width="124"
                    height="55"
                    rx="4"
                    onClick={() => setActiveZone('zone3')}
                    className="cursor-pointer transition-all"
                    fill="#60A5FA"
                    fillOpacity={activeZone === 'zone3' ? 0.35 : 0.14}
                    stroke="#60A5FA"
                    strokeWidth={activeZone === 'zone3' ? 2.5 : 1.2}
                  />
                  <text x="226" y="159" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold" className="pointer-events-none">
                    Zone 3: Columns
                  </text>
                </svg>
              </div>

              {/* Attached QS Audit Inspector */}
              <div className="md:col-span-5 bg-white/5 rounded-xl p-4 border border-white/10 flex flex-col justify-between space-y-3 text-xs">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: zone.color }}>
                    {zone.code}
                  </div>
                  <div className="font-semibold text-white text-sm leading-snug">{zone.name}</div>
                  <div className="text-[11px] text-[#CBD5E1]">{zone.method}</div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-white/10">
                  <div className="flex justify-between text-white">
                    <span>Gross:</span>
                    <span className="font-semibold">{zone.gross}</span>
                  </div>
                  <div className="flex justify-between text-[#FDE68A]">
                    <span>Deductions:</span>
                    <span className="font-semibold">{zone.deduction}</span>
                  </div>
                  <div className="flex justify-between text-[#A7F3D0] font-bold text-sm pt-1 border-t border-white/10">
                    <span>Net:</span>
                    <span>{zone.net}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 space-y-1 text-[11px]">
                  <div className="text-white font-medium">{zone.boqItem}</div>
                  <div className="text-[#A7F3D0] flex items-center gap-1">
                    <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" /> {zone.status}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive QS Proof Switcher */}
        <section id="qs-engine" className="bg-white rounded-3xl border border-[#DCE3DE] p-7 md:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#12261E]">How Numbers Stay Auditable</h2>
              <p className="text-sm text-[#4A5A50]">
                Inspect the deterministic calculation engines powering every BOQ figure.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setProofTab('dxf')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                  proofTab === 'dxf' ? 'bg-[#16382B] text-white' : 'bg-[#E9EFEA] text-[#12261E]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" /> .dxf Polygon Extraction
              </button>
              <button
                type="button"
                onClick={() => setProofTab('dim')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                  proofTab === 'dim' ? 'bg-[#16382B] text-white' : 'bg-[#E9EFEA] text-[#12261E]'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" /> NRM2 Dim-Paper
              </button>
              <button
                type="button"
                onClick={() => setProofTab('bbs')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                  proofTab === 'bbs' ? 'bg-[#16382B] text-white' : 'bg-[#E9EFEA] text-[#12261E]'
                }`}
              >
                <Scissors className="w-3.5 h-3.5" /> BS 8666 BBS &amp; Rates
              </button>
            </div>
          </div>

          <div className="bg-[#F6F7F5] rounded-2xl border border-[#DCE3DE] p-6 text-sm text-[#12261E]">
            {proofTab === 'dxf' && (
              <div className="space-y-2">
                <div className="font-bold text-[#16382B]">Deterministic CAD Geometry (Zero LLM Guesswork)</div>
                <p className="text-[#4A5A50]">
                  Reads closed polylines and nested blocks directly via <code className="text-xs bg-white px-1.5 py-0.5 rounded">ACadSharp</code>,
                  computes exact polygon areas, divides by verified wall thickness, and stores every CAD Handle and <code className="text-xs bg-white px-1.5 py-0.5 rounded">(X, Y)</code> coordinate.
                </p>
              </div>
            )}
            {proofTab === 'dim' && (
              <div className="space-y-2">
                <div className="font-bold text-[#16382B]">NRM2 Dim-Paper &amp; Over-Deduction Protection</div>
                <p className="text-[#4A5A50]">
                  Traditional <code className="text-xs bg-white px-1.5 py-0.5 rounded">Timesing × L × W × H</code> entry with itemized door/window deductions,
                  automatic over-deduction warnings, and waste percentage tracking.
                </p>
              </div>
            )}
            {proofTab === 'bbs' && (
              <div className="space-y-2">
                <div className="font-bold text-[#16382B]">BS 8666 Bar Bending, 1D Nesting &amp; 3-Tab Excel Export</div>
                <p className="text-[#4A5A50]">
                  Calculates nominal rebar mass (<code className="text-xs bg-white px-1.5 py-0.5 rounded">d² / 162.198</code>), optimizes 12m stock bar cutting,
                  builds up material + labour unit rates, and exports a 3-tab formula-driven <code className="text-xs bg-white px-1.5 py-0.5 rounded">.xlsx</code> workbook.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Capabilities & Roadmap */}
        <section id="capabilities" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#DCE3DE] p-7 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#16382B]">
              <CheckCircle2 className="w-4 h-4 text-[#10B981]" /> Live QS Capabilities
            </div>
            <ul className="space-y-2.5 text-sm text-[#4A5A50]">
              <li>• Deterministic `.dxf` Polygon Extraction (LM, m², m³, Nr)</li>
              <li>• NRM2 Dim-Paper Takeoff &amp; Over-Deduction Warnings</li>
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
            <a href="#interactive-plan" className="hover:text-[#12261E]">Interactive Plan</a>
            <a href="#qs-engine" className="hover:text-[#12261E]">QS Engine</a>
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
