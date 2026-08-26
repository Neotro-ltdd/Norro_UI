import React, { useState, useMemo, useEffect } from 'react';
import { 
  DollarSign, 
  Sparkles, 
  Calculator, 
  Layers, 
  Info, 
  Plus, 
  Trash2, 
  FileText,
  Search,
  RefreshCw,
  Zap,
  Sliders,
  CheckCircle2,
  Box,
  Layers3,
  ListFilter,
  Truck,
  Shovel,
  Wrench,
  Users,
  HardHat,
  MapPin,
  Edit3,
  Save,
  Check,
  Loader2
} from 'lucide-react';
import { 
  ElementType, 
  MeasurementUnit, 
  RateAnalysisItem,
  MarketPriceItem,
  LaborRateItem,
  calculateItemsPerUnitArea,
  calculateMaterialCoverageArea
} from '../types/takingOff';
import { 
  fetchRateAnalysisRecordsApi, 
  saveRateAnalysisRecordApi, 
  deleteRateAnalysisRecordApi,
  RateAnalysisRecordApiDto 
} from '../api/rateAnalysisApi';

interface TradeWorkItem {
  id: string;
  name: string;
  unit: MeasurementUnit;
  defaultPrice: number;
  defaultLabor: number;
  lengthM?: number;
  widthM?: number;
  calculatorType: 'concrete' | 'mortar' | 'tiling' | 'excavation' | 'rebar' | 'general';
}

interface TradeSection {
  id: string;
  code: string;
  name: string;
  element: ElementType;
  items: TradeWorkItem[];
}

export const REBAR_WEIGHTS_BS4466 = [
  { diameter: 6, weight: 0.222 },
  { diameter: 8, weight: 0.394 },
  { diameter: 10, weight: 0.616 },
  { diameter: 12, weight: 0.887 },
  { diameter: 16, weight: 1.577 },
  { diameter: 20, weight: 2.464 },
  { diameter: 25, weight: 3.850 },
  { diameter: 32, weight: 6.308 },
  { diameter: 40, weight: 9.856 }
];

