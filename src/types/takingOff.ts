// ─── Barrel Re-Export ────────────────────────────────────────────────────────
// All types, presets, and utility functions are defined in focused modules:
//   - takingOffTypes.ts   → Pure type definitions and interfaces
//   - takingOffPresets.ts → BOQ preset data arrays (sub-categories, item presets, materials)
//   - takingOffUtils.ts   → Calculation functions and utility constants
//
// This file re-exports everything so existing imports continue to work:
//   import { Project, TakingOffItem, BOQ_SECTION_LIST, calculateNetQuantity } from '../types/takingOff'

export * from './takingOffTypes';
export * from './takingOffPresets';
export * from './takingOffUtils';
