import React, { useRef, useState, useEffect } from 'react';
import { X, Printer, Sparkles, Download, FileSpreadsheet, Loader2 } from 'lucide-react';
import { Project, TakingOffItem, MarketPriceItem, LaborRateItem, calculatePayableQuantity, BOQSection } from '../types/takingOff';
import { fetchProjectBoqSummaryApi, ProjectBoqSummaryDto } from '../api/projectsApi';

interface BOQTemplateModalProps {
  project: Project;
  items: TakingOffItem[];
  marketPrices: MarketPriceItem[];
  laborRates: LaborRateItem[];
  onClose: () => void;
}

export const BOQTemplateModal: React.FC<BOQTemplateModalProps> = ({
  project,
  items,
  marketPrices,
  laborRates,
  onClose
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [boqSummary, setBoqSummary] = useState<ProjectBoqSummaryDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    fetchProjectBoqSummaryApi(project.id)
      .then(data => {
        if (isMounted) {
          setBoqSummary(data);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error('Failed to fetch BOQ summary:', err);
        if (isMounted) {
          setError('Failed to fetch live BOQ summary. Displaying local fallback calculation.');
          setLoading(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [project.id]);

  const handleTriggerPrint = () => {
    window.print();
  };

  // Filter items strictly for this active project!
  const projectItems = items.filter(i => i.projectId === project.id);

  // Rate calculator based on element and unit
  const getDerivedRateForItem = (item: Partial<TakingOffItem>): number => {
    switch (item.element) {
      case 'Blockwork': return 6800;
      case 'Concrete': return item.unit === 'm³' ? 115000 : 18500;
      case 'Excavation': return 3500;
      case 'Steelwork': return 1250;
      case 'Roofing': return 9600;
      case 'Finishes': return 2400;
      case 'Flooring': return 7500;
      case 'Painting': return 1150;
      case 'Doors': return 120000;
      case 'Windows': return 85000;
      case 'Plumbing': return 150000;
      case 'Electrical': return 220000;
      case 'Other':
        if (item.description?.includes('Insurance') || item.description?.includes('Bond')) return 180000;
        if (item.description?.includes('Office') || item.description?.includes('Accommodation')) return 350000;
        if (item.description?.includes('Hoarding') || item.description?.includes('Fence')) return 4500;
        if (item.description?.includes('Generator') || item.description?.includes('Power')) return 250000;
        return 150000;
      default: return 5000;
    }
  };

  // Standard BOQ Section Mappings
  const boqSectionList: { boqName: BOQSection; code: string; title: string }[] = [
    { boqName: 'Bill 1: Preliminaries', code: 'SECTION A', title: 'PRELIMINARIES & GENERAL CONDITIONS' },
    { boqName: 'Bill 2: Demolition & Site Prep', code: 'SECTION B', title: 'DEMOLITION & SITE PREPARATION' },
    { boqName: 'Bill 3: Substructure', code: 'SECTION C', title: 'SUBSTRUCTURE WORKS' },
    { boqName: 'Bill 4: Superstructure', code: 'SECTION D', title: 'SUPERSTRUCTURE WORKS (WALLING & CONCRETE)' },
    { boqName: 'Bill 5: Finishes', code: 'SECTION E', title: 'FINISHES WORKS' },
    { boqName: 'Bill 6: Fittings & Joinery', code: 'SECTION F', title: 'FITTINGS, FIXTURES & JOINERY' },
    { boqName: 'Bill 7: Services (MEP)', code: 'SECTION G', title: 'SERVICES (MEP) INSTALLATIONS' },
    { boqName: 'Bill 8: External Works', code: 'SECTION H', title: 'EXTERNAL WORKS & CIVIL INFRASTRUCTURE' },
    { boqName: 'Bill 9: Provisional / PC Sums', code: 'SECTION I', title: 'PROVISIONAL & PC SUMS' }
  ];

  let itemGlobalCounter = 1;

  // Process sections that have taking-off entries
  let processedSections = boqSectionList.map((sectionDef) => {
    const matchingItems = projectItems.filter(i => (i.boqSection || 'Bill 4: Superstructure') === sectionDef.boqName);

    const mappedItems = matchingItems.map(item => {
      const qty = calculatePayableQuantity(item);
      const rate = getDerivedRateForItem(item);
      const amount = qty * rate;
      const itemCode = `${sectionDef.code.replace('SECTION ', '')}${itemGlobalCounter++}`;

      return {
        itemCode,
        description: item.description,
        location: item.location,
        unit: item.unit === 'm³' ? 'm3' : item.unit === 'm²' ? 'm2' : item.unit,
        qty,
        rate,
        amount
      };
    });

    const sectionSubtotal = mappedItems.reduce((acc, curr) => acc + curr.amount, 0);

    return {
      ...sectionDef,
      items: mappedItems,
      sectionSubtotal
    };
  }).filter(sec => sec.items.length > 0);

  // Override with database-computed BOQ summary if available
  if (boqSummary && boqSummary.sections && boqSummary.sections.length > 0) {
    let globalCounter = 1;
    processedSections = boqSummary.sections.map(sec => {
      const sectionDef = boqSectionList.find(s => s.boqName === sec.boqSection) || {
        boqName: sec.boqSection as BOQSection,
        code: 'SECTION X',
        title: sec.boqSection.toUpperCase()
      };
      
      return {
        boqName: sectionDef.boqName,
        code: sectionDef.code,
        title: sectionDef.title,
        sectionSubtotal: Number(sec.sectionTotalAmount),
        items: sec.items.map(item => ({
          itemCode: item.classificationCode || `${sectionDef.code.replace('SECTION ', '')}${globalCounter++}`,
          description: item.description,
          location: 'Project Site',
          unit: item.unit,
          qty: item.netQuantity,
          rate: item.estimatedRate,
          amount: item.totalAmount
        }))
      };
    });
  }

  // Fallback sample sections if project has zero taking off items recorded yet
  if (processedSections.length === 0) {
    processedSections = [
      {
        boqName: 'Bill 1: Preliminaries',
        code: 'SECTION A',
        title: 'PRELIMINARIES & GENERAL CONDITIONS',
        sectionSubtotal: 1200000,
        items: [
          { itemCode: 'A1', description: 'Performance Bond and All-Risks Insurance', location: 'Site-wide', unit: 'sum', qty: 1, rate: 450000, amount: 450000 },
          { itemCode: 'A2', description: 'Temporary Site Accommodation & Storage Offices', location: 'Site-wide', unit: 'sum', qty: 1, rate: 750000, amount: 750000 }
        ]
      },
      {
        boqName: 'Bill 4: Superstructure',
        code: 'SECTION D',
        title: 'SUPERSTRUCTURE WORKS (WALLING & CONCRETE)',
        sectionSubtotal: 8950000,
        items: [
          { itemCode: 'D1', description: '225mm Solid Vibrated Sandcrete Blockwork', location: 'Ground Floor', unit: 'm2', qty: 450, rate: 6800, amount: 3060000 },
          { itemCode: 'D2', description: 'Vibrated Reinforced Concrete Grade 25 in Beams', location: 'First Floor', unit: 'm3', qty: 45, rate: 115000, amount: 5175000 },
          { itemCode: 'D3', description: 'High-Yield Deformed Steel Rebar Y16', location: 'Columns', unit: 'kg', qty: 572, rate: 1250, amount: 715000 }
        ]
      }
    ];
  }

  // Financial Totals
  const subtotalNet = processedSections.reduce((acc, sec) => acc + sec.sectionSubtotal, 0);
  const contingencyAmount = subtotalNet * 0.05;
  const vatAmount = (subtotalNet + contingencyAmount) * 0.075;
  const grandTotal = subtotalNet + contingencyAmount + vatAmount;

  const issueDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  // Download Bill (CSV / Excel Format)
  const handleDownloadExcel = () => {
    let csvContent = `NORRO QUANTITY SURVEYING PLATFORM - BILL OF QUANTITIES WORKBOOK\n`;
    csvContent += `Project Code,${project.projectCode}\n`;
    csvContent += `Project Name,${project.name}\n`;
    csvContent += `Client,${project.clientName}\n`;
    csvContent += `Location,${project.location}\n`;
    csvContent += `Issue Date,${issueDate}\n\n`;

    csvContent += `Item Ref,Description,Location,Unit,Quantity,Unit Rate (NGN),Amount (NGN)\n`;

    processedSections.forEach(sec => {
      csvContent += `\n[${sec.code}] ${sec.title}\n`;
      sec.items.forEach(item => {
        const cleanDesc = `"${item.description.replace(/"/g, '""')}"`;
        const cleanLoc = `"${item.location.replace(/"/g, '""')}"`;
        csvContent += `${item.itemCode},${cleanDesc},${cleanLoc},${item.unit},${item.qty},${item.rate.toFixed(2)},${item.amount.toFixed(2)}\n`;
      });
      csvContent += `,,Section Subtotal,,,,${sec.sectionSubtotal.toFixed(2)}\n`;
    });

    csvContent += `\n,,Net Subtotal Works,,,,${subtotalNet.toFixed(2)}\n`;
    csvContent += `,,Contingency (5%),,,,${contingencyAmount.toFixed(2)}\n`;
    csvContent += `,,VAT (7.5%),,,,${vatAmount.toFixed(2)}\n`;
    csvContent += `,,GRAND TOTAL BILL AMOUNT,,,,${grandTotal.toFixed(2)}\n`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${project.projectCode}_Bill_of_Quantities.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl text-center space-y-4 max-w-sm w-full shadow-2xl border border-slate-100 flex flex-col items-center">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">Aggregating BOQ Schedule...</h3>
            <p className="text-[11px] text-slate-500 font-medium mt-1">Executing C# MediatR aggregations and querying database tables...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex flex-col items-center justify-start p-4 md:p-6 overflow-y-auto font-sans animate-fade-in">
      
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 15mm;
          }
          /* Hide non-printable global layout blocks completely from document flow */
          header, aside, nav, footer, .sidebar, .header, .star-field, .print\:hidden, [class*="Header"], [class*="Sidebar"] {
            display: none !important;
          }
          /* Reset main content workspace wrapper */
          main {
            position: static !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
          }
          /* Reset root and other layout wrappers */
          html, body, #root, .min-h-screen, .flex-1, .app-container {
            background: white !important;
            color: black !important;
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
            min-height: 0 !important;
            position: static !important;
            overflow: visible !important;
          }
          body * {
            visibility: hidden;
          }
          #boq-printable-area, #boq-printable-area * {
            visibility: visible;
          }
          #boq-printable-area {
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            color: black !important;
            box-shadow: none !important;
          }
          /* Reset parent modal overlay backdrop during print */
          .fixed.inset-0 {
            position: static !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            overflow: visible !important;
            display: block !important;
            z-index: auto !important;
          }
          
          .print-cover-page {
            width: 100% !important;
            height: 260mm !important;
            max-height: 260mm !important;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            overflow: hidden !important;
            box-sizing: border-box !important;
            padding: 0 !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
          }

          .print-bill-page {
            width: 100% !important;
            min-height: 260mm !important;
            page-break-before: always !important;
            break-before: page !important;
            padding: 0 !important;
            box-sizing: border-box !important;
          }

          .boq-table-row {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      `}</style>

      {/* Top Floating Control Bar */}
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center justify-between text-white mb-6 shrink-0 shadow-2xl print:hidden">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-white">Bill of Quantities Printable Document</h3>
            <p className="text-[10px] text-slate-400">
              {project.name} • {projectItems.length} Measured Items Across {processedSections.length} Sections
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleDownloadExcel}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center space-x-2 shadow-lg transition-all"
            title="Download Excel / CSV Workbook"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Download Bill (CSV/Excel)</span>
          </button>

          <button
            onClick={handleTriggerPrint}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl flex items-center space-x-2 shadow-lg transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save as PDF</span>
          </button>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* PRINTABLE CONTAINER */}
      <div 
        ref={printRef}
        id="boq-printable-area"
        className="w-full max-w-4xl bg-white shadow-2xl rounded-none text-slate-900 font-sans print:max-w-none print:w-[210mm] print:shadow-none space-y-8 print:space-y-0"
      >
        
        {/* ========================================== */}
        {/* PAGE 1: COVER PAGE                         */}
        {/* ========================================== */}
        <div 
          className="print-cover-page min-h-[297mm] p-12 md:p-16 flex flex-col justify-between border border-slate-200 bg-white relative overflow-hidden"
          style={{ minHeight: '297mm', pageBreakAfter: 'always' }}
        >
          {/* Top Brand & Decorative Accent Line */}
          <div>
            <div className="w-full h-2 bg-amber-500 mb-8"></div>

            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-6 mb-12">
              <div>
                <h1 className="text-3xl font-black tracking-tight text-slate-950">NORRO</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">
                  COMMERCIAL QUANTITY SURVEYING & COST MANAGEMENT
                </p>
              </div>

              <div className="text-right">
                <div className="text-xs font-extrabold text-slate-900 uppercase">OFFICIAL TENDER DOCUMENT</div>
                <div className="text-xs font-mono font-bold text-amber-600 mt-1">
                  REF: {project.projectCode}-BOQ-2026
                </div>
              </div>
            </div>

            {/* Document Title Header Block */}
            <div className="space-y-4 my-16">
              <div className="inline-block px-3 py-1 bg-slate-900 text-white font-extrabold text-xs uppercase tracking-wider rounded">
                VOLUME 2 OF 3 • BILL OF QUANTITIES
              </div>

              <h2 className="text-4xl font-black text-slate-950 uppercase tracking-tight leading-tight">
                BILL OF QUANTITIES
              </h2>

              <p className="text-lg font-bold text-slate-700 uppercase tracking-wide">
                FOR THE CONSTRUCTION OF {project.name.toUpperCase()}
              </p>

              <div className="w-32 h-1.5 bg-amber-500 mt-4"></div>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-8 my-12 bg-slate-50 p-8 rounded-xl border border-slate-300">
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                    EMPLOYER / CLIENT
                  </label>
                  <div className="text-sm font-extrabold text-slate-900">{project.clientName}</div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                    PROJECT LOCATION
                  </label>
                  <div className="text-sm font-extrabold text-slate-900">{project.location}</div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                    PREPARED BY (QUANTITY SURVEYORS)
                  </label>
                  <div className="text-sm font-extrabold text-slate-900">NORRO COMMERCIAL SURVEYING PARTNERSHIP</div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                    DATE OF ISSUANCE
                  </label>
                  <div className="text-sm font-mono font-bold text-slate-900">{issueDate}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Cover Page Footer Sign-Off */}
          <div className="border-t-2 border-slate-900 pt-6 flex items-center justify-between text-xs font-bold text-slate-700">
            <div>CONFIDENTIAL • ISSUED FOR COMMERCIAL TENDER PURPOSES ONLY</div>
            <div className="font-mono">PAGE 1 OF 2</div>
          </div>
        </div>


        {/* ========================================== */}
        {/* PAGE 2+: DETAILED BILL TABLES & GRAND TOTAL */}
        {/* ========================================== */}
        <div 
          className="print-bill-page min-h-[297mm] p-12 md:p-16 flex flex-col justify-between border border-slate-200 bg-white"
          style={{ minHeight: '297mm', pageBreakBefore: 'always' }}
        >
          <div>
            {/* Header Mini Header Bar */}
            <div className="flex items-center justify-between border-b border-slate-300 pb-4 mb-6 text-xs font-bold text-slate-600">
              <div className="uppercase">
                <span className="font-black text-slate-950">NORRO QS</span> • {project.name} [{project.projectCode}]
              </div>
              <div className="font-mono text-slate-500">BILL OF QUANTITIES SCHEDULE</div>
            </div>

            {/* Main BOQ Multi-Section Table */}
            <div className="border border-slate-300 rounded-none overflow-hidden mb-8">
              <table className="w-full text-left border-collapse font-sans text-xs">
                <thead>
                  <tr className="bg-slate-950 text-white font-extrabold text-[11px] uppercase tracking-wider border-b-2 border-slate-900">
                    <th className="py-3 px-3 w-16 text-center border-r border-slate-800">ITEM</th>
                    <th className="py-3 px-4 border-r border-slate-800">DESCRIPTION</th>
                    <th className="py-3 px-3 w-28 border-r border-slate-800">LOCATION</th>
                    <th className="py-3 px-2 w-14 text-center border-r border-slate-800">UNIT</th>
                    <th className="py-3 px-3 w-20 text-right border-r border-slate-800">QTY</th>
                    <th className="py-3 px-3 w-28 text-right border-r border-slate-800">RATE (₦)</th>
                    <th className="py-3 px-4 w-32 text-right">AMOUNT (₦)</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {processedSections.map((sec) => (
                    <React.Fragment key={sec.code}>
                      
                      {/* Section Title Row (Matching Image 2 Style) */}
                      <tr className="bg-slate-200/90 font-black text-slate-950 text-xs border-y-2 border-slate-400 boq-table-row">
                        <td className="py-2.5 px-3 font-mono text-center font-black border-r border-slate-300 bg-slate-300/80">
                          {sec.code}
                        </td>
                        <td colSpan={6} className="py-2.5 px-4 uppercase font-black tracking-wide text-slate-950">
                          {sec.title}
                        </td>
                      </tr>

                      {/* Items Rows inside Section */}
                      {sec.items.map((item) => (
                        <tr key={item.itemCode} className="hover:bg-slate-50 transition-colors boq-table-row">
                          <td className="py-2.5 px-3 font-mono font-bold text-center border-r border-slate-200 text-slate-700">
                            {item.itemCode}
                          </td>
                          <td className="py-2.5 px-4 font-medium text-slate-900 border-r border-slate-200">
                            {item.description}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 border-r border-slate-200 font-semibold text-[11px]">
                            {item.location}
                          </td>
                          <td className="py-2.5 px-2 text-center font-mono font-bold text-slate-800 border-r border-slate-200">
                            {item.unit}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 border-r border-slate-200">
                            {item.qty.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-700 border-r border-slate-200">
                            {item.rate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-950">
                            {item.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                        </tr>
                      ))}

                      {/* Section Subtotal Row */}
                      <tr className="bg-slate-100/80 font-extrabold border-t border-b-2 border-slate-300 boq-table-row">
                        <td colSpan={5} className="py-2 px-4 text-right uppercase text-[10px] tracking-wider text-slate-600 border-r border-slate-300">
                          {sec.title} SUBTOTAL CARRIED TO SUMMARY:
                        </td>
                        <td colSpan={2} className="py-2 px-4 font-mono text-xs text-right font-black text-slate-900">
                          ₦{sec.sectionSubtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                      </tr>

                    </React.Fragment>
                  ))}

                  {/* Summary Totals Rows */}
                  <tr className="bg-slate-200/60 font-black border-t-2 border-slate-400 boq-table-row">
                    <td colSpan={4} className="border-r border-slate-300"></td>
                    <td className="py-3 px-4 text-right uppercase text-xs font-black text-slate-900 border-r border-slate-300">
                      NET WORKS SUBTOTAL
                    </td>
                    <td className="py-3 px-4 font-mono text-sm text-right font-black text-slate-950">
                      ₦{subtotalNet.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>

                  <tr className="bg-slate-50 font-bold boq-table-row">
                    <td colSpan={4} className="border-r border-slate-300"></td>
                    <td className="py-2.5 px-4 text-right text-xs font-extrabold border-r border-slate-300">
                      Contingency (5%)
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-right font-extrabold">
                      {contingencyAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>

                  <tr className="bg-slate-50 font-bold boq-table-row">
                    <td colSpan={4} className="border-r border-slate-300"></td>
                    <td className="py-2.5 px-4 text-right text-xs font-extrabold border-r border-slate-300">
                      VAT (7.5%)
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-right font-extrabold">
                      {vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>

                  {/* Warm Gold Highlighted Grand Total Row (#f4e6d0) */}
                  <tr className="bg-[#f4e6d0] font-black border-t-2 border-slate-900 boq-table-row" style={{ backgroundColor: '#f4e6d0' }}>
                    <td colSpan={4} className="border-r border-amber-300"></td>
                    <td className="py-3.5 px-4 text-right uppercase text-sm font-black text-slate-900 border-r border-amber-300">
                      GRAND TOTAL
                    </td>
                    <td className="py-3.5 px-4 font-mono text-base text-right font-black text-slate-950">
                      ₦{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom Sign-off Line */}
          <div className="pt-8 border-t border-slate-300 text-xs font-bold text-slate-800 flex items-center justify-between flex-wrap gap-4 boq-table-row">
            <div>
              <span>Signed for and on behalf of the Contractor: </span>
              <span className="inline-block w-64 border-b-2 border-slate-800 text-center font-mono font-normal"></span>
            </div>

            <div>
              <span>Date: </span>
              <span className="inline-block w-40 border-b-2 border-slate-800 text-center font-mono font-normal">
                {issueDate}
              </span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