export const TRADE_SECTIONS: TradeSection[] = [
  {
    id: 'sec-1',
    code: '1',
    name: '1. Substructure & Earthworks',
    element: 'Substructure',
    items: [
      { id: 'item-1-1', name: 'Site Clearance & Topsoil Stripping (150mm)', unit: 'm²', defaultPrice: 650, defaultLabor: 400, calculatorType: 'excavation' },
      { id: 'item-1-2', name: 'Machine / Hand Excavation in Normal Soil', unit: 'm³', defaultPrice: 2200, defaultLabor: 1500, calculatorType: 'excavation' },
      { id: 'item-1-3', name: 'Hardcore Filling & Compaction (300mm)', unit: 'm²', defaultPrice: 4500, defaultLabor: 1200, calculatorType: 'general' },
      { id: 'item-1-4', name: '1000g DPM Polyethylene Vapor Barrier', unit: 'm²', defaultPrice: 1200, defaultLabor: 450, calculatorType: 'general' },
      { id: 'item-1-5', name: 'Anti-Termite Chemical Soil Treatment', unit: 'm²', defaultPrice: 850, defaultLabor: 350, calculatorType: 'general' },
      { id: 'item-1-6', name: 'In-Situ Concrete Footing / Raft (1:2:4 Mix)', unit: 'm³', defaultPrice: 127540, defaultLabor: 12500, calculatorType: 'concrete' },
      { id: 'item-1-7', name: 'In-Situ Concrete Blinding Layer (1:3:6 Mix)', unit: 'm³', defaultPrice: 95000, defaultLabor: 8500, calculatorType: 'concrete' },
      { id: 'item-1-8', name: 'Foundation Shuttering & Formwork', unit: 'm²', defaultPrice: 4500, defaultLabor: 2500, calculatorType: 'general' },
      { id: 'item-1-9', name: 'Foundation Masonry (225mm Sandcrete Filled Solid)', unit: 'm²', defaultPrice: 850, defaultLabor: 4200, lengthM: 0.45, widthM: 0.225, calculatorType: 'mortar' },
      { id: 'item-1-10', name: 'High-Yield Rebar & BRC Wire Mesh in Foundations', unit: 'kg', defaultPrice: 1250, defaultLabor: 350, calculatorType: 'rebar' }
    ]
  },
  {
    id: 'sec-2',
    code: '2',
    name: '2. Superstructure — Concrete Frame & Slabs',
    element: 'Concrete',
    items: [
      { id: 'item-2-1', name: 'Grade 25 In-Situ Structural Concrete (1:1.5:3 Mix)', unit: 'm³', defaultPrice: 147890, defaultLabor: 12500, calculatorType: 'concrete' },
      { id: 'item-2-2', name: 'Grade 20 In-Situ Structural Concrete (1:2:4 Mix)', unit: 'm³', defaultPrice: 127540, defaultLabor: 11500, calculatorType: 'concrete' },
      { id: 'item-2-3', name: 'Grade 30 High-Strength Concrete (1:1:2 Mix)', unit: 'm³', defaultPrice: 175000, defaultLabor: 14000, calculatorType: 'concrete' },
      { id: 'item-2-4', name: 'Sawn Timber / Steel Formwork to Beams & Slabs', unit: 'm²', defaultPrice: 6500, defaultLabor: 3500, calculatorType: 'general' },
      { id: 'item-2-5', name: 'Column & Wall Formwork / Shuttering', unit: 'm²', defaultPrice: 7200, defaultLabor: 4000, calculatorType: 'general' },
      { id: 'item-2-6', name: 'High-Tensile Steel Reinforcement (Y8–Y32 Rebar)', unit: 'ton', defaultPrice: 1250000, defaultLabor: 85000, calculatorType: 'rebar' }
    ]
  },
  {
    id: 'sec-3',
    code: '3',
    name: '3. Superstructure — Masonry & Walling',
    element: 'Blockwork',
    items: [
      { id: 'item-3-1', name: '9" Sandcrete Hollow Blockwork (450 × 225 × 225mm)', unit: 'm²', defaultPrice: 850, defaultLabor: 3500, lengthM: 0.45, widthM: 0.225, calculatorType: 'mortar' },
      { id: 'item-3-2', name: '6" Sandcrete Hollow Blockwork (450 × 150 × 225mm)', unit: 'm²', defaultPrice: 720, defaultLabor: 3000, lengthM: 0.45, widthM: 0.15, calculatorType: 'mortar' },
      { id: 'item-3-3', name: '4" Sandcrete Solid Blockwork (450 × 100 × 225mm)', unit: 'm²', defaultPrice: 650, defaultLabor: 2800, lengthM: 0.45, widthM: 0.10, calculatorType: 'mortar' },
      { id: 'item-3-4', name: 'Common Facing Brickwork in Mortar', unit: 'm²', defaultPrice: 350, defaultLabor: 5500, lengthM: 0.215, widthM: 0.065, calculatorType: 'mortar' },
      { id: 'item-3-5', name: '225mm Damp Proof Course (DPC Bituminous)', unit: 'm', defaultPrice: 1200, defaultLabor: 450, calculatorType: 'general' },
      { id: 'item-3-6', name: 'Precast / In-Situ Concrete Lintels & Copings', unit: 'm', defaultPrice: 4800, defaultLabor: 1800, calculatorType: 'general' }
    ]
  },
  {
    id: 'sec-4',
    code: '4',
    name: '4. Superstructure — Roofing & Waterproofing',
    element: 'Roofing',
    items: [
      { id: 'item-4-1', name: '0.55mm Longspan Aluminum Roofing Sheet', unit: 'm²', defaultPrice: 14500, defaultLabor: 3500, lengthM: 3.6, widthM: 1.0, calculatorType: 'general' },
      { id: 'item-4-2', name: 'Stone-Coated Roof Tiles (Milano / Bond)', unit: 'm²', defaultPrice: 6800, defaultLabor: 3200, lengthM: 1.35, widthM: 0.42, calculatorType: 'general' },
      { id: 'item-4-3', name: 'Hardwood Timber Trusses & Purlins Framework', unit: 'm', defaultPrice: 5200, defaultLabor: 2200, calculatorType: 'general' },
      { id: 'item-4-4', name: 'Structural Steel Roof Trusses & Accessories', unit: 'kg', defaultPrice: 1800, defaultLabor: 450, calculatorType: 'general' },
      { id: 'item-4-5', name: 'Reflective Sisalation Foil Insulation', unit: 'm²', defaultPrice: 1600, defaultLabor: 500, calculatorType: 'general' },
      { id: 'item-4-6', name: 'Aluminum Rainwater Gutters & Downpipes', unit: 'm', defaultPrice: 4200, defaultLabor: 1500, calculatorType: 'general' },
      { id: 'item-4-7', name: 'PVC / Timber Fascia & Bargeboards', unit: 'm', defaultPrice: 3800, defaultLabor: 1200, calculatorType: 'general' },
      { id: 'item-4-8', name: 'Bituminous Flat Roof Waterproofing Membrane', unit: 'm²', defaultPrice: 4800, defaultLabor: 1800, calculatorType: 'general' }
    ]
  },
  {
    id: 'sec-5',
    code: '5',
    name: '5. Superstructure — Carpentry, Joinery & Ironmongery',
    element: 'Doors',
    items: [
      { id: 'item-5-1', name: 'Hardwood Timber Door Frame (75 × 100mm)', unit: 'nr', defaultPrice: 28000, defaultLabor: 6500, calculatorType: 'general' },
      { id: 'item-5-2', name: 'Solid Core Hardwood Timber Door (900 × 2100mm)', unit: 'nr', defaultPrice: 95000, defaultLabor: 12000, calculatorType: 'general' },
      { id: 'item-5-3', name: 'Semi-Solid Flush Panel Timber Door', unit: 'nr', defaultPrice: 45000, defaultLabor: 8000, calculatorType: 'general' },
      { id: 'item-5-4', name: 'Built-in Wardrobes (Melamine / Hardwood)', unit: 'm²', defaultPrice: 65000, defaultLabor: 15000, calculatorType: 'general' },
      { id: 'item-5-5', name: 'Kitchen Cabinetry & Granite Countertops', unit: 'm', defaultPrice: 180000, defaultLabor: 25000, calculatorType: 'general' },
      { id: 'item-5-6', name: 'Mortise Lockset & Architectural Handles', unit: 'nr', defaultPrice: 24000, defaultLabor: 3500, calculatorType: 'general' }
    ]
  },
  {
    id: 'sec-6',
    code: '6',
    name: '6. Superstructure — Metalwork & Windows',
    element: 'Windows',
    items: [
      { id: 'item-6-1', name: 'Aluminum Sliding Window with Glazing & Screen (1200 × 1200mm)', unit: 'm²', defaultPrice: 65000, defaultLabor: 8500, lengthM: 1.2, widthM: 1.2, calculatorType: 'general' },
      { id: 'item-6-2', name: 'Aluminum Casement Window (900 × 1200mm)', unit: 'm²', defaultPrice: 72000, defaultLabor: 9500, lengthM: 0.9, widthM: 1.2, calculatorType: 'general' },
      { id: 'item-6-3', name: 'Structural Glass Curtain Wall & Spider Glazing', unit: 'm²', defaultPrice: 120000, defaultLabor: 18000, calculatorType: 'general' },
      { id: 'item-6-4', name: 'Structural Steel Universal Beams (UB / UC)', unit: 'ton', defaultPrice: 1450000, defaultLabor: 110000, calculatorType: 'general' },
      { id: 'item-6-5', name: 'Stainless Steel / Wrought Iron Balustrades & Railings', unit: 'm', defaultPrice: 45000, defaultLabor: 8500, calculatorType: 'general' },
      { id: 'item-6-6', name: 'Burglar-Proof Steel Grilles & Security Gates', unit: 'm²', defaultPrice: 32000, defaultLabor: 6500, calculatorType: 'general' }
    ]
  },
  {
    id: 'sec-7',
    code: '7',
    name: '7. Finishes (Internal & External)',
    element: 'Finishes',
    items: [
      { id: 'item-7-1', name: '20mm Cement-Sand Plastering / Rendering (1:4 Mortar)', unit: 'm²', defaultPrice: 2800, defaultLabor: 2200, calculatorType: 'mortar' },
      { id: 'item-7-2', name: 'Cement-Sand Floor Leveling Screed (50mm)', unit: 'm²', defaultPrice: 3200, defaultLabor: 2500, calculatorType: 'mortar' },
      { id: 'item-7-3', name: '600 × 600mm Porcelain Floor Tile Laying', unit: 'm²', defaultPrice: 4200, defaultLabor: 4200, lengthM: 0.6, widthM: 0.6, calculatorType: 'tiling' },
      { id: 'item-7-4', name: '300 × 600mm Ceramic Wall Tile Laying', unit: 'm²', defaultPrice: 3200, defaultLabor: 3800, lengthM: 0.6, widthM: 0.3, calculatorType: 'tiling' },
      { id: 'item-7-5', name: 'Plaster of Paris (POP) Suspended Ceiling & Cornices', unit: 'm²', defaultPrice: 6500, defaultLabor: 3500, calculatorType: 'general' },
      { id: 'item-7-6', name: 'Emulsion Paint (2-Coat Internal Application)', unit: 'm²', defaultPrice: 1800, defaultLabor: 1200, calculatorType: 'general' },
      { id: 'item-7-7', name: 'Weather-Shield Exterior Acrylic Paint', unit: 'm²', defaultPrice: 2400, defaultLabor: 1500, calculatorType: 'general' }
    ]
  },
  {
    id: 'sec-8',
    code: '8',
    name: '8. Mechanical & Plumbing Installations',
    element: 'Plumbing',
    items: [
      { id: 'item-8-1', name: 'Water Closet (WC) Suite & Dual Flush Fittings', unit: 'nr', defaultPrice: 110000, defaultLabor: 18000, calculatorType: 'general' },
      { id: 'item-8-2', name: 'Wash Hand Basin (WHB) & Mixer Tap', unit: 'nr', defaultPrice: 65000, defaultLabor: 12000, calculatorType: 'general' },
      { id: 'item-8-3', name: 'PPR Cold / Hot Water Supply Pipework (25mm)', unit: 'm', defaultPrice: 3500, defaultLabor: 1500, calculatorType: 'general' },
      { id: 'item-8-4', name: 'UPVC Soil, Waste & Vent Drainage Pipework (110mm)', unit: 'm', defaultPrice: 4800, defaultLabor: 2200, calculatorType: 'general' },
      { id: 'item-8-5', name: 'Overhead Water Storage Tank & Booster Pump Set', unit: 'sum', defaultPrice: 650000, defaultLabor: 85000, calculatorType: 'general' },
      { id: 'item-8-6', name: 'Septic Tank & Soakaway Pit (Reinforced Concrete)', unit: 'nr', defaultPrice: 1250000, defaultLabor: 250000, calculatorType: 'general' },
      { id: 'item-8-7', name: '1.5HP Split Unit Air Conditioner (R410A)', unit: 'nr', defaultPrice: 420000, defaultLabor: 35000, calculatorType: 'general' }
    ]
  },
  {
    id: 'sec-9',
    code: '9',
    name: '9. Electrical & Low-Voltage (ELV) Installations',
    element: 'Electrical',
    items: [
      { id: 'item-9-1', name: '12-Way Distribution Board (MDB TPN)', unit: 'nr', defaultPrice: 185000, defaultLabor: 35000, calculatorType: 'general' },
      { id: 'item-9-2', name: '2.5mm² Single Core Copper Cable Wiring', unit: 'm', defaultPrice: 380, defaultLabor: 250, calculatorType: 'general' },
      { id: 'item-9-3', name: '4.0mm² Armored Underground Power Cable', unit: 'm', defaultPrice: 2800, defaultLabor: 850, calculatorType: 'general' },
      { id: 'item-9-4', name: '600 × 600mm LED Panel Light Fixture', unit: 'nr', defaultPrice: 16500, defaultLabor: 3500, calculatorType: 'general' },
      { id: 'item-9-5', name: '13A Switched Socket Outlet Point', unit: 'nr', defaultPrice: 4500, defaultLabor: 2000, calculatorType: 'general' },
      { id: 'item-9-6', name: 'CCTV IP Dome Camera & Cat6 Cabling Point', unit: 'nr', defaultPrice: 65000, defaultLabor: 12000, calculatorType: 'general' },
      { id: 'item-9-7', name: 'Standby Diesel Generator Set & ATS Panel', unit: 'sum', defaultPrice: 12500000, defaultLabor: 450000, calculatorType: 'general' }
    ]
  },
  {
    id: 'sec-10',
    code: '10',
    name: '10. External Works & Civil Infrastructure',
    element: 'External Works',
    items: [
      { id: 'item-10-1', name: '60mm Interlocking Concrete Paving Stones', unit: 'm²', defaultPrice: 5800, defaultLabor: 2500, lengthM: 0.2, widthM: 0.1, calculatorType: 'general' },
      { id: 'item-10-2', name: 'Precast Concrete Edge Kerb Blocks (500 × 250mm)', unit: 'm', defaultPrice: 3200, defaultLabor: 1500, lengthM: 0.5, widthM: 0.25, calculatorType: 'general' },
      { id: 'item-10-3', name: 'Perimeter Boundary Wall Blockwork & Coping', unit: 'm²', defaultPrice: 14500, defaultLabor: 4200, lengthM: 0.45, widthM: 0.225, calculatorType: 'mortar' },
      { id: 'item-10-4', name: 'Razor Wire & Electric Security Fencing', unit: 'm', defaultPrice: 4800, defaultLabor: 1800, calculatorType: 'general' },
      { id: 'item-10-5', name: 'Vehicular Entrance Access Gate & Post', unit: 'nr', defaultPrice: 650000, defaultLabor: 85000, calculatorType: 'general' },
      { id: 'item-10-6', name: 'Reinforced Concrete Stormwater Drain / Culvert', unit: 'm', defaultPrice: 38000, defaultLabor: 12000, calculatorType: 'concrete' }
    ]
  }
];

const MOCK_RATE_ANALYSES: RateAnalysisItem[] = [
  {
    id: 'ra-101',
    element: 'Substructure',
    unit: 'm²',
    title: 'Site Clearance & Topsoil Stripping (150mm) Rate Build-Up',
    itemPrice: 650,
    itemLengthM: 1.0,
    itemWidthM: 1.0,
    laborCostPerUnitArea: 400,
    plantCostPerUnitArea: 0,
    wasteAllowancePercent: 0.0,
    analyzedMaterialRate: 650.00,
    analyzedCompositeRate: 1207.50
  },
  {
    id: 'ra-104',
    element: 'Concrete',
    unit: 'm³',
    title: 'Grade 25 In-Situ Structural Concrete (1:1.5:3 Mix) Build-Up',
    itemPrice: 147890,
    itemLengthM: 1.0,
    itemWidthM: 1.0,
    laborCostPerUnitArea: 12500,
    plantCostPerUnitArea: 4500,
    wasteAllowancePercent: 5.0,
    analyzedMaterialRate: 155284.50,
    analyzedCompositeRate: 198122.18
  },
  {
    id: 'ra-102',
    element: 'Blockwork',
    unit: 'm²',
    title: '9" Sandcrete Hollow Blockwork Rate Build-Up',
    itemPrice: 850,
    itemLengthM: 0.45,
    itemWidthM: 0.225,
    laborCostPerUnitArea: 3500,
    plantCostPerUnitArea: 3777,
    wasteAllowancePercent: 5.0,
    analyzedMaterialRate: 8829.63,
    analyzedCompositeRate: 18522.07
  }
];

