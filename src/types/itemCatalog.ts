import { BOQSection, ElementType, MeasurementUnit } from './takingOff';

export interface ItemCatalogEntry {
  id: string;
  code: string;                  // Standard NRM2 / BESMM4 code (e.g. "F10/210")
  boqSection: BOQSection;        // Bill 1 to Bill 9
  subCategory: string;           // Sub-category title
  element: ElementType;          // Element classification
  title: string;                 // Short trade title
  standardDescription: string;   // Full NRM2/BESMM4 standardized trade item description
  defaultUnit: MeasurementUnit;  // Standard unit of measurement (m², m³, m, nr, kg, ton, sum)
  categoryTags: string[];        // Search keywords
  isCustom?: boolean;            // User uploaded or custom added flag
  createdAt: string;
  updatedAt: string;
}
