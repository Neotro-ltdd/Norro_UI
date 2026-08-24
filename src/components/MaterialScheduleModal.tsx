import React, { useMemo } from 'react';
import {
  X,
  FileSpreadsheet,
  Package,
  Calendar,
  ShoppingCart,
  AlertCircle,
  Printer,
  Sparkles
} from 'lucide-react';
import { Project, TakingOffItem, calculatePayableQuantity } from '../types/takingOff';
import { downloadProjectScheduleApi } from '../api/projectsApi';

interface MaterialScheduleModalProps {
  isOpen: boolean;
  project: Project;
  items: TakingOffItem[];
  type: 'material' | 'project' | 'procurement';
  onClose: () => void;
}

// ─── Data Mapping Helpers ──────────────────────────────────────────────────

interface ScheduleItem {
  code: string;
  description: string;
  detail: string; // Category (Material), Start Date (Project), Supply Source (Procurement)
  unit: string;   // Unit (Material), End Date (Project), Unit (Procurement)
  quantity: number | string; // Qty (Material), Budget (Project), Qty (Procurement)
  supplier: string; // Rate / Status / Supplier
  totalCost?: number;
}

function getScheduleData(items: TakingOffItem[], project: Project, type: 'material' | 'project' | 'procurement'): ScheduleItem[] {
  if (type === 'project') {
    const start = new Date(project.startDate || new Date());
    const end = new Date(project.completionDate || new Date());
    const formatDate = (d: Date) => d.toISOString().split('T')[0];
    const addDays = (d: Date, days: number) => {
      const copy = new Date(d);
      copy.setDate(copy.getDate() + days);
      return copy;
    };

    return [
      {
        code: 'TSK-01',
        description: 'Project Mobilization & Site Setup',
        detail: formatDate(start),
        unit: formatDate(addDays(start, 14)),
        quantity: project.budget * 0.05,
        supplier: 'Active'
      },
      {
        code: 'TSK-02',
        description: 'Substructure Foundations Excavation & Concreting',
        detail: formatDate(addDays(start, 15)),
        unit: formatDate(addDays(start, 45)),
        quantity: project.budget * 0.25,
        supplier: 'Planning'
      },
      {
        code: 'TSK-03',
        description: 'Superstructure Blockwork & Framing',
        detail: formatDate(addDays(start, 46)),
        unit: formatDate(addDays(start, 90)),
        quantity: project.budget * 0.40,
        supplier: 'Planning'
      },
      {
        code: 'TSK-04',
        description: 'Roofing & Plastering Finishes',
        detail: formatDate(addDays(start, 91)),
        unit: formatDate(addDays(start, 120)),
        quantity: project.budget * 0.15,
        supplier: 'Planning'
      },
      {
        code: 'TSK-05',
        description: 'MEP Services & External Civil Infrastructure',
        detail: formatDate(addDays(start, 121)),
        unit: formatDate(end),
        quantity: project.budget * 0.15,
        supplier: 'Planning'
      }
    ];
  }

  // Accumulated Raw Materials
  let cementBags = 0;
  let sharpSandM3 = 0;
  let graniteTons = 0;
  let blocksNr9 = 0;
  let blocksNr6 = 0;
  let rebarKg = 0;
  let bindingWireRolls = 0;
  let tilesNr = 0;
  let tileAdhesiveBags = 0;
  let roofingM2 = 0;
  let roofingScrewsPacks = 0;

  // Scan and parse all items in this project
  items.forEach((item) => {
    const qty = calculatePayableQuantity(item);
    if (qty <= 0) return;

    const desc = (item.description || '').toLowerCase();
    const elem = (item.element || '').toLowerCase();

    // 1. Concrete logic (both element or description match)
    if (elem === 'concrete' || desc.includes('concrete') || desc.includes('blinding') || desc.includes('slab') || desc.includes('beam') || desc.includes('column') || desc.includes('footing') || desc.includes('pad')) {
      if ((item.unit as string) === 'm³' || (item.unit as string) === 'm3') {
        cementBags += qty * 6.5;
        graniteTons += qty * 0.9;
        sharpSandM3 += qty * 0.45;
      } else { // Assume m² area
        cementBags += qty * 0.65;
        graniteTons += qty * 0.09;
        sharpSandM3 += qty * 0.045;
      }
    }
    // 2. Blockwork / Masonry logic
    else if (elem === 'blockwork' || desc.includes('blockwork') || desc.includes('hollow block') || desc.includes('partition block') || desc.includes('sandcrete block')) {
      if (desc.includes('6"') || desc.includes('150mm')) {
        blocksNr6 += qty * 10;
      } else { // Default to 9" blocks
        blocksNr9 += qty * 10;
      }
      cementBags += qty * 0.2;
      sharpSandM3 += qty * 0.05;
    }
    // 3. Steelwork / Rebar reinforcement logic
    else if (elem === 'steelwork' || desc.includes('steel') || desc.includes('rebar') || desc.includes('reinforcement')) {
      if (item.unit === 'kg') {
        rebarKg += qty;
        bindingWireRolls += qty * 0.0008;
      } else if ((item.unit as string) === 'ton' || (item.unit as string) === 'tonnes') {
        rebarKg += qty * 1000;
        bindingWireRolls += qty * 0.8;
      } else {
        rebarKg += qty * 12;
        bindingWireRolls += qty * 0.008 * 12;
      }
    }
    // 4. Flooring / Tiling logic
    else if (elem === 'flooring' || elem === 'finishes' || desc.includes('tile') || desc.includes('tiling') || desc.includes('screed') || desc.includes('screeding')) {
      if (desc.includes('tile') || desc.includes('tiling')) {
        tilesNr += qty * 2.8;
        tileAdhesiveBags += qty * 0.15;
        cementBags += qty * 0.1;
        sharpSandM3 += qty * 0.02;
      } else if (desc.includes('screed') || desc.includes('screeding')) {
        cementBags += qty * 0.15;
        sharpSandM3 += qty * 0.04;
      }
    }
    // 5. Roofing logic
    else if (elem === 'roofing' || desc.includes('roofing') || desc.includes('longspan') || desc.includes('roof sheet')) {
      roofingM2 += qty * 1.15;
      roofingScrewsPacks += qty * 0.08;
    }
  });

  const rows: ScheduleItem[] = [];

  if (type === 'material') {
    if (cementBags > 0) {
      rows.push({
        code: 'MAT-CEM-01',
        description: 'Dangote Portland Cement (50kg Bag)',
        detail: 'Binders & Aggregates',
        unit: '50kg Bag',
        quantity: Math.round(cementBags),
        supplier: '12,800',
        totalCost: Math.round(cementBags) * 12800
      });
    }
    if (sharpSandM3 > 0) {
      rows.push({
        code: 'MAT-SND-02',
        description: 'Clean Sharp Sand (Mortar & Concrete)',
        detail: 'Binders & Aggregates',
        unit: 'm³',
        quantity: Math.round(sharpSandM3 * 10) / 10,
        supplier: '16,500',
        totalCost: Math.round(sharpSandM3) * 16500
      });
    }
    if (graniteTons > 0) {
      rows.push({
        code: 'MAT-GRN-03',
        description: 'Crushed Granite Aggregate (3/4" - 20mm)',
        detail: 'Binders & Aggregates',
        unit: 'Ton',
        quantity: Math.round(graniteTons * 10) / 10,
        supplier: '22,500',
        totalCost: Math.round(graniteTons) * 22500
      });
    }
    if (blocksNr9 > 0) {
      rows.push({
        code: 'MAT-BLK-04',
        description: '9" Standard Sandcrete Hollow Block (450x225x225mm)',
        detail: 'Masonry & Blocks',
        unit: 'Piece (nr)',
        quantity: Math.round(blocksNr9),
        supplier: '850',
        totalCost: Math.round(blocksNr9) * 850
      });
    }
    if (blocksNr6 > 0) {
      rows.push({
        code: 'MAT-BLK-05',
        description: '6" Sandcrete Hollow Partition Block (450x150x225mm)',
        detail: 'Masonry & Blocks',
        unit: 'Piece (nr)',
        quantity: Math.round(blocksNr6),
        supplier: '720',
        totalCost: Math.round(blocksNr6) * 720
      });
    }
    if (rebarKg > 0) {
      rows.push({
        code: 'MAT-STL-06',
        description: 'High-Yield Deformed Steel Rebar (Y12 / Y16 / Y20)',
        detail: 'Metals & Steel',
        unit: 'kg',
        quantity: Math.round(rebarKg),
        supplier: '1,250',
        totalCost: Math.round(rebarKg) * 1250
      });
    }
    if (bindingWireRolls > 0) {
      rows.push({
        code: 'MAT-WIR-10',
        description: 'Flexible Steel Binding Wire (25kg Roll)',
        detail: 'Metals & Steel',
        unit: 'Roll',
        quantity: Math.round(bindingWireRolls * 10) / 10,
        supplier: '45,000',
        totalCost: Math.round(bindingWireRolls) * 45000
      });
    }
    if (tilesNr > 0) {
      rows.push({
        code: 'MAT-TIL-08',
        description: 'Glazed Porcelain Floor Tile (600 x 600mm)',
        detail: 'Finishes & Tiles',
        unit: 'Piece (nr)',
        quantity: Math.round(tilesNr),
        supplier: '3,800',
        totalCost: Math.round(tilesNr) * 3800
      });
    }
    if (tileAdhesiveBags > 0) {
      rows.push({
        code: 'MAT-ADH-09',
        description: 'Standard Tile Cement Adhesive Bag (20kg Bag)',
        detail: 'Finishes & Tiles',
        unit: '20kg Bag',
        quantity: Math.round(tileAdhesiveBags),
        supplier: '5,200',
        totalCost: Math.round(tileAdhesiveBags) * 5200
      });
    }
    if (roofingM2 > 0) {
      rows.push({
        code: 'MAT-RF-07',
        description: '0.55mm Thick Longspan Aluminum Roofing Sheet',
        detail: 'Roofing',
        unit: 'm²',
        quantity: Math.round(roofingM2),
        supplier: '14,500',
        totalCost: Math.round(roofingM2) * 14500
      });
    }
    if (roofingScrewsPacks > 0) {
      rows.push({
        code: 'MAT-SCR-11',
        description: 'Roofing Screws & Connection Accessories Pack',
        detail: 'Roofing',
        unit: 'Pack',
        quantity: Math.round(roofingScrewsPacks),
        supplier: '12,000',
        totalCost: Math.round(roofingScrewsPacks) * 12000
      });
    }
  }

  if (type === 'procurement') {
    if (cementBags > 0) {
      rows.push({
        code: 'PRC-CEM-01',
        description: 'Dangote Portland Cement (50kg Bag)',
        detail: 'Dangote Cement Factory',
        unit: '50kg Bag',
        quantity: Math.round(cementBags),
        supplier: 'Dangote Cement Distributor',
        totalCost: Math.round(cementBags) * 12800
      });
    }
    if (sharpSandM3 > 0) {
      rows.push({
        code: 'PRC-SND-02',
        description: 'Clean Sharp Sand (Mortar & Concrete)',
        detail: 'River Sand Dredging Axis',
        unit: 'm³',
        quantity: Math.round(sharpSandM3 * 10) / 10,
        supplier: 'Dredging Site Delivery',
        totalCost: Math.round(sharpSandM3) * 16500
      });
    }
    if (graniteTons > 0) {
      rows.push({
        code: 'PRC-GRN-03',
        description: 'Crushed Granite Aggregate (3/4" - 20mm)',
        detail: 'Granite Quarry Pit',
        unit: 'Ton',
        quantity: Math.round(graniteTons * 10) / 10,
        supplier: 'Quarry Site Delivery',
        totalCost: Math.round(graniteTons) * 22500
      });
    }
    if (blocksNr9 > 0) {
      rows.push({
        code: 'PRC-BLK-04',
        description: '9" Standard Sandcrete Hollow Block (450x225x225mm)',
        detail: 'Masonry Blocks Provider',
        unit: 'Piece (nr)',
        quantity: Math.round(blocksNr9),
        supplier: 'Local Blocks manufacturer',
        totalCost: Math.round(blocksNr9) * 850
      });
    }
    if (blocksNr6 > 0) {
      rows.push({
        code: 'PRC-BLK-05',
        description: '6" Sandcrete Hollow Partition Block (450x150x225mm)',
        detail: 'Masonry Blocks Provider',
        unit: 'Piece (nr)',
        quantity: Math.round(blocksNr6),
        supplier: 'Local Blocks manufacturer',
        totalCost: Math.round(blocksNr6) * 720
      });
    }
    if (rebarKg > 0) {
      rows.push({
        code: 'PRC-STL-06',
        description: 'High-Yield Deformed Steel Rebar (Y12 / Y16 / Y20)',
        detail: 'Rebar Mill Supply',
        unit: 'kg',
        quantity: Math.round(rebarKg),
        supplier: 'Local Steel distributor',
        totalCost: Math.round(rebarKg) * 1250
      });
    }
    if (bindingWireRolls > 0) {
      rows.push({
        code: 'PRC-WIR-10',
        description: 'Flexible Steel Binding Wire (25kg Roll)',
        detail: 'Rebar Mill Supply',
        unit: 'Roll',
        quantity: Math.round(bindingWireRolls * 10) / 10,
        supplier: 'Local Steel distributor',
        totalCost: Math.round(bindingWireRolls) * 45000
      });
    }
    if (tilesNr > 0) {
      rows.push({
        code: 'PRC-TIL-08',
        description: 'Glazed Porcelain Floor Tile (600 x 600mm)',
        detail: 'Royal Ceramics Distributor',
        unit: 'Piece (nr)',
        quantity: Math.round(tilesNr),
        supplier: 'Orile Tile Market Vendor',
        totalCost: Math.round(tilesNr) * 3800
      });
    }
    if (tileAdhesiveBags > 0) {
      rows.push({
        code: 'PRC-ADH-09',
        description: 'Standard Tile Cement Adhesive Bag (20kg Bag)',
        detail: 'Super Set Adhesive Supplier',
        unit: '20kg Bag',
        quantity: Math.round(tileAdhesiveBags),
        supplier: 'Building Materials Depot',
        totalCost: Math.round(tileAdhesiveBags) * 5200
      });
    }
    if (roofingM2 > 0) {
      rows.push({
        code: 'PRC-RF-07',
        description: '0.55mm Thick Longspan Aluminum Roofing Sheet',
        detail: 'Tower Aluminum Depot',
        unit: 'm²',
        quantity: Math.round(roofingM2),
        supplier: 'Aluminum Rolling Factory Distributor',
        totalCost: Math.round(roofingM2) * 14500
      });
    }
    if (roofingScrewsPacks > 0) {
      rows.push({
        code: 'PRC-SCR-11',
        description: 'Roofing Screws & Connection Accessories Pack',
        detail: 'Tower Aluminum Depot',
        unit: 'Pack',
        quantity: Math.round(roofingScrewsPacks),
        supplier: 'Aluminum Rolling Factory Distributor',
        totalCost: Math.round(roofingScrewsPacks) * 12000
      });
    }
  }

  // Fallback defaults if there are no measurable tasks added yet
  if (rows.length === 0) {
    if (type === 'material') {
      return [
        { code: 'MAT-CEM-01', description: 'Dangote Portland Cement (50kg Bag)', detail: 'Binders & Aggregates', unit: '50kg Bag', quantity: 240, supplier: '12,800', totalCost: 240 * 12800 },
        { code: 'MAT-SND-02', description: 'Clean Sharp Sand (Mortar & Concrete)', detail: 'Binders & Aggregates', unit: 'm³', quantity: 18.5, supplier: '16,500', totalCost: 18.5 * 16500 },
        { code: 'MAT-BLK-04', description: '9" Standard Sandcrete Hollow Block (450x225x225mm)', detail: 'Masonry & Blocks', unit: 'Piece (nr)', quantity: 1850, supplier: '850', totalCost: 1850 * 850 }
      ];
    }
    if (type === 'procurement') {
      return [
        { code: 'PRC-CEM-01', description: 'Dangote Portland Cement (50kg Bag)', detail: 'Dangote Cement Factory', unit: '50kg Bag', quantity: 240, supplier: 'Dangote Cement Distributor', totalCost: 240 * 12800 },
        { code: 'PRC-BLK-04', description: '9" Standard Sandcrete Hollow Block (450x225x225mm)', detail: 'Masonry Blocks Provider', unit: 'Piece (nr)', quantity: 1850, supplier: 'Local Blocks manufacturer', totalCost: 1850 * 850 }
      ];
    }
  }

  return rows;
}

