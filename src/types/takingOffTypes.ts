// ─── Element & Measurement Types ─────────────────────────────────────────────

export type ElementType = 
  | 'Substructure'
  | 'Blockwork' 
  | 'Concrete' 
  | 'Roofing' 
  | 'Finishes' 
  | 'Windows' 
  | 'Doors' 
  | 'Excavation' 
  | 'Steelwork' 
  | 'Plumbing' 
  | 'Electrical' 
  | 'Painting' 
  | 'Flooring' 
  | 'External Works'
  | 'Other';

export type MeasurementUnit = 
  | 'm³' 
  | 'm²' 
  | 'm' 
  | 'nr' 
  | 'kg' 
  | 'ton' 
  | 'sum';

export type BOQSection = 
  | 'Bill 1: Preliminaries'
  | 'Bill 2: Demolition & Site Prep'
  | 'Bill 3: Substructure'
  | 'Bill 4: Superstructure'
  | 'Bill 5: Finishes'
  | 'Bill 6: Fittings & Joinery'
  | 'Bill 7: Services (MEP)'
  | 'Bill 8: External Works'
  | 'Bill 9: Provisional / PC Sums'
  | 'Bill 10: Grand Summary';

// ─── BOQ Bill Sub-Category Types ─────────────────────────────────────────────

export type PreliminariesSubCategory = 
  | '1. Particulars, Contractual & Statutory Requirements'
  | '2. Site Establishment & Temporary Facilities'
  | '3. Temporary Services & Utilities'
  | '4. Plant, Equipment, Scaffolding & Logistics'
  | '5. Health, Safety, Environmental & Quality (HSEQ)'
  | '6. Management, Supervision & Closeout';

export type SubstructureSubCategory =
  | '1. Earthworks & Excavation'
  | '2. Disposal, Filling & Compaction'
  | '3. Concrete Work (In-Situ)'
  | '4. Reinforcement (Rebar & Fabric Mesh)'
  | '5. Formwork / Shuttering'
  | '6. Substructure Masonry & Blockwork'
  | '7. Damp-Proofing & Waterproofing Membranes';

export type SuperstructureSubCategory =
  | '1. Reinforced Concrete Frame (Structural Elements)'
  | '2. Structural Steel Frame'
  | '3. Vertical Enclosures (Blockwork & Brickwork)'
  | '4. Staircases & Balustrades'
  | '5. Windows, External Doors & Curtain Walling'
  | '6. Roof Structure & Coverings';

export type FinishesSubCategory =
  | '1. Wall Finishes (Internal & External)'
  | '2. Floor Finishes & Base Trims'
  | '3. Ceiling Finishes'
  | '4. Painting & Surface Decorations';

export type FittingsSubCategory =
  | '1. Internal Doors & Screens'
  | '2. Built-In Kitchen Cabinetry & Appliances'
  | '3. Bedroom Wardrobes & Storage Closets'
  | '4. Restroom, Bathroom & Vanity Accessories'
  | '5. Specialized Commercial / Public Joinery';

export type ServicesSubCategory =
  | '1. Electrical Power & Lighting Installations'
  | '2. Plumbing & Public Health Services'
  | '3. Heating, Ventilation & Air Conditioning (HVAC)'
  | '4. Fire Protection & Life Safety Systems'
  | '5. Extra-Low Voltage (ELV) & Building Technology Systems';

export type ExternalSubCategory =
  | '1. Site Enclosure & Security (Boundary Fencing & Gates)'
  | '2. Paved Areas, Access Roads & Hard Landscaping'
  | '3. Surface & Stormwater Drainage Infrastructure'
  | '4. Foul Drainage & Waste Disposal Systems'
  | '5. External Water Supply & Storage Infrastructure'
  | '6. External Electrical Reticulation & Site Lighting'
  | '7. Soft Landscaping & External Amenities';

export type ProvisionalSubCategory =
  | '1. Prime Cost (PC) Sums (Nominated Packages & Equipment)'
  | '2. Defined & Undefined Provisional Sums'
  | '3. Daywork Schedule (Contingency Labor, Plant & Material)';

// ─── Market & Trade Category Types ───────────────────────────────────────────

export type MarketCategory = 
  | 'Binders & Aggregates' 
  | 'Masonry & Blocks' 
  | 'Metals & Steel' 
  | 'Finishes & Tiles' 
  | 'Roofing';

export type TradeCategory = 
  | 'Masonry & Blockwork' 
  | 'Concreting & Formwork' 
  | 'Tiling & Finishes' 
  | 'Steelwork & Rebar' 
  | 'Roofing' 
  | 'Painting & Decorating' 
  | 'General Labor';

// ─── Preset Interfaces (define shape of preset data) ─────────────────────────

export interface PreliminaryPreset {
  subCategory: PreliminariesSubCategory;
  code: string;
  title: string;
  description: string;
  defaultUnit: MeasurementUnit;
}

export interface SubstructurePreset {
  subCategory: SubstructureSubCategory;
  code: string;
  title: string;
  description: string;
  defaultElement: ElementType;
  defaultUnit: MeasurementUnit;
}

