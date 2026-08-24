import { ElementType, MeasurementUnit, BOQSection, TakingOffItem } from './takingOffTypes';

// ─── Element Default Mappings ────────────────────────────────────────────────

export const ELEMENT_DEFAULT_UNITS: Record<ElementType, MeasurementUnit> = {
  Substructure: 'm²',
  Blockwork: 'm²',
  Concrete: 'm³',
  Roofing: 'm²',
  Finishes: 'm²',
  Windows: 'nr',
  Doors: 'nr',
  Excavation: 'm³',
  Steelwork: 'kg',
  Plumbing: 'm',
  Electrical: 'nr',
  Painting: 'm²',
  Flooring: 'm²',
  'External Works': 'm²',
  Other: 'm²'
};

export const ELEMENT_DEFAULT_BOQ_SECTION: Record<ElementType, BOQSection> = {
  Substructure: 'Bill 3: Substructure',
  Excavation: 'Bill 3: Substructure',
  Concrete: 'Bill 4: Superstructure',
  Blockwork: 'Bill 4: Superstructure',
  Roofing: 'Bill 4: Superstructure',
  Windows: 'Bill 4: Superstructure',
  Doors: 'Bill 6: Fittings & Joinery',
  Steelwork: 'Bill 4: Superstructure',
  Finishes: 'Bill 5: Finishes',
  Flooring: 'Bill 5: Finishes',
  Painting: 'Bill 5: Finishes',
  Plumbing: 'Bill 7: Services (MEP)',
  Electrical: 'Bill 7: Services (MEP)',
  'External Works': 'Bill 8: External Works',
  Other: 'Bill 9: Provisional / PC Sums'
};

export const UNIT_NAMES: Record<MeasurementUnit, string> = {
  'm³': 'Cubic Meter (Volume)',
  'm²': 'Square Meter (Area)',
  'm': 'Linear Meter (Length)',
  'nr': 'Number (Itemized Count)',
  'kg': 'Kilogram (Weight)',
  'ton': 'Tonne (Weight)',
  'sum': 'Lump Sum'
};

// ─── Quantity Calculation Functions ──────────────────────────────────────────

export function calculateGrossQuantity(item: TakingOffItem): number {
  const times = item.timesing > 0 ? item.timesing : 1;
  const l = item.length || 0;
  const w = item.width || 0;
  const h = item.height || item.width || 1;

  switch (item.unit) {
    case 'm³':
      return times * l * w * (item.height || 0);
    case 'm²':
      return times * l * h;
    case 'm':
      return times * l;
    case 'nr':
      return times;
    case 'kg':
      return times * l * (item.massPerMeterKg || 1);
    case 'ton':
      return (times * l * (item.massPerMeterKg || 1)) / 1000;
    case 'sum':
      return 1;
    default:
      return times * l * h;
  }
}

export function calculateTotalDeductions(item: TakingOffItem): number {
  return (item.deductions || []).reduce((acc, d) => {
    const area = d.timesing * d.length * d.height;
    if (item.unit === 'm³') {
      const thickness = item.height || 0;
      return acc + Math.max(0, area * thickness);
    }
    return acc + Math.max(0, area);
  }, 0);
}

export function calculateNetQuantity(item: TakingOffItem): number {
  const gross = calculateGrossQuantity(item);
  const deductions = calculateTotalDeductions(item);
  return Math.max(0, gross - deductions);
}

export function calculatePayableQuantity(item: TakingOffItem): number {
  const net = calculateNetQuantity(item);
  return net * (1 + item.wastePercentage / 100);
}

export function calculateMaterialCoverageArea(lengthM: number, widthM: number): number {
  if (lengthM <= 0 || widthM <= 0) return 0;
  return lengthM * widthM;
}

export function calculateItemsPerUnitArea(lengthM: number, widthM: number): number {
  const area = calculateMaterialCoverageArea(lengthM, widthM);
  if (area <= 0) return 0;
  return 1 / area;
}