interface RateAnalysisPageProps {
  marketPrices?: MarketPriceItem[];
  laborRates?: LaborRateItem[];
  isOffline?: boolean;
}

export const RateAnalysisPage: React.FC<RateAnalysisPageProps> = ({
  marketPrices = [],
  laborRates = [],
  isOffline = false
}) => {
  const [analyses, setAnalyses] = useState<RateAnalysisItem[]>(MOCK_RATE_ANALYSES);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  // 📍 LOCATION SCOPE SWITCHER (Lagos vs Abuja vs Port Harcourt)
  const [selectedLocation, setSelectedLocation] = useState<string>('Lagos, Nigeria');

  // 🌟 FETCH FROM BACKEND API ON MOUNT AND ON LOCATION CHANGE
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchRateAnalysisRecordsApi(selectedLocation).then((apiRecords) => {
      if (!isMounted) return;
      if (apiRecords.length > 0) {
        const mappedItems: RateAnalysisItem[] = apiRecords.map(r => ({
          id: r.id,
          itemId: r.itemId,
          element: (r.element || 'Substructure') as any,
          unit: (r.unit || 'm²') as any,
          title: r.title,
          itemPrice: r.rawMaterialBasePrice,
          itemLengthM: r.itemLengthM || 1.0,
          itemWidthM: r.itemWidthM || 1.0,
          laborCostPerUnitArea: r.laborCostPerUnitArea,
          plantCostPerUnitArea: r.plantCostPerUnitArea,
          wasteAllowancePercent: r.wasteAllowancePercent,
          analyzedMaterialRate: r.derivedMaterialRate,
          analyzedCompositeRate: r.analyzedCompositeRate,
          rebarDiameterMm: r.rebarDiameterMm,
          rebarWeightFactorKgM: r.rebarWeightFactorKgM,
          quantityTons: r.quantityTons
        }));
        setAnalyses(mappedItems);
      } else {
        // Use local mock default if DB table is clean/empty
        setAnalyses(MOCK_RATE_ANALYSES);
      }
      setLoading(false);
    }).catch(err => {
      console.error("Error fetching rate analysis records:", err);
      if (isMounted) setLoading(false);
    });

    return () => { isMounted = false; };
  }, [selectedLocation]);

  // Pull default live prices based on location baseline
  const defaultCementPrice = marketPrices.find((p: MarketPriceItem) => p.code === 'MAT-CEM-01')?.currentPrice || (selectedLocation.includes('Abuja') ? 13500 : 12800);
  const defaultSandPrice = marketPrices.find((p: MarketPriceItem) => p.code === 'MAT-SND-02')?.currentPrice || (selectedLocation.includes('Abuja') ? 18000 : 16500);
  const defaultGranitePrice = marketPrices.find((p: MarketPriceItem) => p.code === 'MAT-GRN-01' || p.code === 'MAT-GRN-03')?.currentPrice || (selectedLocation.includes('Abuja') ? 42000 : 38500);

  // 🌟 CASCADING DROPDOWN 1: SELECTED TRADE SECTION
  const [selectedSectionId, setSelectedSectionId] = useState<string>('sec-1');

  const currentSection = useMemo(() => {
    return TRADE_SECTIONS.find(s => s.id === selectedSectionId) || TRADE_SECTIONS[0];
  }, [selectedSectionId]);

  // 🌟 CASCADING DROPDOWN 2: SELECTED WORK ITEM UNDER SECTION
  const [selectedItemId, setSelectedItemId] = useState<string>('item-1-1');

  const currentItem = useMemo(() => {
    return currentSection.items.find(i => i.id === selectedItemId) || currentSection.items[0];
  }, [currentSection, selectedItemId]);

  // Active editing state for UPSERT / CORRECTIONS
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);

  // Form calculator state
  const [title, setTitle] = useState<string>('Site Clearance & Topsoil Stripping (150mm) Rate Build-Up');
  const [unit, setUnit] = useState<MeasurementUnit>('m²');
  const [itemPrice, setItemPrice] = useState<number>(650);
  const [itemLengthM, setItemLengthM] = useState<number>(1.0);
  const [itemWidthM, setItemWidthM] = useState<number>(1.0);
  const [laborRate, setLaborRate] = useState<number>(400);
  const [wastePercent, setWastePercent] = useState<number>(0);
  const [selectedBarDiameter, setSelectedBarDiameter] = useState<number>(12);
  const [overheadProfitPercent, setOverheadProfitPercent] = useState<number>(15);
  const [quantityTons, setQuantityTons] = useState<number | undefined>(undefined);

  // 🚜 EXCAVATION & EARTHWORKS SUB-CALCULATOR STATE
  const [earthworksMode, setEarthworksMode] = useState<'mechanical' | 'manual'>('mechanical');
  const [excavatorHireRate, setExcavatorHireRate] = useState<number>(350);
  const [spoilHaulageRate, setSpoilHaulageRate] = useState<number>(300);
  const [laborerDailyWage, setLaborerDailyWage] = useState<number>(5000);
  const [laborerDailyOutput, setLaborerDailyOutput] = useState<number>(15);
  const [handToolsAllowance, setHandToolsAllowance] = useState<number>(150);
  const [manualSpoilDisposal, setManualSpoilDisposal] = useState<number>(200);
  const [soilBulkingPercent, setSoilBulkingPercent] = useState<number>(20);

  // 🧪 CONCRETE MIX SUB-CALCULATOR STATE
  const [concreteMixRatio, setConcreteMixRatio] = useState<'1:2:4' | '1:1.5:3' | '1:3:6' | '1:1:2'>('1:1.5:3');
  const [granitePricePerM3, setGranitePricePerM3] = useState<number>(defaultGranitePrice);
  const [concretePlantAllowance, setConcretePlantAllowance] = useState<number>(4500);

  // 🧪 MORTAR SUB-CALCULATOR STATE
  const [mortarMode, setMortarMode] = useState<'auto' | 'manual'>('auto');
  const [mortarMixRatio, setMortarMixRatio] = useState<'1:4' | '1:3' | '1:6' | 'adhesive'>('1:4');
  const [cementBagPrice, setCementBagPrice] = useState<number>(defaultCementPrice);
  const [sharpSandPricePerM3, setSharpSandPricePerM3] = useState<number>(defaultSandPrice);
  const [manualMortarRate, setManualMortarRate] = useState<number>(3777);

  // Trade type identifiers
  const isConcreteTrade = currentItem.calculatorType === 'concrete';
  const isMortarTrade = currentItem.calculatorType === 'mortar';
  const isTilingTrade = currentItem.calculatorType === 'tiling';
  const isExcavationTrade = currentItem.calculatorType === 'excavation';
  const isReinforcementTrade = currentItem.calculatorType === 'rebar';

  // Synchronize when Section changes (Dropdown 1)
  const handleSectionChange = (sectionId: string) => {
    setSelectedSectionId(sectionId);
    setEditingRecordId(null);
    const targetSec = TRADE_SECTIONS.find(s => s.id === sectionId) || TRADE_SECTIONS[0];
    if (targetSec.items.length > 0) {
      const firstItem = targetSec.items[0];
      setSelectedItemId(firstItem.id);
      applyWorkItemData(firstItem);
    }
  };

  // Pre-populate quantityTons if there's a saved record for the selected item
  useEffect(() => {
    const matched = analyses.find(a => a.itemId === selectedItemId);
    if (matched) {
      setQuantityTons(matched.quantityTons);
    } else {
      setQuantityTons(undefined);
    }
  }, [selectedItemId, analyses]);

  // Synchronize when Work Item changes (Dropdown 2)
  const handleWorkItemChange = (itemId: string) => {
    setSelectedItemId(itemId);
    setEditingRecordId(null);
    const targetItem = currentSection.items.find(i => i.id === itemId);
    if (targetItem) {
      applyWorkItemData(targetItem);
    }
  };

  const applyWorkItemData = (item: TradeWorkItem) => {
    setTitle(`${item.name} Rate Build-Up`);
    setUnit(item.unit);
    setItemPrice(item.defaultPrice);
    setLaborRate(item.defaultLabor);
    setItemLengthM(item.lengthM || 1.0);
    setItemWidthM(item.widthM || 1.0);
    setWastePercent(item.calculatorType === 'excavation' ? 0 : 5);
  };

  // 🧮 1. CONCRETE MIX MATHEMATICAL BUILD-UP
  const calculatedConcreteMaterial = useMemo(() => {
    let cementBags = 8.4;
    let sandM3 = 0.44;
    let graniteM3 = 0.86;

    if (concreteMixRatio === '1:2:4') {
      cementBags = 6.4;
      sandM3 = 0.44;
      graniteM3 = 0.88;
    } else if (concreteMixRatio === '1:3:6') {
      cementBags = 4.4;
      sandM3 = 0.46;
      graniteM3 = 0.92;
    } else if (concreteMixRatio === '1:1:2') {
      cementBags = 11.2;
      sandM3 = 0.42;
      graniteM3 = 0.84;
    }

    const activeCement = cementBagPrice || defaultCementPrice;
    const activeSand = sharpSandPricePerM3 || defaultSandPrice;
    const activeGranite = granitePricePerM3 || defaultGranitePrice;

    const cementCost = Math.round(cementBags * activeCement);
    const sandCost = Math.round(sandM3 * activeSand);
    const graniteCost = Math.round(graniteM3 * activeGranite);
    const baseMaterialCost = cementCost + sandCost + graniteCost;

    return {
      cementBags,
      sandM3,
      graniteM3,
      cementCost,
      sandCost,
      graniteCost,
      baseMaterialCost
    };
  }, [concreteMixRatio, cementBagPrice, sharpSandPricePerM3, granitePricePerM3, defaultCementPrice, defaultSandPrice, defaultGranitePrice]);

  // 🧮 2. EARTHWORKS & TOPSOIL EXCAVATION BUILD-UP
  const derivedManualLaborCost = useMemo(() => {
    return laborerDailyOutput > 0 ? Math.round(laborerDailyWage / laborerDailyOutput) : 333;
  }, [laborerDailyWage, laborerDailyOutput]);

  const calculatedEarthworksMaterial = useMemo(() => {
    if (earthworksMode === 'manual') {
      const baseCost = derivedManualLaborCost + handToolsAllowance + manualSpoilDisposal;
      return Math.round(baseCost * (1 + soilBulkingPercent / 100));
    } else {
      const totalEquipmentAndHaulage = excavatorHireRate + spoilHaulageRate;
      return Math.round(totalEquipmentAndHaulage * (1 + soilBulkingPercent / 100));
    }
  }, [earthworksMode, derivedManualLaborCost, handToolsAllowance, manualSpoilDisposal, excavatorHireRate, spoilHaulageRate, soilBulkingPercent]);

  // 🧮 3. MORTAR / BINDER BUILD-UP
  const calculatedMortarRatePerM2 = useMemo(() => {
    if (mortarMode === 'manual') return manualMortarRate;

    if (isMortarTrade) {
      let cementBagsPerM2 = 0.25;
      let sandM3PerM2 = 0.035;

      if (mortarMixRatio === '1:3') {
        cementBagsPerM2 = 0.30;
        sandM3PerM2 = 0.033;
      } else if (mortarMixRatio === '1:6') {
        cementBagsPerM2 = 0.18;
        sandM3PerM2 = 0.038;
      }

      const cementCost = cementBagsPerM2 * (cementBagPrice || defaultCementPrice);
      const sandCost = sandM3PerM2 * (sharpSandPricePerM3 || defaultSandPrice);
      return Math.round(cementCost + sandCost);
    } else if (isTilingTrade) {
      return 1475;
    }

    return 0;
  }, [mortarMode, isMortarTrade, isTilingTrade, mortarMixRatio, cementBagPrice, sharpSandPricePerM3, manualMortarRate, defaultCementPrice, defaultSandPrice]);

  const coverageArea = calculateMaterialCoverageArea(itemLengthM, itemWidthM);
  const piecesPerM2 = calculateItemsPerUnitArea(itemLengthM, itemWidthM);

  const derivedMatRate = useMemo(() => {
    if (isConcreteTrade) {
      return calculatedConcreteMaterial.baseMaterialCost * (1 + wastePercent / 100);
    }
    if (isExcavationTrade) {
      return calculatedEarthworksMaterial;
    }
    if (isReinforcementTrade) {
      return itemPrice * (1 + wastePercent / 100);
    }
    return itemPrice * piecesPerM2 * (1 + wastePercent / 100);
  }, [isConcreteTrade, isExcavationTrade, isReinforcementTrade, calculatedConcreteMaterial.baseMaterialCost, calculatedEarthworksMaterial, wastePercent, itemPrice, piecesPerM2]);

  const activePlantCost = useMemo(() => {
    if (isConcreteTrade) return concretePlantAllowance;
    if (isMortarTrade || isTilingTrade) return calculatedMortarRatePerM2;
    if (isExcavationTrade) return 0;
    return 0;
  }, [isConcreteTrade, isMortarTrade, isTilingTrade, isExcavationTrade, concretePlantAllowance, calculatedMortarRatePerM2]);

  const netRate = derivedMatRate + (isExcavationTrade && earthworksMode === 'manual' ? 0 : laborRate) + activePlantCost;
  const compositeRate = netRate * (1 + overheadProfitPercent / 100);

  // 🌟 UPSERT SAVE LOGIC (Calls C# Backend API HTTP POST /api/rate-analysis/records over Network tab!)
  const handleSaveRateBuildUp = async () => {
    setSaving(true);
    const targetTitle = title || `${currentItem.name} Rate Build-Up`;
    const targetLabor = (isExcavationTrade && earthworksMode === 'manual') ? derivedManualLaborCost : laborRate;
    const targetBasePrice = isConcreteTrade ? calculatedConcreteMaterial.baseMaterialCost : (isExcavationTrade ? calculatedEarthworksMaterial : itemPrice);
    const targetWaste = isExcavationTrade ? soilBulkingPercent : wastePercent;

    const payload: Partial<RateAnalysisRecordApiDto> = {
      id: editingRecordId || undefined,
      location: selectedLocation,
      sectionId: selectedSectionId,
      itemId: selectedItemId,
      element: currentSection.element,
      unit,
      title: targetTitle,
      rawMaterialBasePrice: targetBasePrice,
      itemLengthM: (isConcreteTrade || isExcavationTrade || isReinforcementTrade) ? 1.0 : itemLengthM,
      itemWidthM: (isConcreteTrade || isExcavationTrade || isReinforcementTrade) ? 1.0 : itemWidthM,
      laborCostPerUnitArea: targetLabor,
      plantCostPerUnitArea: activePlantCost,
      wasteAllowancePercent: targetWaste,
      overheadProfitPercent,
      derivedMaterialRate: derivedMatRate,
      analyzedCompositeRate: compositeRate,
      rebarDiameterMm: isReinforcementTrade ? selectedBarDiameter : undefined,
      rebarWeightFactorKgM: isReinforcementTrade ? (REBAR_WEIGHTS_BS4466.find(w => w.diameter === selectedBarDiameter)?.weight || 0.887) : undefined,
      quantityTons: isReinforcementTrade ? quantityTons : undefined,
      calculationDetailsJson: JSON.stringify({
        earthworksMode,
        concreteMixRatio,
        mortarMixRatio,
        selectedBarDiameter: isReinforcementTrade ? selectedBarDiameter : undefined
      })
    };

    // 1. Call Backend HTTP POST API
    const savedRecord = await saveRateAnalysisRecordApi(payload);

    // 2. Update local state with API response
    if (savedRecord) {
      const mappedNewItem: RateAnalysisItem = {
        id: savedRecord.id,
        itemId: savedRecord.itemId,
        element: savedRecord.element as any,
        unit: savedRecord.unit as any,
        title: savedRecord.title,
        itemPrice: savedRecord.rawMaterialBasePrice,
        itemLengthM: savedRecord.itemLengthM,
        itemWidthM: savedRecord.itemWidthM,
        laborCostPerUnitArea: savedRecord.laborCostPerUnitArea,
        plantCostPerUnitArea: savedRecord.plantCostPerUnitArea,
        wasteAllowancePercent: savedRecord.wasteAllowancePercent,
        analyzedMaterialRate: savedRecord.derivedMaterialRate,
        analyzedCompositeRate: savedRecord.analyzedCompositeRate,
        rebarDiameterMm: savedRecord.rebarDiameterMm,
        rebarWeightFactorKgM: savedRecord.rebarWeightFactorKgM,
        quantityTons: savedRecord.quantityTons
      };

      setAnalyses(prev => {
        const existingIndex = prev.findIndex(item => item.id === savedRecord.id || item.title.toLowerCase() === targetTitle.toLowerCase());
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = mappedNewItem;
          return updated;
        } else {
          return [mappedNewItem, ...prev];
        }
      });
    } else {
      // Local fallback if backend API is unreachable
      setAnalyses(prev => {
        const existingIndex = prev.findIndex(item => item.id === editingRecordId || item.title.toLowerCase() === targetTitle.toLowerCase());
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            element: currentSection.element,
            unit,
            title: targetTitle,
            itemPrice: targetBasePrice,
            itemLengthM: (isConcreteTrade || isExcavationTrade || isReinforcementTrade) ? 1.0 : itemLengthM,
            itemWidthM: (isConcreteTrade || isExcavationTrade || isReinforcementTrade) ? 1.0 : itemWidthM,
            laborCostPerUnitArea: targetLabor,
            plantCostPerUnitArea: activePlantCost,
            wasteAllowancePercent: targetWaste,
            analyzedMaterialRate: derivedMatRate,
            analyzedCompositeRate: compositeRate,
            rebarDiameterMm: isReinforcementTrade ? selectedBarDiameter : undefined,
            rebarWeightFactorKgM: isReinforcementTrade ? (REBAR_WEIGHTS_BS4466.find(w => w.diameter === selectedBarDiameter)?.weight || 0.887) : undefined,
            quantityTons: isReinforcementTrade ? quantityTons : undefined
          };
          return updated;
        } else {
          const newItem: RateAnalysisItem = {
            id: 'ra-' + Date.now(),
            itemId: selectedItemId,
            element: currentSection.element,
            unit,
            title: targetTitle,
            itemPrice: targetBasePrice,
            itemLengthM: (isConcreteTrade || isExcavationTrade || isReinforcementTrade) ? 1.0 : itemLengthM,
            itemWidthM: (isConcreteTrade || isExcavationTrade || isReinforcementTrade) ? 1.0 : itemWidthM,
            laborCostPerUnitArea: targetLabor,
            plantCostPerUnitArea: activePlantCost,
            wasteAllowancePercent: targetWaste,
            analyzedMaterialRate: derivedMatRate,
            analyzedCompositeRate: compositeRate,
            rebarDiameterMm: isReinforcementTrade ? selectedBarDiameter : undefined,
            rebarWeightFactorKgM: isReinforcementTrade ? (REBAR_WEIGHTS_BS4466.find(w => w.diameter === selectedBarDiameter)?.weight || 0.887) : undefined,
            quantityTons: isReinforcementTrade ? quantityTons : undefined
          };
          return [newItem, ...prev];
        }
      });
    }

    setSaving(false);
    setEditingRecordId(null);
  };

  // LOAD RATE RECORD FOR CORRECTIONS & EDITING
  const handleEditRateRecord = (item: RateAnalysisItem) => {
    setEditingRecordId(item.id);
    setTitle(item.title);
    setUnit(item.unit);
    setItemPrice(item.itemPrice);
    setLaborRate(item.laborCostPerUnitArea);
    setWastePercent(item.wasteAllowancePercent);
    
    // Set rebar properties or standard dimensions
    const isRebar = item.element === 'Steelwork' || item.unit === 'ton' || item.unit === 'kg' || item.rebarDiameterMm !== undefined;
    if (isRebar && item.rebarDiameterMm) {
      setSelectedBarDiameter(item.rebarDiameterMm);
      setQuantityTons(item.quantityTons);
    } else {
      setItemLengthM(item.itemLengthM || 1.0);
      setItemWidthM(item.itemWidthM || 1.0);
      setQuantityTons(undefined);
    }

    // Scroll smoothly to upper sub-calculator card
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  // DELETE RATE RECORD
  const handleDeleteRateRecord = async (id: string) => {
    await deleteRateAnalysisRecordApi(id);
    setAnalyses(prev => prev.filter(item => item.id !== id));
    if (editingRecordId === id) setEditingRecordId(null);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 font-sans duration-200">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>

          <h1 className="text-3xl font-black text-white mt-1 tracking-tight">Enterprise Rate Analysis & Pricing Module</h1>
          <p className="mt-1 text-xs text-white/40 max-w-3xl">
            Select any Trade Section and Work Item to load specialized Quantity Surveying rate build-ups with location-scoped database persistence & network sync.
          </p>
        </div>

        {/* 📍 LOCATION SELECTOR & SCOPE BADGE */}
        <div className="flex items-center space-x-2 bg-surface-card p-2 rounded-2xl border border-surface-edge/30 shadow-sm shrink-0">
          <MapPin className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-bold text-white/70">Active QS Location:</span>
          <select 
            value={selectedLocation} 
            onChange={(e) => setSelectedLocation(e.target.value)} 
            className="input-field py-1 text-xs font-black text-emerald-800 bg-emerald-500/10 border-emerald-500/30 rounded-xl"
          >
            <option value="Lagos, Nigeria">Lagos, Nigeria (Baseline)</option>
            <option value="Abuja, Nigeria">Abuja, FCT (+8% Haulage)</option>
            <option value="Port Harcourt, Rivers">Port Harcourt (+12% Logistics)</option>
          </select>
        </div>
      </div>

      {isOffline && (
        <div className="p-4 bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-bold rounded-2xl flex items-center space-x-2">
          <span>⚠️ Network Offline: Displaying read-only local cached data. Please check your backend connection.</span>
        </div>
      )}

      {/* RATE BUILD-UP CALCULATOR CARD */}
      <div className="bg-surface-card p-6 md:p-8 rounded-3xl border border-surface-edge/30 shadow-sm space-y-6">
        
        {/* 🌟 CASCADING DROPDOWNS HEADER BAR */}
        <div className="bg-surface-dark text-white p-5 rounded-2xl border border-slate-800 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <ListFilter className="w-5 h-5 text-emerald-400" />
              <h2 className="text-sm font-extrabold text-white uppercase tracking-wider">
                Trade Section & Specific Work Item Cascading Selector
              </h2>
            </div>

            {editingRecordId && (
              <span className="text-xs font-extrabold px-3 py-1 bg-brand-500/15 text-brand-300 border border-brand-500/40 rounded-xl flex items-center space-x-1">
                <Edit3 className="w-3.5 h-3.5" />
                <span>Editing Saved Rate Build-Up</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* DROPDOWN 1: TRADE SECTION */}
            <div>
              <label className="block text-xs font-extrabold text-slate-300 mb-1.5 uppercase tracking-wider">
                1. Select Trade Section / Category *
              </label>
              <select 
                value={selectedSectionId} 
                onChange={(e) => handleSectionChange(e.target.value)} 
                className="input-field bg-surface-dark/80 text-white border-slate-700 font-bold text-xs focus:ring-emerald-500"
              >
                {TRADE_SECTIONS.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.name} ({sec.items.length} items)
                  </option>
                ))}
              </select>
            </div>

            {/* DROPDOWN 2: WORK ITEM UNDER SECTION */}
            <div>
              <label className="block text-xs font-extrabold text-emerald-400 mb-1.5 uppercase tracking-wider">
                2. Select Specific Work Item under Section *
              </label>
              <select 
                value={selectedItemId} 
                onChange={(e) => handleWorkItemChange(e.target.value)} 
                className="input-field bg-surface-dark/80 text-white border-emerald-500 font-bold text-xs focus:ring-emerald-500"
              >
                {currentSection.items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} [{item.unit}]
                  </option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* Inputs Grid Header */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          
          <div>
            <label className="block text-xs font-bold text-white/70 mb-1">Analysis Title</label>
            <input 
              type="text" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              className="input-field font-bold text-xs" 
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/70 mb-1">Active Section & Element</label>
            <input 
              type="text" 
              disabled 
              value={`${currentSection.name}`} 
              className="input-field font-bold text-xs bg-surface-dark/60 text-white/50 border-surface-edge/30" 
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/70 mb-1">Target Measurement Unit</label>
            <select 
              value={unit} 
              onChange={(e) => setUnit(e.target.value as MeasurementUnit)} 
              className="input-field font-bold text-brand-300 bg-brand-500/10/40 text-xs"
            >
              <option value="m²">Square Meter [m²]</option>
              <option value="m³">Cubic Meter [m³]</option>
              <option value="m">Linear Meter [m]</option>
              <option value="nr">Number [nr]</option>
              <option value="kg">Kilogram [kg]</option>
              <option value="ton">Tonne [ton]</option>
              <option value="sum">Lump Sum [sum]</option>
            </select>
          </div>

          {!isConcreteTrade && !isExcavationTrade && (
            <>
              {/* Item Purchase Price */}
              <div className="bg-surface-dark/40 p-4 rounded-2xl border border-surface-edge/30">
                <label className="block text-xs font-bold text-white/70 mb-1">Material Base Price per Unit ({selectedLocation})</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                  <input 
                    type="number" 
                    step="10" 
                    value={itemPrice} 
                    onChange={(e) => setItemPrice(parseFloat(e.target.value) || 0)} 
                    className="input-field pl-7 font-black text-white text-sm" 
                  />
                </div>
                <span className="text-[10px] text-white/40 mt-1 block">Purchase price per piece/unit</span>
              </div>

              {isReinforcementTrade ? (
                <div className="sm:col-span-2 bg-surface-dark/40 p-4 rounded-2xl border border-surface-edge/30">
                  <label className="block text-xs font-bold text-white/70 mb-1">Bar Size / Diameter (mm)</label>
                  <select
                    value={selectedBarDiameter}
                    onChange={(e) => setSelectedBarDiameter(parseInt(e.target.value) || 12)}
                    className="input-field font-bold text-brand-300 bg-brand-500/10 text-xs"
                  >
                    {REBAR_WEIGHTS_BS4466.map((w) => (
                      <option key={w.diameter} value={w.diameter}>
                        {w.diameter} mm ({w.weight} kg/m)
                      </option>
                    ))}
                  </select>
                  <span className="text-[10px] text-white/40 mt-1 block">Standard weight factor (BS 4466) lookup</span>
                </div>
              ) : (
                <>
                  {/* Item Length */}
                  <div className="bg-surface-dark/40 p-4 rounded-2xl border border-surface-edge/30">
                    <label className="block text-xs font-bold text-white/70 mb-1">Material Length (m)</label>
                    <input 
                      type="number" 
                      step="0.001" 
                      value={itemLengthM} 
                      onChange={(e) => setItemLengthM(parseFloat(e.target.value) || 0)} 
                      className="input-field font-bold text-white text-xs" 
                    />
                    <span className="text-[10px] text-white/40 mt-1 block">Length dimension in meters</span>
                  </div>

                  {/* Item Width */}
                  <div className="bg-surface-dark/40 p-4 rounded-2xl border border-surface-edge/30">
                    <label className="block text-xs font-bold text-white/70 mb-1">Material Height / Width (m)</label>
                    <input 
                      type="number" 
                      step="0.001" 
                      value={itemWidthM} 
                      onChange={(e) => setItemWidthM(parseFloat(e.target.value) || 0)} 
                      className="input-field font-bold text-white text-xs" 
                    />
                    <span className="text-[10px] text-white/40 mt-1 block">Height/Width dimension in meters</span>
                  </div>
                </>
              )}
            </>
          )}

          {isConcreteTrade && (
            <div className="sm:col-span-3 bg-gradient-to-r from-blue-900 to-slate-900 text-white p-4 rounded-2xl border border-blue-700/50 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black text-blue-300 uppercase tracking-wider flex items-center space-x-1.5">
                  <Box className="w-4 h-4 text-emerald-400" />
                  <span>Constituent Materials Rate Build-Up Mode (Per 1 m³ Wet Concrete in {selectedLocation})</span>
                </span>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Raw material price per m³ is mathematically derived below from <strong>Cement + Sharp Sand + Granite Aggregates</strong> mix ratio quantities.
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] text-white/30 uppercase font-bold block">Raw Material Base Cost</span>
                <span className="text-xl font-black text-emerald-400 font-mono">₦{calculatedConcreteMaterial.baseMaterialCost.toLocaleString()} / m³</span>
              </div>
            </div>
          )}

          {isExcavationTrade && (
            <div className="sm:col-span-3 bg-gradient-to-r from-brand-950 via-slate-900 to-slate-950 text-white p-4 rounded-2xl border border-brand-800/60 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black text-brand-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <Shovel className="w-4 h-4 text-brand-400" />
                  <span>Topsoil Stripping & Earthworks Mode ({earthworksMode === 'mechanical' ? 'Machinery Hire' : 'Manual Labor Gang'}) — {selectedLocation}</span>
                </span>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  {earthworksMode === 'mechanical' 
                    ? 'Derived below from Bulldozer/Excavator Machinery Hire + Spoil Haulage & Carting Away fees.'
                    : 'Derived below from Laborer Daily Wage / Daily Clearing Output + Hand Tools & Disposal allowances.'}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] text-white/30 uppercase font-bold block">Derived Earthworks Base Cost</span>
                <span className="text-xl font-black text-brand-400 font-mono">₦{calculatedEarthworksMaterial.toLocaleString()} / {unit}</span>
              </div>
            </div>
          )}

          {/* Labor Rate */}
          {!(isExcavationTrade && earthworksMode === 'manual') && (
            <div className="bg-surface-dark/40 p-4 rounded-2xl border border-surface-edge/30">
              <label className="block text-xs font-bold text-white/70 mb-1">
                {isExcavationTrade ? 'Operator & Banksman Fee' : 'Laying / Installation Labor'} (per {unit})
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                <input 
                  type="number" 
                  step="50" 
                  value={laborRate} 
                  onChange={(e) => setLaborRate(parseFloat(e.target.value) || 0)} 
                  className="input-field pl-7 font-bold text-white/90 text-xs" 
                />
              </div>
              <span className="text-[10px] text-white/40 mt-1 block">Artisan / Operator fee per {unit}</span>
            </div>
          )}

          {/* Material Waste Allowance */}
          <div className="bg-surface-dark/40 p-4 rounded-2xl border border-surface-edge/30">
            <label className="block text-xs font-bold text-white/70 mb-1">
              {isExcavationTrade ? 'Soil Bulking Factor (%)' : 'Material Waste Allowance (%)'}
            </label>
            <input 
              type="number" 
              step="1" 
              value={isExcavationTrade ? soilBulkingPercent : wastePercent} 
              onChange={(e) => {
                const val = parseFloat(e.target.value) || 0;
                if (isExcavationTrade) {
                  setSoilBulkingPercent(val);
                } else {
                  setWastePercent(val);
                }
              }} 
              className="input-field font-bold text-brand-400 text-center text-xs" 
            />
            <span className="text-[10px] text-brand-300 mt-1 block">
              {isExcavationTrade ? 'Topsoil volume expansion allowance' : 'Handling & spillage waste. Set to 0% if waste is already accounted for in Taking-Off.'}
            </span>
          </div>

          {/* Contractor's Overhead & Profit Margin */}
          <div className="bg-surface-dark/40 p-4 rounded-2xl border border-surface-edge/30">
            <label className="block text-xs font-bold text-white/70 mb-1">Contractor Overhead & Profit (%)</label>
            <input 
              type="number" 
              step="1" 
              value={overheadProfitPercent} 
              onChange={(e) => setOverheadProfitPercent(parseFloat(e.target.value) || 0)} 
              className="input-field font-bold text-brand-300 text-center text-xs" 
            />
            <span className="text-[10px] text-brand-600 mt-1 block">Site overhead & profit margin</span>
          </div>

        </div>

        {/* 🚜 1. TOPSOIL STRIPPING & EARTHWORKS EXCAVATION SUB-CALCULATOR */}
        {isExcavationTrade && (
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-brand-950 p-6 rounded-2xl text-white space-y-4 border border-brand-800/60 shadow-lg font-sans">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-2">
              <div className="flex items-center space-x-2">
                <Shovel className="w-5 h-5 text-brand-400" />
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">
                  Topsoil Stripping & Earthworks Execution Sub-Calculator
                </h3>
              </div>

              {/* Mode Switcher: Mechanical vs Manual */}
              <div className="flex items-center space-x-2 bg-surface-dark/80/90 p-1 rounded-xl border border-slate-700 text-xs">
                <button
                  type="button"
                  onClick={() => setEarthworksMode('mechanical')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center space-x-1 ${
                    earthworksMode === 'mechanical' ? 'bg-brand-500/100 text-slate-950 shadow-sm' : 'text-white/30 hover:text-white'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>🚜 Mechanical / Machinery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEarthworksMode('manual')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center space-x-1 ${
                    earthworksMode === 'manual' ? 'bg-emerald-500/100 text-white shadow-sm' : 'text-white/30 hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>🪓 Manual Labor Gang</span>
                </button>
              </div>
            </div>

            {earthworksMode === 'mechanical' ? (
              /* MECHANICAL MACHINERY MODE */
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {/* Excavator / Bulldozer Hire Rate */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Bulldozer / Excavator Hire Rate per {unit}</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                      <input 
                        type="number" 
                        step="50" 
                        value={excavatorHireRate}
                        onChange={(e) => setExcavatorHireRate(parseFloat(e.target.value) || 0)}
                        className="input-field pl-7 bg-surface-dark/80 text-white border-slate-700 font-bold text-xs" 
                      />
                    </div>
                    <span className="text-[10px] text-white/30 mt-1 block">Plant hire & fuel cost per {unit}</span>
                  </div>

                  {/* Spoil Haulage & Carting Away Rate */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Spoil Haulage & Carting Away Fee per {unit}</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                      <input 
                        type="number" 
                        step="50" 
                        value={spoilHaulageRate}
                        onChange={(e) => setSpoilHaulageRate(parseFloat(e.target.value) || 0)}
                        className="input-field pl-7 bg-surface-dark/80 text-white border-slate-700 font-bold text-xs" 
                      />
                    </div>
                    <span className="text-[10px] text-white/30 mt-1 block">Tipper truck haulage to municipal dump</span>
                  </div>

                  {/* Soil Bulking Factor */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Soil Bulking Factor (%)</label>
                    <input 
                      type="number" 
                      step="1" 
                      value={soilBulkingPercent}
                      onChange={(e) => setSoilBulkingPercent(parseFloat(e.target.value) || 0)}
                      className="input-field bg-surface-dark/80 text-white border-slate-700 font-bold text-xs text-center" 
                    />
                    <span className="text-[10px] text-brand-400 mt-1 block">Volume expansion of stripped topsoil</span>
                  </div>

                </div>

                {/* Earthworks Mechanical Breakdown Callout */}
                <div className="p-4 bg-surface-dark/80/90 rounded-xl text-xs text-slate-200 border border-slate-700/80 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                    <span className="text-brand-400 font-extrabold text-xs uppercase tracking-wider flex items-center space-x-1.5">
                      <Truck className="w-4 h-4 text-brand-400" />
                      <span>Mechanical Earthworks Breakdown ({currentItem.name})</span>
                    </span>
                    <span className="text-[11px] text-slate-300 font-mono">
                      Equipment + Haulage Base = <strong>₦{(excavatorHireRate + spoilHaulageRate).toLocaleString()} / {unit}</strong>
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-[11px]">
                    <div className="p-2.5 bg-surface-dark/80 rounded-lg border border-slate-700">
                      <span className="text-white/30 block font-sans text-[10px] font-bold uppercase">1. Plant Machinery Hire Cost</span>
                      <span className="text-white font-black text-xs">₦{excavatorHireRate.toLocaleString()} / {unit}</span>
                      <span className="text-brand-400 block text-[10px] font-sans font-bold">Bulldozer / Excavator stripping fee</span>
                    </div>

                    <div className="p-2.5 bg-surface-dark/80 rounded-lg border border-slate-700">
                      <span className="text-white/30 block font-sans text-[10px] font-bold uppercase">2. Spoil Carting Away & Disposal</span>
                      <span className="text-white font-black text-xs">₦{spoilHaulageRate.toLocaleString()} / {unit}</span>
                      <span className="text-brand-400 block text-[10px] font-sans font-bold">Tipper lorry haulage fee</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-300 font-sans">
                      Derived Earthworks Base Rate (with +{soilBulkingPercent}% soil bulking) = (₦{excavatorHireRate} + ₦{spoilHaulageRate}) × (1 + {soilBulkingPercent}%)
                    </span>
                    <span className="text-sm font-black text-brand-400 font-mono">
                      = ₦{calculatedEarthworksMaterial.toLocaleString()} / {unit}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* MANUAL LABOR GANG MODE */
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  
                  {/* Laborer Daily Wage */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Laborer Daily Wage (₦/day)</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                      <input 
                        type="number" 
                        step="500" 
                        value={laborerDailyWage}
                        onChange={(e) => setLaborerDailyWage(parseFloat(e.target.value) || 0)}
                        className="input-field pl-7 bg-surface-dark/80 text-white border-slate-700 font-bold text-xs" 
                      />
                    </div>
                    <span className="text-[10px] text-white/30 mt-1 block">Daily wage per laborer</span>
                  </div>

                  {/* Laborer Daily Clearing Output */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Daily Output per Worker ({unit}/day)</label>
                    <input 
                      type="number" 
                      step="1" 
                      value={laborerDailyOutput}
                      onChange={(e) => setLaborerDailyOutput(parseFloat(e.target.value) || 1)}
                      className="input-field bg-surface-dark/80 text-white border-slate-700 font-bold text-xs text-center" 
                    />
                    <span className="text-[10px] text-white/30 mt-1 block">{unit} cleared per worker daily</span>
                  </div>

                  {/* Hand Tools Allowance */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Hand Tools & Wheelbarrow Hire (per {unit})</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                      <input 
                        type="number" 
                        step="10" 
                        value={handToolsAllowance}
                        onChange={(e) => setHandToolsAllowance(parseFloat(e.target.value) || 0)}
                        className="input-field pl-7 bg-surface-dark/80 text-white border-slate-700 font-bold text-xs" 
                      />
                    </div>
                    <span className="text-[10px] text-white/30 mt-1 block">Shovel, pickaxe, wheelbarrow fee</span>
                  </div>

                  {/* Manual Spoil Disposal */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Manual Spoil Wheelbarrowing (per {unit})</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                      <input 
                        type="number" 
                        step="10" 
                        value={manualSpoilDisposal}
                        onChange={(e) => setManualSpoilDisposal(parseFloat(e.target.value) || 0)}
                        className="input-field pl-7 bg-surface-dark/80 text-white border-slate-700 font-bold text-xs" 
                      />
                    </div>
                    <span className="text-[10px] text-white/30 mt-1 block">Wheelbarrowing spoil to heap</span>
                  </div>

                </div>

                {/* Manual Earthworks Breakdown Callout */}
                <div className="p-4 bg-surface-dark/80/90 rounded-xl text-xs text-slate-200 border border-slate-700/80 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                    <span className="text-emerald-400 font-extrabold text-xs uppercase tracking-wider flex items-center space-x-1.5">
                      <Users className="w-4 h-4 text-emerald-400" />
                      <span>Manual Labor Earthworks Breakdown ({currentItem.name})</span>
                    </span>
                    <span className="text-[11px] text-slate-300 font-mono">
                      Derived Manual Labor Rate = ₦{laborerDailyWage.toLocaleString()} ÷ {laborerDailyOutput} {unit} = <strong>₦{derivedManualLaborCost.toLocaleString()} / {unit}</strong>
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[11px]">
                    <div className="p-2.5 bg-surface-dark/80 rounded-lg border border-slate-700">
                      <span className="text-white/30 block font-sans text-[10px] font-bold uppercase">1. Manual Stripping Labor</span>
                      <span className="text-white font-black text-xs">₦{derivedManualLaborCost.toLocaleString()} / {unit}</span>
                      <span className="text-emerald-400 block text-[10px] font-sans font-bold">From ₦{laborerDailyWage}/day ÷ {laborerDailyOutput} {unit}</span>
                    </div>

                    <div className="p-2.5 bg-surface-dark/80 rounded-lg border border-slate-700">
                      <span className="text-white/30 block font-sans text-[10px] font-bold uppercase">2. Hand Tools & Wheelbarrow</span>
                      <span className="text-white font-black text-xs">₦{handToolsAllowance.toLocaleString()} / {unit}</span>
                      <span className="text-emerald-400 block text-[10px] font-sans font-bold">Shovel, pickaxe & headpan wear</span>
                    </div>

                    <div className="p-2.5 bg-surface-dark/80 rounded-lg border border-slate-700">
                      <span className="text-white/30 block font-sans text-[10px] font-bold uppercase">3. Manual Spoil Stockpiling</span>
                      <span className="text-white font-black text-xs">₦{manualSpoilDisposal.toLocaleString()} / {unit}</span>
                      <span className="text-emerald-400 block text-[10px] font-sans font-bold">Wheelbarrowing spoil to heap</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-300 font-sans">
                      Derived Manual Earthworks Base Rate (with +{soilBulkingPercent}% soil bulking) = (₦{derivedManualLaborCost} + ₦{handToolsAllowance} + ₦{manualSpoilDisposal}) × (1 + {soilBulkingPercent}%)
                    </span>
                    <span className="text-sm font-black text-emerald-400 font-mono">
                      = ₦{calculatedEarthworksMaterial.toLocaleString()} / {unit}
                    </span>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* 🌟 2. CONCRETE MIX BUILD-UP SUB-CALCULATOR */}
        {isConcreteTrade && (
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 p-6 rounded-2xl text-white space-y-4 border border-blue-800/60 shadow-lg font-sans">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-2">
              <div className="flex items-center space-x-2">
                <Layers3 className="w-5 h-5 text-emerald-400" />
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">
                  Concrete Mix Constituents Build-Up Sub-Calculator (Cement + Sharp Sand + Granite)
                </h3>
              </div>
              <span className="text-[10px] px-2.5 py-1 bg-emerald-500/15 text-emerald-300 font-extrabold rounded-lg border border-emerald-500/30">
                QS Standard Mix Design Formulas (1 m³)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              
              {/* Mix Ratio Selector */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Concrete Nominal Mix Ratio</label>
                <select 
                  value={concreteMixRatio}
                  onChange={(e) => setConcreteMixRatio(e.target.value as any)}
                  className="input-field bg-surface-dark/80 text-white border-slate-700 font-bold text-xs"
                >
                  <option value="1:1.5:3">1:1.5:3 Mix (Grade 25 High-Strength Structural Concrete)</option>
                  <option value="1:2:4">1:2:4 Mix (Grade 20 Structural Reinforced Concrete)</option>
                  <option value="1:3:6">1:3:6 Mix (Grade 15 Mass Concrete / Blinding)</option>
                  <option value="1:1:2">1:1:2 Mix (Grade 30 Heavy Structural Concrete)</option>
                </select>
              </div>

              {/* Cement Bag Price */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Cement Price per 50kg Bag ({selectedLocation})</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                  <input 
                    type="number" 
                    step="100" 
                    value={cementBagPrice}
                    onChange={(e) => setCementBagPrice(parseFloat(e.target.value) || 0)}
                    className="input-field pl-7 bg-surface-dark/80 text-white border-slate-700 font-bold text-xs" 
                  />
                </div>
              </div>

              {/* Sharp Sand Price */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Sharp Sand Price per m³</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                  <input 
                    type="number" 
                    step="500" 
                    value={sharpSandPricePerM3}
                    onChange={(e) => setSharpSandPricePerM3(parseFloat(e.target.value) || 0)}
                    className="input-field pl-7 bg-surface-dark/80 text-white border-slate-700 font-bold text-xs" 
                  />
                </div>
              </div>

              {/* Granite Aggregate Price */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Granite / Aggregate Price per m³</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                  <input 
                    type="number" 
                    step="500" 
                    value={granitePricePerM3}
                    onChange={(e) => setGranitePricePerM3(parseFloat(e.target.value) || 0)}
                    className="input-field pl-7 bg-surface-dark/80 text-white border-slate-700 font-bold text-xs" 
                  />
                </div>
              </div>

            </div>

            {/* Detailed QS Constituent Cost Breakdown Callout */}
            <div className="p-4 bg-surface-dark/80/90 rounded-xl text-xs text-slate-200 border border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                <span className="text-emerald-400 font-extrabold text-xs uppercase tracking-wider">
                  1 m³ Concrete Mix Constituent Quantities ({concreteMixRatio} Mix Ratio)
                </span>
                <span className="text-[11px] text-white/30 font-mono">
                  Mixer & Vibrator Plant Allowance: <strong>₦{concretePlantAllowance.toLocaleString()} / m³</strong>
                </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[11px]">
                <div className="p-2.5 bg-surface-dark/80 rounded-lg border border-slate-700">
                  <span className="text-white/30 block font-sans text-[10px] font-bold uppercase">1. Cement Requirement</span>
                  <span className="text-white font-black text-xs">{calculatedConcreteMaterial.cementBags} bags</span>
                  <span className="text-emerald-400 block text-[10px] font-sans font-bold">@ ₦{cementBagPrice.toLocaleString()}/bag = ₦{calculatedConcreteMaterial.cementCost.toLocaleString()}</span>
                </div>

                <div className="p-2.5 bg-surface-dark/80 rounded-lg border border-slate-700">
                  <span className="text-white/30 block font-sans text-[10px] font-bold uppercase">2. Sharp Sand Volume</span>
                  <span className="text-white font-black text-xs">{calculatedConcreteMaterial.sandM3} m³</span>
                  <span className="text-emerald-400 block text-[10px] font-sans font-bold">@ ₦{sharpSandPricePerM3.toLocaleString()}/m³ = ₦{calculatedConcreteMaterial.sandCost.toLocaleString()}</span>
                </div>

                <div className="p-2.5 bg-surface-dark/80 rounded-lg border border-slate-700">
                  <span className="text-white/30 block font-sans text-[10px] font-bold uppercase">3. Coarse Granite Volume</span>
                  <span className="text-white font-black text-xs">{calculatedConcreteMaterial.graniteM3} m³</span>
                  <span className="text-emerald-400 block text-[10px] font-sans font-bold">@ ₦{granitePricePerM3.toLocaleString()}/m³ = ₦{calculatedConcreteMaterial.graniteCost.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-300 font-sans">
                  Total Base Material Cost = Cement (₦{calculatedConcreteMaterial.cementCost.toLocaleString()}) + Sand (₦{calculatedConcreteMaterial.sandCost.toLocaleString()}) + Granite (₦{calculatedConcreteMaterial.graniteCost.toLocaleString()})
                </span>
                <span className="text-sm font-black text-emerald-400 font-mono">
                  = ₦{calculatedConcreteMaterial.baseMaterialCost.toLocaleString()} / m³
                </span>
              </div>
            </div>

          </div>
        )}

        {/* 🌟 3. MORTAR & BINDER BUILD-UP SUB-CALCULATOR */}
        {(isMortarTrade || isTilingTrade) && (
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-brand-950 p-6 rounded-2xl text-white space-y-4 border border-slate-800 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-2">
              <div className="flex items-center space-x-2">
                <Sliders className="w-5 h-5 text-emerald-400" />
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">
                  Mortar & Binder Allowance Sub-Calculator
                </h3>
              </div>
              
              {/* Mode Switcher */}
              <div className="flex items-center space-x-2 bg-surface-dark/80/80 p-1 rounded-xl border border-slate-700 text-xs">
                <button
                  type="button"
                  onClick={() => setMortarMode('auto')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all ${
                    mortarMode === 'auto' ? 'bg-emerald-500/100 text-white shadow-sm' : 'text-white/30 hover:text-white'
                  }`}
                >
                  ⚡ Auto QS Mix Ratio Formula
                </button>
                <button
                  type="button"
                  onClick={() => setMortarMode('manual')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all ${
                    mortarMode === 'manual' ? 'bg-brand-600 text-white shadow-sm' : 'text-white/30 hover:text-white'
                  }`}
                >
                  ✏️ Direct Override Input
                </button>
              </div>
            </div>

            {mortarMode === 'auto' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {/* Mix Ratio Selector */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Mortar Mix Ratio</label>
                    <select 
                      value={mortarMixRatio}
                      onChange={(e) => setMortarMixRatio(e.target.value as any)}
                      className="input-field bg-surface-dark/80 text-white border-slate-700 font-bold text-xs"
                    >
                      <option value="1:4">1:4 Cement:Sand Mortar (Standard Blockwork/Plastering)</option>
                      <option value="1:3">1:3 Cement:Sand Mortar (Structural Masonry / Screeding)</option>
                      <option value="1:6">1:6 Cement:Sand Mortar (Internal 6" Blockwork)</option>
                      <option value="adhesive">Tile Adhesive & Grout (Tiling & Finishes)</option>
                    </select>
                  </div>

                  {/* Cement Bag Price */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Cement Price per 50kg Bag ({selectedLocation})</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                      <input 
                        type="number" 
                        step="100" 
                        value={cementBagPrice}
                        onChange={(e) => setCementBagPrice(parseFloat(e.target.value) || 0)}
                        className="input-field pl-7 bg-surface-dark/80 text-white border-slate-700 font-bold text-xs" 
                      />
                    </div>
                  </div>

                  {/* Sharp Sand Price */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Sharp Sand Price per m³</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                      <input 
                        type="number" 
                        step="500" 
                        value={sharpSandPricePerM3}
                        onChange={(e) => setSharpSandPricePerM3(parseFloat(e.target.value) || 0)}
                        className="input-field pl-7 bg-surface-dark/80 text-white border-slate-700 font-bold text-xs" 
                      />
                    </div>
                  </div>

                </div>

                {/* Formula Explanation Callout */}
                <div className="p-3 bg-surface-dark/80/80 rounded-xl text-xs text-slate-300 flex items-center justify-between border border-slate-700/60 font-mono">
                  <div>
                    <span className="text-emerald-400 font-bold block">Formula Breakdown ({currentItem.name} - {mortarMixRatio} Mix Ratio):</span>
                    {isMortarTrade ? (
                      <span className="text-[11px]">
                        1 m² area requires ~0.0225 m³ wet mortar $\rightarrow$ <strong>0.25 bags Cement</strong> (₦{(0.25 * (cementBagPrice || defaultCementPrice)).toFixed(0)}) + <strong>0.035 m³ Sand</strong> (₦{(0.035 * (sharpSandPricePerM3 || defaultSandPrice)).toFixed(0)}).
                      </span>
                    ) : (
                      <span className="text-[11px]">
                        1 m² area requires ~0.25 bags Tile Adhesive (₦1,125) + Tile Grout & Spacers (₦350).
                      </span>
                    )}
                  </div>
                  <div className="text-right pl-4">
                    <span className="text-[10px] text-white/30 block font-sans uppercase font-bold">Derived Mortar Cost</span>
                    <span className="text-lg font-black text-emerald-400 font-sans">₦{calculatedMortarRatePerM2.toLocaleString()} / {unit}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Manual Mortar / Plant Rate Override (per {unit})</label>
                <div className="relative w-64">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30 font-bold text-xs">₦</span>
                  <input 
                    type="number" 
                    step="100" 
                    value={manualMortarRate}
                    onChange={(e) => setManualMortarRate(parseFloat(e.target.value) || 0)}
                    className="input-field pl-7 bg-surface-dark/80 text-white border-slate-700 font-bold text-sm" 
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Coverage Calculation Summary & Final Composite Rate */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 text-white p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl border border-emerald-900/50">
          <div className="space-y-3 flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Full Quantity Surveying Unit Rate Build-Up Equation ({selectedLocation})</span>
              </span>
              
              {isReinforcementTrade && (
                <div className="flex items-center space-x-2 bg-slate-950/60 py-1.5 px-3 rounded-xl border border-slate-800/80">
                  <span className="text-[10px] text-white/50 font-bold uppercase tracking-wider">Est. Quantity (tons):</span>
                  <input
                    type="number"
                    step="0.0001"
                    min="0"
                    value={quantityTons !== undefined ? quantityTons : ''}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setQuantityTons(isNaN(val) ? undefined : val);
                    }}
                    className="w-24 input-field bg-slate-950 text-white font-mono font-bold text-xs py-1 px-2 rounded border-slate-800 focus:ring-emerald-500"
                    placeholder="0.0000"
                  />
                </div>
              )}
            </div>

            <div className="text-xs text-slate-300 font-mono space-y-1">
              {isReinforcementTrade ? (
                <div>
                  <span>Bar Ø{selectedBarDiameter}mm ({(REBAR_WEIGHTS_BS4466.find(w => w.diameter === selectedBarDiameter)?.weight || 0.887)} kg/m) | </span>
                  <span>Mat (+{wastePercent}% waste): <strong>₦{derivedMatRate.toFixed(2)}</strong> | </span>
                  <span>Labor: <strong>₦{laborRate.toFixed(2)}</strong> | </span>
                  <span>Net: <strong>₦{netRate.toFixed(2)}</strong> | </span>
                  <span>+{overheadProfitPercent}% Profit: <strong>₦{(compositeRate - netRate).toFixed(2)}</strong> | </span>
                  <span>Rate: <strong>₦{compositeRate.toFixed(2)}/{unit}</strong></span>
                </div>
              ) : (
                <div>
                  <span>Mat (+{isExcavationTrade ? soilBulkingPercent : wastePercent}% {isExcavationTrade ? 'bulking' : 'waste'}): <strong>₦{derivedMatRate.toFixed(2)}</strong></span>
                  <span> + </span>
                  <span>Labor: <strong>₦{(isExcavationTrade && earthworksMode === 'manual' ? derivedManualLaborCost : laborRate).toFixed(2)}</strong></span>
                  {activePlantCost > 0 && (
                    <>
                      <span> + </span>
                      <span>{isConcreteTrade ? 'Plant/Vibrator' : 'Mortar'}: <strong>₦{activePlantCost.toFixed(2)}</strong></span>
                    </>
                  )}
                  <span> = </span>
                  <span>Net: <strong>₦{netRate.toFixed(2)}</strong></span>
                  <span> + </span>
                  <span>{overheadProfitPercent}% Profit: <strong>₦{(compositeRate - netRate).toFixed(2)}</strong></span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-6 shrink-0">
            {isReinforcementTrade && quantityTons !== undefined && quantityTons > 0 && (
              <div className="text-right border-r border-slate-700/50 pr-6">
                <span className="text-[10px] text-brand-400 font-bold uppercase tracking-wider block">BBS Costed Total</span>
                <span className="text-xl font-black text-brand-400 font-mono">
                  ₦{(compositeRate * quantityTons).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-[9px] text-white/30 block font-semibold">For {quantityTons.toFixed(4)} tons</span>
              </div>
            )}

            <div className="text-right">
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">Analyzed Composite Rate</span>
              <span className="text-3xl font-black text-emerald-400">₦{compositeRate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / {unit}</span>
            </div>
            
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveRateBuildUp}
              className="btn-primary text-xs flex items-center space-x-1.5 py-3 px-5 shadow-lg shadow-brand-500/30 font-extrabold disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingRecordId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />)}
              <span>{saving ? 'Syncing DB...' : (editingRecordId ? 'Update Rate' : 'Save Rate')}</span>
            </button>
          </div>
        </div>

      </div>

      {/* SAVED RATE ANALYSES TABLE WITH UPSERT & EDITING ACTIONS */}
      <div className="bg-surface-card rounded-3xl border border-surface-edge/30 shadow-sm overflow-hidden space-y-4">
        <div className="p-6 border-b border-surface-edge/20 flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-extrabold text-white">Analyzed Rates Library across Construction Trades</h3>
              <span className="px-2.5 py-0.5 bg-emerald-500/15 text-emerald-800 text-[10px] font-extrabold rounded-lg uppercase flex items-center space-x-1">
                {loading && <Loader2 className="w-3 h-3 animate-spin text-emerald-300 mr-1" />}
                <span>{selectedLocation} Scope</span>
              </span>
            </div>
            <p className="text-xs text-white/40">Rate build-ups saved & upserted in C# SQL database for BOQ compilation & billing</p>
          </div>
          <span className="px-3 py-1 bg-surface-dark/60 text-white/90 font-bold text-xs rounded-xl">
            {analyses.length} Saved Rates
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-dark/60/90 text-white/70 uppercase tracking-wider font-extrabold border-b border-surface-edge/30">
              <tr>
                <th className="py-3.5 px-4">Rate Build-Up Title</th>
                <th className="py-3.5 px-4">Trade Category / Unit</th>
                <th className="py-3.5 px-4 text-right">Raw Material Base Price</th>
                <th className="py-3.5 px-4 text-right">Derived Material (+Waste)</th>
                <th className="py-3.5 px-4 text-right">Labor Rate</th>
                <th className="py-3.5 px-4 text-right">Mortar / Plant</th>
                <th className="py-3.5 px-4 text-right">Derived Composite Rate</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-edge/20 bg-surface-card">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-white/30">
                    <div className="flex items-center justify-center space-x-2">
                      <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
                      <span className="font-bold">Fetching rates from C# SQL Database...</span>
                    </div>
                  </td>
                </tr>
              ) : (
                analyses.map((item) => (
                  <tr key={item.id} className={`hover:bg-surface-dark/40/80 transition-colors ${editingRecordId === item.id ? 'bg-brand-500/10/60' : ''}`}>
                    <td className="py-3.5 px-4 font-bold text-white">
                      <div className="flex items-center space-x-2">
                        <span>{item.title}</span>
                        {editingRecordId === item.id && (
                          <span className="text-[10px] px-2 py-0.5 bg-brand-500/100 text-white font-extrabold rounded">Editing</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <span className="px-2.5 py-0.5 bg-surface-dark/60 text-white/90 font-bold rounded-lg text-[11px]">{item.element}</span>
                        <span className="px-2 py-0.5 bg-brand-500/15 text-brand-300 font-extrabold rounded-md text-[10px]">{item.unit}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-white/70">
                      ₦{item.itemPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-white/70">
                      ₦{item.analyzedMaterialRate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-white/70">
                      ₦{item.laborCostPerUnitArea.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-white/70">
                      ₦{item.plantCostPerUnitArea.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-black text-emerald-600 text-sm">
                      ₦{item.analyzedCompositeRate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / {item.unit}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          type="button"
                          onClick={() => handleEditRateRecord(item)}
                          className="p-1.5 text-white/50 hover:text-brand-300 hover:bg-brand-500/15 rounded-lg transition-colors"
                          title="Edit / Adjust Rate Build-Up"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRateRecord(item.id)}
                          className="p-1.5 text-white/30 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Rate"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