export interface SuperstructurePreset {
  subCategory: SuperstructureSubCategory;
  code: string;
  title: string;
  description: string;
  defaultElement: ElementType;
  defaultUnit: MeasurementUnit;
}

export interface FinishesPreset {
  subCategory: FinishesSubCategory;
  code: string;
  title: string;
  description: string;
  defaultElement: ElementType;
  defaultUnit: MeasurementUnit;
}

export interface FittingsPreset {
  subCategory: FittingsSubCategory;
  code: string;
  title: string;
  description: string;
  defaultElement: ElementType;
  defaultUnit: MeasurementUnit;
}

export interface ServicesPreset {
  subCategory: ServicesSubCategory;
  code: string;
  title: string;
  description: string;
  defaultElement: ElementType;
  defaultUnit: MeasurementUnit;
}

export interface ExternalPreset {
  subCategory: ExternalSubCategory;
  code: string;
  title: string;
  description: string;
  defaultElement: ElementType;
  defaultUnit: MeasurementUnit;
}

export interface ProvisionalPreset {
  subCategory: ProvisionalSubCategory;
  code: string;
  title: string;
  description: string;
  defaultElement: ElementType;
  defaultUnit: MeasurementUnit;
}

// ─── Domain Model Interfaces ─────────────────────────────────────────────────

export interface ProjectDrawing {
  id: string;
  projectId: string;
  drawingNumber: string;
  title: string;
  category: 'Architectural' | 'Structural' | 'MEP Services' | 'External Civil' | 'Other';
  scale: string;
  fileUrl: string;
  fileName: string;
  fileType: 'pdf' | 'image';
  uploadedAt: string;
}

export interface MarketPriceItem {
  id: string;
  code: string;
  name: string;
  category: MarketCategory;
  unit: string;
  currentPrice: number;
  marketLocation: string;
  supplierSource?: string;
  lastUpdated: string;
}

export interface LaborRateItem {
  id: string;
  code: string;
  tradeTitle: string;
  category: TradeCategory;
  dailyGangRate: number;
  dailyOutputUnitArea: number;
  unit: MeasurementUnit;
  derivedLaborRatePerUnit: number;
  skillLevel: 'Master Artisan' | 'Skilled Gang' | 'Semi-Skilled' | 'Helper';
  lastUpdated: string;
}

export interface Project {
  id: string;
  projectCode: string;
  name: string;
  clientName: string;
  location: string;
  startDate: string;
  completionDate: string;
  status: 'Active' | 'Planning' | 'Completed' | 'On Hold' | 'Archived';
  budget: number;
  description: string;
  createdByUserId?: string;
  createdByUserName?: string;
  drawings?: ProjectDrawing[];
}

export interface DeductionItem {
  id: string;
  description: string;
  timesing: number;
  length: number;
  height: number;
}

export interface MaterialPreset {
  name: string;
  element: ElementType;
  lengthM: number;
  widthM: number;
  unitPriceEstimate: number;
  unit: MeasurementUnit;
}

export interface TakingOffItem {
  id: string;
  projectId: string;
  boqSection: BOQSection;
  preliminariesSubCategory?: PreliminariesSubCategory;
  substructureSubCategory?: SubstructureSubCategory;
  superstructureSubCategory?: SuperstructureSubCategory;
  finishesSubCategory?: FinishesSubCategory;
  fittingsSubCategory?: FittingsSubCategory;
  servicesSubCategory?: ServicesSubCategory;
  externalSubCategory?: ExternalSubCategory;
  provisionalSubCategory?: ProvisionalSubCategory;
  itemReference: string;
  element: ElementType;
  description: string;
  location: string;
  classificationCode: string;
  unit: MeasurementUnit;
  timesing: number;
  length?: number;
  width?: number;
  height?: number;
  barDiameterMm?: number;
  massPerMeterKg?: number;
  deductions: DeductionItem[];
  wastePercentage: number;
  createdAt: string;
  updatedAt: string;
}

export interface RateAnalysisItem {
  id: string;
  itemId?: string;
  element: ElementType;
  unit: MeasurementUnit;
  title: string;
  itemPrice: number;
  itemLengthM: number;
  itemWidthM: number;
  laborCostPerUnitArea: number;
  plantCostPerUnitArea: number;
  wasteAllowancePercent: number;
  analyzedMaterialRate: number;
  analyzedCompositeRate: number;
  rebarDiameterMm?: number;
  rebarWeightFactorKgM?: number;
  quantityTons?: number;
}

export interface BarBendingScheduleItem {
  id: string;
  tenantId: string;
  projectId: string;
  takingOffItemId?: string;
  barMark: string;
  barDiameter: number;
  shapeCode: number;
  numberOfMembers: number;
  barsPerMember: number;
  totalBars: number;
  dimensionA?: number;
  dimensionB?: number;
  dimensionC?: number;
  dimensionD?: number;
  dimensionE?: number;
  totalCutLength: number;
  totalMassKg: number;
  createdAt: string;
  scheduleName: string;
  shapeLabel: string;
  actualNoPerStockBar: number;
  stockBarLength: number;
}