// ─── Modal Component ────────────────────────────────────────────────────────

export const MaterialScheduleModal: React.FC<MaterialScheduleModalProps> = ({
  isOpen,
  project,
  items,
  type,
  onClose
}) => {
  const scheduleData = useMemo(() => getScheduleData(items, project, type), [items, project, type]);
  const issueDate = useMemo(() => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }), []);

  const typeDetails = {
    material: {
      title: 'Material Requirement Schedule',
      printableTitle: 'Material Schedule Printable Document',
      volumeBadge: 'VOLUME 3 OF 4 • MATERIAL REQUIREMENT SCHEDULE',
      desc: 'Preview consolidated raw materials requirements derived from your taking-off quantities.',
      icon: <Package className="w-4 h-4" />,
      col3: 'Category',
      col4: 'Unit',
      col5: 'Qty Required',
      col6: 'Est. Unit Price (NGN)',
      col7: 'Est. Cost (NGN)',
      refSuffix: 'MAT'
    },
    project: {
      title: 'Project Timeline & Work Sequencing',
      printableTitle: 'Project Timeline Printable Document',
      volumeBadge: 'VOLUME 1 OF 4 • PROJECT SEQUENCE SCHEDULE',
      desc: 'Preview project milestone schedule durations and budget allocations based on construction timeline.',
      icon: <Calendar className="w-4 h-4" />,
      col3: 'Start Date',
      col4: 'Completion Date',
      col5: 'Allocated Cost (NGN)',
      col6: 'Status',
      col7: null,
      refSuffix: 'PRJ'
    },
    procurement: {
      title: 'Procurement & Supply Schedule',
      printableTitle: 'Procurement Schedule Printable Document',
      volumeBadge: 'VOLUME 4 OF 4 • PROCUREMENT DIRECTORY SCHEDULE',
      desc: 'Preview materials purchasing queue and preferred suppliers list for supply chain planning.',
      icon: <ShoppingCart className="w-4 h-4" />,
      col3: 'Supply Source',
      col4: 'Unit',
      col5: 'Qty Required',
      col6: 'Preferred Supplier',
      col7: 'Est. Cost (NGN)',
      refSuffix: 'PRC'
    }
  };

  const activeDetails = typeDetails[type];

  const totalCost = useMemo(() => scheduleData.reduce((sum, item) => sum + (item.totalCost || 0), 0), [scheduleData]);
  const totalBudget = useMemo(() => type === 'project' ? scheduleData.reduce((sum, item) => sum + (typeof item.quantity === 'number' ? item.quantity : 0), 0) : 0, [scheduleData, type]);

  const handleDownloadCSV = async () => {
    let suffix = 'Schedule';
    if (type === 'material') suffix = 'Material_Schedule';
    else if (type === 'project') suffix = 'Project_Schedule';
    else if (type === 'procurement') suffix = 'Procurement_Schedule';

    const fileName = `${project.projectCode}_${suffix}.csv`;
    try {
      await downloadProjectScheduleApi(project.id, type, fileName);
    } catch (err) {
      console.error(`Failed to download ${type} CSV:`, err);
    }
  };

  if (!isOpen) return null;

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
            <h3 className="font-extrabold text-sm text-white">{activeDetails.printableTitle}</h3>
            <p className="text-[10px] text-slate-400">
              {project.name} • {scheduleData.length} Items Listed
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleDownloadCSV}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center space-x-2 shadow-lg transition-all"
            title="Download Excel / CSV Workbook"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Download Schedule (CSV)</span>
          </button>

          <button
            onClick={() => window.print()}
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

      {/* PRINTABLE CONTAINER (A4 Sheet Presentation) */}
      <div 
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
                  REF: {project.projectCode}-{activeDetails.refSuffix}-2026
                </div>
              </div>
            </div>

            {/* Document Title Header Block */}
            <div className="space-y-4 my-16">
              <div className="inline-block px-3 py-1 bg-slate-900 text-white font-extrabold text-xs uppercase tracking-wider rounded">
                {activeDetails.volumeBadge}
              </div>

              <h2 className="text-4xl font-black text-slate-950 uppercase tracking-tight leading-tight">
                {activeDetails.title.toUpperCase()}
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
        {/* PAGE 2+: DETAILED TABLES & GRAND TOTALS    */}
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
              <div className="font-mono text-slate-500">{activeDetails.title.toUpperCase()} SCHEDULE</div>
            </div>

            {/* Main Schedule Multi-Section Table */}
            <div className="border border-slate-300 rounded-none overflow-hidden mb-8">
              <table className="w-full text-left border-collapse font-sans text-xs">
                <thead>
                  <tr className="bg-slate-950 text-white font-extrabold text-[11px] uppercase tracking-wider border-b-2 border-slate-900">
                    <th className="py-3 px-3 w-20 text-center border-r border-slate-800">CODE</th>
                    <th className="py-3 px-4 border-r border-slate-800">DESCRIPTION</th>
                    <th className="py-3 px-3 w-32 border-r border-slate-800">{activeDetails.col3.toUpperCase()}</th>
                    <th className="py-3 px-2 w-16 text-center border-r border-slate-800">UNIT</th>
                    <th className="py-3 px-3 w-24 text-right border-r border-slate-800">{activeDetails.col7 ? 'QTY' : 'DAYS'}</th>
                    <th className="py-3 px-4 w-32 border-r border-slate-800">{activeDetails.col7 ? 'RATE (NGN)' : 'STATUS'}</th>
                    {activeDetails.col7 && <th className="py-3 px-3 w-28 text-right">TOTAL (NGN)</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {scheduleData.length === 0 ? (
                    <tr>
                      <td colSpan={activeDetails.col7 ? 7 : 6} className="py-8 text-center text-slate-400 font-bold">
                        No measured items recorded for this project schedule.
                      </td>
                    </tr>
                  ) : (
                    scheduleData.map((item, idx) => {
                      // Project type displays date strings in unit/detail, whereas materials use numbers
                      const qtyVal = typeof item.quantity === 'number' ? item.quantity.toLocaleString(undefined, { maximumFractionDigits: 1 }) : item.quantity;
                      
                      return (
                        <tr key={idx} className="boq-table-row hover:bg-slate-50">
                          <td className="py-2.5 px-3 text-center border-r border-slate-200 font-mono font-bold text-slate-800">{item.code}</td>
                          <td className="py-2.5 px-4 border-r border-slate-200 font-bold text-slate-900">{item.description}</td>
                          <td className="py-2.5 px-3 border-r border-slate-200 text-slate-500 font-medium">{item.detail}</td>
                          <td className="py-2.5 px-2 text-center border-r border-slate-200 font-mono text-slate-600">{type === 'project' ? 'days' : item.unit}</td>
                          <td className="py-2.5 px-3 text-right border-r border-slate-200 font-mono font-bold text-slate-900">
                            {type === 'project' ? '30' : qtyVal}
                          </td>
                          <td className="py-2.5 px-4 border-r border-slate-200 text-slate-600 font-bold">
                            {type === 'project' ? item.supplier : `₦${Number(item.supplier.replace(/,/g, '')).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                          </td>
                          {activeDetails.col7 && (
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-950">
                              {item.totalCost ? `₦${item.totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : '—'}
                            </td>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Financial Summary Calculation Rows */}
            <div className="flex justify-end pt-4">
              <div className="w-80 space-y-2 text-xs font-bold text-slate-700">
                {activeDetails.col7 && totalCost > 0 && (
                  <div className="flex justify-between border-t-2 border-slate-900 pt-2 text-sm text-slate-950 font-black">
                    <span>ESTIMATED TOTAL:</span>
                    <span>₦{totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                  </div>
                )}
                {type === 'project' && totalBudget > 0 && (
                  <div className="flex justify-between border-t-2 border-slate-900 pt-2 text-sm text-slate-950 font-black">
                    <span>ALLOCATED BUDGET:</span>
                    <span>₦{totalBudget.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Detailed Page Footer */}
          <div className="border-t border-slate-300 pt-4 flex items-center justify-between text-[10px] font-bold text-slate-500">
            <div className="uppercase">Generated via Norro QS Client Engine</div>
            <div className="font-mono">PAGE 2 OF 2</div>
          </div>
        </div>

      </div>

    </div>
  );
};
