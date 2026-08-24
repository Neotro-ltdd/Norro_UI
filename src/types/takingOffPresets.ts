import { 
  BOQSection, 
  ElementType, 
  MeasurementUnit,
  PreliminariesSubCategory, PreliminaryPreset,
  SubstructureSubCategory, SubstructurePreset,
  SuperstructureSubCategory, SuperstructurePreset,
  FinishesSubCategory, FinishesPreset,
  FittingsSubCategory, FittingsPreset,
  ServicesSubCategory, ServicesPreset,
  ExternalSubCategory, ExternalPreset,
  ProvisionalSubCategory, ProvisionalPreset,
  MaterialPreset
} from './takingOffTypes';

// ─── BOQ Bill Section List ───────────────────────────────────────────────────

export const BOQ_SECTION_LIST: BOQSection[] = [
  'Bill 1: Preliminaries',
  'Bill 2: Demolition & Site Prep',
  'Bill 3: Substructure',
  'Bill 4: Superstructure',
  'Bill 5: Finishes',
  'Bill 6: Fittings & Joinery',
  'Bill 7: Services (MEP)',
  'Bill 8: External Works',
  'Bill 9: Provisional / PC Sums',
  'Bill 10: Grand Summary'
];

// ─── Bill 1: Preliminaries ──────────────────────────────────────────────────

export const PRELIMINARIES_SUB_CATEGORIES: PreliminariesSubCategory[] = [
  '1. Particulars, Contractual & Statutory Requirements',
  '2. Site Establishment & Temporary Facilities',
  '3. Temporary Services & Utilities',
  '4. Plant, Equipment, Scaffolding & Logistics',
  '5. Health, Safety, Environmental & Quality (HSEQ)',
  '6. Management, Supervision & Closeout'
];

export const PRELIMINARIES_PRESETS: PreliminaryPreset[] = [
  {
    subCategory: '1. Particulars, Contractual & Statutory Requirements',
    code: 'A10/110',
    title: 'Insurances & Performance Bonds (CAR, Public Liability, Workmen Comp)',
    description: 'Contractor All Risk (CAR) Insurance, 3rd-party public liability insurance, and Performance Bond provision',
    defaultUnit: 'sum'
  },
  {
    subCategory: '1. Particulars, Contractual & Statutory Requirements',
    code: 'A10/120',
    title: 'Statutory Permits, Building Control Fees & Utility Approval Costs',
    description: 'Local planning authority permits, environmental compliance notices, and statutory utility connection fees',
    defaultUnit: 'sum'
  },
  {
    subCategory: '2. Site Establishment & Temporary Facilities',
    code: 'A20/110',
    title: 'Temporary Contractor & Consultant Site Offices (Furnished)',
    description: 'Provide, erect, furnish, air condition and maintain temporary office accommodation for Resident Engineers, Consultants, and Contractor staff',
    defaultUnit: 'sum'
  },
  {
    subCategory: '2. Site Establishment & Temporary Facilities',
    code: 'A20/120',
    title: 'Site Security Fencing, Perimeter Hoarding & Access Gates',
    description: 'Erect and maintain 2.40m high timber/corrugated perimeter hoarding around site boundary with double vehicular access gates',
    defaultUnit: 'm'
  },
  {
    subCategory: '2. Site Establishment & Temporary Facilities',
    code: 'A20/130',
    title: 'Statutory Project Signboard',
    description: 'Fabricate, print, erect and maintain statutory project signboard displaying Client, Consultants, Main Contractor, and approval numbers',
    defaultUnit: 'nr'
  },
  {
    subCategory: '3. Temporary Services & Utilities',
    code: 'A30/110',
    title: 'Temporary Power Supply & Diesel Generator Operation',
    description: 'Provide main diesel generator power setup, distribution boards, site task illumination, and running fuel costs',
    defaultUnit: 'sum'
  },
  {
    subCategory: '3. Temporary Services & Utilities',
    code: 'A30/120',
    title: 'Temporary Water Supply Borehole & Storage Tanks',
    description: 'Drill site borehole, install submersible pump, overhead water storage tanks, and distribution pipework for construction and welfare',
    defaultUnit: 'sum'
  },
  {
    subCategory: '3. Temporary Services & Utilities',
    code: 'A30/130',
    title: 'Site Dewatering & Stormwater Drainage Pumping',
    description: 'Maintain submersible dewatering pumps, sump pits, and runoff channels for trench water clearance during rainy periods',
    defaultUnit: 'sum'
  },
  {
    subCategory: '4. Plant, Equipment, Scaffolding & Logistics',
    code: 'A40/110',
    title: 'Tower Crane / Goods Passenger Hoist Mobilization & Operation',
    description: 'Mobilize, erect, test, operate, maintain and demobilize tower crane and materials hoist',
    defaultUnit: 'sum'
  },
  {
    subCategory: '4. Plant, Equipment, Scaffolding & Logistics',
    code: 'A40/120',
    title: 'External Heavy Duty Double Scaffold & Catch Netting',
    description: 'Provide, erect, adapt and dismantle external tubular steel perimeter scaffolding with safety catch fans and debris netting',
    defaultUnit: 'm²'
  },
  {
    subCategory: '5. Health, Safety, Environmental & Quality (HSEQ)',
    code: 'A50/110',
    title: 'HSE Officer, PPE Equipment & Site Fire/First Aid Setup',
    description: 'Safety Officer management, full PPE supply (helmets, high-vis, boots, harnesses), fire extinguishers, and first aid stations',
    defaultUnit: 'sum'
  },
  {
    subCategory: '5. Health, Safety, Environmental & Quality (HSEQ)',
    code: 'A50/120',
    title: 'Quality Control: Concrete Cubes, Soil Compaction & Rebar Tensile Testing',
    description: 'Crushing strength tests on concrete cubes, soil compaction plate load tests, and steel rebar tensile lab testing',
    defaultUnit: 'sum'
  },
  {
    subCategory: '5. Health, Safety, Environmental & Quality (HSEQ)',
    code: 'A50/130',
    title: 'Site Setting Out by Licensed Surveyor',
    description: 'Setting out principal building axes, grid lines, and benchmarks by a licensed cadastral surveyor',
    defaultUnit: 'sum'
  },
  {
    subCategory: '6. Management, Supervision & Closeout',
    code: 'A60/110',
    title: 'Key Project Management & Supervisory Staff Salaries',
    description: 'Project Manager, Site Engineer, General Foreman, and Quantity Surveyor site supervision overheads',
    defaultUnit: 'sum'
  },
  {
    subCategory: '6. Management, Supervision & Closeout',
    code: 'A60/120',
    title: 'As-Built Drawings, O&M Manuals & Final Builders Clean',
    description: 'Prepare as-built architectural/MEP drawings, operation manuals, commissioning balancing, and final builders clean prior to handover',
    defaultUnit: 'sum'
  }
];

// ─── Bill 3: Substructure ───────────────────────────────────────────────────

export const SUBSTRUCTURE_SUB_CATEGORIES: SubstructureSubCategory[] = [
  '1. Earthworks & Excavation',
  '2. Disposal, Filling & Compaction',
  '3. Concrete Work (In-Situ)',
  '4. Reinforcement (Rebar & Fabric Mesh)',
  '5. Formwork / Shuttering',
  '6. Substructure Masonry & Blockwork',
  '7. Damp-Proofing & Waterproofing Membranes'
];

export const SUBSTRUCTURE_PRESETS: SubstructurePreset[] = [
  {
    subCategory: '1. Earthworks & Excavation',
    code: 'D20/110',
    title: 'Topsoil Stripping (150-300mm Deep)',
    description: 'Excavate topsoil average 200mm deep over building footprint and preserve on site for landscaping reuse',
    defaultElement: 'Excavation',
    defaultUnit: 'm²'
  },
  {
    subCategory: '1. Earthworks & Excavation',
    code: 'D20/120',
    title: 'Strip Foundation Trench Excavation (0.00-1.50m Deep)',
    description: 'Trench excavation in ordinary soil not exceeding 1.50m deep for strip foundation footings',
    defaultElement: 'Excavation',
    defaultUnit: 'm³'
  },
  {
    subCategory: '1. Earthworks & Excavation',
    code: 'D20/130',
    title: 'Column Pad Base Pit Excavation (0.00-1.50m Deep)',
    description: 'Pit excavation for isolated RC column pad bases starting from reduced level not exceeding 1.50m deep',
    defaultElement: 'Excavation',
    defaultUnit: 'm³'
  },
  {
    subCategory: '2. Disposal, Filling & Compaction',
    code: 'D20/210',
    title: 'Disposal of Surplus Excavated Material Off-Site',
    description: 'Load and transport surplus excavated soil and cart away from site to an approved municipal dump site',
    defaultElement: 'Excavation',
    defaultUnit: 'm³'
  },
  {
    subCategory: '2. Disposal, Filling & Compaction',
    code: 'D20/220',
    title: 'Backfilling Around Foundation Footings & Column Necks',
    description: 'Return selected excavated earth around foundation walls and column necks, compacted in 150mm layers',
    defaultElement: 'Excavation',
    defaultUnit: 'm³'
  },
  {
    subCategory: '2. Disposal, Filling & Compaction',
    code: 'D20/230',
    title: 'Imported Laterite Filling Under Floor Slab Bed',
    description: 'Approved imported granular laterite filling to make up levels under bed, placed and compacted in 150mm layers',
    defaultElement: 'Excavation',
    defaultUnit: 'm³'
  },
  {
    subCategory: '2. Disposal, Filling & Compaction',
    code: 'D20/240',
    title: 'Hardcore Bed (150-300mm Thick) with Sand Blinding',
    description: '150mm Thick broken stone/granite hardcore bed, well rammed, consolidated, and blinded with sharp sand',
    defaultElement: 'Excavation',
    defaultUnit: 'm²'
  },
  {
    subCategory: '2. Disposal, Filling & Compaction',
    code: 'D20/250',
    title: 'Chemical Anti-Termite Treatment to Formation Bed',
    description: 'Apply approved chemical anti-termite solution to formation surfaces, trench sides, and blinded hardcore bed prior to casting',
    defaultElement: 'Other',
    defaultUnit: 'm²'
  },
  {
    subCategory: '3. Concrete Work (In-Situ)',
    code: 'E10/110',
    title: 'Lean Blinding Concrete (50-75mm Thick Grade C10/C15)',
    description: '50mm Thick plain lean concrete blinding (1:3:6) under strip foundation footings and column pad bases',
    defaultElement: 'Concrete',
    defaultUnit: 'm²'
  },
  {
    subCategory: '3. Concrete Work (In-Situ)',
    code: 'E10/120',
    title: 'Reinforced Concrete in Strip Footings (Grade C25/C30)',
    description: 'Reinforced in-situ concrete (Grade C25/30 - 20mm aggregate) poured in strip foundation footings',
    defaultElement: 'Concrete',
    defaultUnit: 'm³'
  },
  {
    subCategory: '3. Concrete Work (In-Situ)',
    code: 'E10/130',
    title: 'Reinforced Concrete in Column Starter Necks / Stubs',
    description: 'Reinforced concrete Grade C25/30 in column starter stubs extending from pad bases to ground slab level',
    defaultElement: 'Concrete',
    defaultUnit: 'm³'
  },
  {
    subCategory: '3. Concrete Work (In-Situ)',
    code: 'E10/140',
    title: 'Reinforced Concrete Ground Oversite Floor Slab (150mm Thick)',
    description: '150mm Thick reinforced concrete Grade C20/25 ground floor oversite bed slab including power trowel finish',
    defaultElement: 'Concrete',
    defaultUnit: 'm²'
  },
  {
    subCategory: '4. Reinforcement (Rebar & Fabric Mesh)',
    code: 'E30/110',
    title: 'High Yield Deformed Rebar Y12-Y16 (Main Foundation Bars)',
    description: 'High-yield deformed steel bar reinforcement Y12/Y16 bent and placed in strip footings, pad bases and column necks',
    defaultElement: 'Steelwork',
    defaultUnit: 'kg'
  },
  {
    subCategory: '4. Reinforcement (Rebar & Fabric Mesh)',
    code: 'E30/120',
    title: 'High Yield Deformed Rebar Y8-Y10 (Links & Stirrups)',
    description: 'High-yield steel bar reinforcement Y8/Y10 links and stirrups tied to column starter stubs and grade beams',
    defaultElement: 'Steelwork',
    defaultUnit: 'kg'
  },
  {
    subCategory: '4. Reinforcement (Rebar & Fabric Mesh)',
    code: 'E30/130',
    title: 'Fabric Reinforcement BRC Mesh Ref. A193 / A252',
    description: 'Welded steel wire fabric reinforcement mesh BRC Ref A193 laid in ground floor oversite slab with 300mm laps',
    defaultElement: 'Steelwork',
    defaultUnit: 'm²'
  },
  {
    subCategory: '5. Formwork / Shuttering',
    code: 'E20/110',
    title: 'Sawn Timber Formwork to Sides of Pad Bases & Strip Footings',
    description: 'Sawn timber formwork to vertical faces of foundation pad bases and ground tie beams',
    defaultElement: 'Concrete',
    defaultUnit: 'm²'
  },
  {
    subCategory: '5. Formwork / Shuttering',
    code: 'E20/120',
    title: 'Sawn Timber Formwork to Edges of Oversite Floor Slab (≤ 150mm)',
    description: 'Timber edge shuttering to sides of ground oversite slab not exceeding 150mm high',
    defaultElement: 'Concrete',
    defaultUnit: 'm'
  },
  {
    subCategory: '6. Substructure Masonry & Blockwork',
    code: 'F10/110',
    title: '225mm Solid-Filled Sandcrete Foundation Footing Wall',
    description: '225mm Thick sandcrete hollow blockwork filled solid with Grade 1:3:6 concrete core in 1:3 cement mortar up to DPC level',
    defaultElement: 'Blockwork',
    defaultUnit: 'm²'
  },
  {
    subCategory: '7. Damp-Proofing & Waterproofing Membranes',
    code: 'J40/110',
    title: 'Damp-Proof Membrane (DPM) 1000-Gauge Polythene Sheeting',
    description: 'Heavy-duty 1000-gauge polythene damp-proof membrane laid over blinded hardcore under ground slab including taped laps',
    defaultElement: 'Finishes',
    defaultUnit: 'm²'
  },
  {
    subCategory: '7. Damp-Proofing & Waterproofing Membranes',
    code: 'J40/120',
    title: 'Damp-Proof Course (DPC) Bituminous Felt Sheeting (225mm Wide)',
    description: 'Bituminous felt heavy duty damp-proof course (DPC) laid on top of foundation walls under ground floor blockwork',
    defaultElement: 'Finishes',
    defaultUnit: 'm'
  }
];

// ─── Bill 4: Superstructure ─────────────────────────────────────────────────

export const SUPERSTRUCTURE_SUB_CATEGORIES: SuperstructureSubCategory[] = [
  '1. Reinforced Concrete Frame (Structural Elements)',
  '2. Structural Steel Frame',
  '3. Vertical Enclosures (Blockwork & Brickwork)',
  '4. Staircases & Balustrades',
  '5. Windows, External Doors & Curtain Walling',
  '6. Roof Structure & Coverings'
];

export const SUPERSTRUCTURE_PRESETS: SuperstructurePreset[] = [
  {
    subCategory: '1. Reinforced Concrete Frame (Structural Elements)',
    code: 'E10/210',
    title: 'Reinforced Concrete Columns (Grade C25/C30)',
    description: 'Reinforced in-situ concrete Grade C25/30 in vertical square/rectangular columns including placing and vibrated compaction',
    defaultElement: 'Concrete',
    defaultUnit: 'm³'
  },
  {
    subCategory: '1. Reinforced Concrete Frame (Structural Elements)',
    code: 'E10/220',
    title: 'Reinforced Concrete Suspended Beams & Ring Beams',
    description: 'Reinforced in-situ concrete Grade C25/30 in suspended floor beams, downstand beams, and roof ring beams',
    defaultElement: 'Concrete',
    defaultUnit: 'm³'
  },
  {
    subCategory: '1. Reinforced Concrete Frame (Structural Elements)',
    code: 'E10/230',
    title: 'Reinforced Concrete Suspended Floor Slab (150-200mm Thick)',
    description: 'Reinforced in-situ concrete Grade C25/30 in 150mm thick suspended floor slabs and balcony projections',
    defaultElement: 'Concrete',
    defaultUnit: 'm³'
  },
  {
    subCategory: '1. Reinforced Concrete Frame (Structural Elements)',
    code: 'E30/210',
    title: 'High Yield Rebar Y12-Y16 (Slab & Beam Reinforcement)',
    description: 'High-yield deformed steel bar reinforcement Y12/Y16 bent and tied in suspended slabs and floor beams',
    defaultElement: 'Steelwork',
    defaultUnit: 'kg'
  },
  {
    subCategory: '1. Reinforced Concrete Frame (Structural Elements)',
    code: 'E30/220',
    title: 'High Yield Rebar Y20-Y25 (Column Main Longitudinal Bars)',
    description: 'High-yield deformed steel bar reinforcement Y20/Y25 bent and placed as main vertical bars in columns',
    defaultElement: 'Steelwork',
    defaultUnit: 'kg'
  },
  {
    subCategory: '1. Reinforced Concrete Frame (Structural Elements)',
    code: 'E20/210',
    title: 'Formwork & Propping to Soffits of Suspended Floor Slabs (≤ 3.5m)',
    description: 'Marine plywood formwork to soffits of suspended floor slabs propped at heights not exceeding 3.50m',
    defaultElement: 'Concrete',
    defaultUnit: 'm²'
  },
  {
    subCategory: '2. Structural Steel Frame',
    code: 'E40/110',
    title: 'Fabricated Structural Steelwork Universal Beams/Columns',
    description: 'Universal Beams (UB) and Universal Columns (UC) shop-fabricated, hoisted, and erected including shop-applied primer',
    defaultElement: 'Steelwork',
    defaultUnit: 'ton'
  },
  {
    subCategory: '3. Vertical Enclosures (Blockwork & Brickwork)',
    code: 'F10/210',
    title: '225mm (9") Hollow Sandcrete Blockwork External Walls',
    description: '225mm Thick hollow sandcrete blockwork in 1:4 cement mortar with plasticizer laid in stretcher bond',
    defaultElement: 'Blockwork',
    defaultUnit: 'm²'
  },
  {
    subCategory: '3. Vertical Enclosures (Blockwork & Brickwork)',
    code: 'F10/220',
    title: '150mm (6") Hollow Sandcrete Blockwork Internal Partitions',
    description: '150mm Thick hollow sandcrete blockwork internal dividing partition walls bedded in 1:4 cement mortar',
    defaultElement: 'Blockwork',
    defaultUnit: 'm²'
  },
  {
    subCategory: '4. Staircases & Balustrades',
    code: 'E10/310',
    title: 'In-Situ Concrete Staircase Flights & Landings',
    description: 'Reinforced concrete Grade C25/30 in staircase waist slabs, flights, steps, and intermediate landings',
    defaultElement: 'Concrete',
    defaultUnit: 'm³'
  },
  {
    subCategory: '4. Staircases & Balustrades',
    code: 'L30/110',
    title: 'Stainless Steel & Tempered Glass Staircase Balustrade',
    description: 'Grade 316 stainless steel tubular balustrade with 10mm toughened glass infill panels and continuous top handrail',
    defaultElement: 'Finishes',
    defaultUnit: 'm'
  },
  {
    subCategory: '5. Windows, External Doors & Curtain Walling',
    code: 'L10/210',
    title: 'Powder-Coated Aluminum Sliding Window Assembly (6mm Glass)',
    description: 'Powder-coated aluminum framed sliding window assembly complete with 6mm tinted laminated glass, subframe, and lockset',
    defaultElement: 'Windows',
    defaultUnit: 'nr'
  },
  {
    subCategory: '5. Windows, External Doors & Curtain Walling',
    code: 'L20/210',
    title: 'Reinforced Steel Security Entrance Door Assembly',
    description: 'Heavy duty steel security entrance door 900x2100mm complete with multi-point lockset, frame, hinges, and ironmongery',
    defaultElement: 'Doors',
    defaultUnit: 'nr'
  },
  {
    subCategory: '6. Roof Structure & Coverings',
    code: 'G20/110',
    title: 'Structural Timber Roof Trusses, Tie Beams & Purlins',
    description: 'Pressure treated hardwood structural timber framing: Wall plates, tie beams, king posts, rafters, and purlins',
    defaultElement: 'Roofing',
    defaultUnit: 'm²'
  },
  {
    subCategory: '6. Roof Structure & Coverings',
    code: 'H60/210',
    title: '0.55mm Longspan Aluminum Roofing Sheet Coverings',
    description: '0.55mm Thick longspan aluminum step-tile roofing sheets fixed with rubber washers and roofing screws to purlins',
    defaultElement: 'Roofing',
    defaultUnit: 'm²'
  },
  {
    subCategory: '6. Roof Structure & Coverings',
    code: 'H60/220',
    title: 'Aluminum Matching Ridge Caps & Hip Caps',
    description: '0.55mm Thick matching aluminum ridge caps and hip coverings fixed along roof ridges',
    defaultElement: 'Roofing',
    defaultUnit: 'm'
  },
  {
    subCategory: '6. Roof Structure & Coverings',
    code: 'H60/230',
    title: 'Heavy Duty uPVC Eaves Gutters & Rainwater Downpipes',
    description: '150mm Half-round uPVC eaves gutters and 100mm diameter rainwater downpipes complete with brackets and shoe outlets',
    defaultElement: 'Roofing',
    defaultUnit: 'm'
  }
];

// ─── Bill 5: Finishes ───────────────────────────────────────────────────────

export const FINISHES_SUB_CATEGORIES: FinishesSubCategory[] = [
  '1. Wall Finishes (Internal & External)',
  '2. Floor Finishes & Base Trims',
  '3. Ceiling Finishes',
  '4. Painting & Surface Decorations'
];

export const FINISHES_PRESETS: FinishesPreset[] = [
  {
    subCategory: '1. Wall Finishes (Internal & External)',
    code: 'M20/110',
    title: 'Internal 12-15mm Two-Coat Cement-Sand Plaster (1:4 Mix)',
    description: '15mm Thick two-coat cement-sand plastering (1:4 mix) to internal walls, columns, and beams, steel trowelled smooth',
    defaultElement: 'Finishes',
    defaultUnit: 'm²'
  },
  {
    subCategory: '1. Wall Finishes (Internal & External)',
    code: 'M20/120',
    title: 'External 15-20mm Cement-Sand Rendering (1:3 Mix Wood-Float)',
    description: '20mm Thick external cement-sand rendering (1:3 mix) to blockwork and concrete faces with wood-float textured finish',
    defaultElement: 'Finishes',
    defaultUnit: 'm²'
  },
  {
    subCategory: '1. Wall Finishes (Internal & External)',
    code: 'M40/110',
    title: 'Glazed Ceramic/Porcelain Wall Tiling (300×600mm)',
    description: '300x600mm Glazed porcelain wall tiles to bathrooms & kitchens bedded in polymer adhesive with matched waterproof grout',
    defaultElement: 'Finishes',
    defaultUnit: 'm²'
  },
  {
    subCategory: '2. Floor Finishes & Base Trims',
    code: 'M10/110',
    title: 'Cement-Sand Floor Screed (38-50mm Thick 1:3 Mix)',
    description: '50mm Thick cement-sand floor screed (1:3 mix) laid flat to receive tiles or floating floor coverings',
    defaultElement: 'Flooring',
    defaultUnit: 'm²'
  },
  {
    subCategory: '2. Floor Finishes & Base Trims',
    code: 'M40/210',
    title: 'Vitrified Porcelain Floor Tiling (600×600mm)',
    description: '600x600mm Vitrified glazed porcelain floor tiles bedded in polymer tile adhesive with 2mm tile spacers and grouting',
    defaultElement: 'Flooring',
    defaultUnit: 'm²'
  },
  {
    subCategory: '2. Floor Finishes & Base Trims',
    code: 'M40/220',
    title: 'Matching Porcelain Tile Skirting (100mm High)',
    description: '100mm High matching porcelain tile skirting fixed to walls including pencil edge trim',
    defaultElement: 'Flooring',
    defaultUnit: 'm'
  },
  {
    subCategory: '2. Floor Finishes & Base Trims',
    code: 'M40/230',
    title: 'Anti-Slip Ceramic/Porcelain Floor Tiles to Wet Areas',
    description: '300x300mm Anti-slip textured porcelain floor tiles bedded in waterproof tile adhesive to bathroom & terrace floors',
    defaultElement: 'Flooring',
    defaultUnit: 'm²'
  },
  {
    subCategory: '3. Ceiling Finishes',
    code: 'K10/110',
    title: 'Plaster of Paris (POP) / Gypsum Suspended Ceiling',
    description: '12.5mm Gypsum plasterboard suspended ceiling on steel furring framework including tape-and-jointing and skim coat',
    defaultElement: 'Finishes',
    defaultUnit: 'm²'
  },
  {
    subCategory: '3. Ceiling Finishes',
    code: 'K10/120',
    title: 'Decorative POP Perimeter Cornices & Cove Moldings',
    description: '150mm High decorative Plaster of Paris (POP) cornices and cove moldings fixed at wall/ceiling junctions',
    defaultElement: 'Finishes',
    defaultUnit: 'm'
  },
  {
    subCategory: '4. Painting & Surface Decorations',
    code: 'M60/110',
    title: 'Wall Putty Skim Screeding (Level 5 Smooth Finish)',
    description: 'Apply two coats of acrylic wall putty skim filler to internal plastered walls and ceilings, sanded to Level 5 smooth finish',
    defaultElement: 'Painting',
    defaultUnit: 'm²'
  },
  {
    subCategory: '4. Painting & Surface Decorations',
    code: 'M60/120',
    title: 'Internal 3-Coat Acrylic Emulsion / Vinyl Silk Painting',
    description: 'Apply 1 coat acrylic primer sealer and 2 coats of premium silk/matt emulsion paint to internal walls and POP ceilings',
    defaultElement: 'Painting',
    defaultUnit: 'm²'
  },
  {
    subCategory: '4. Painting & Surface Decorations',
    code: 'M60/130',
    title: 'External Weather-Resistant Elastomeric Exterior Painting',
    description: 'Apply 1 coat exterior sealer and 2 coats of weather-resistant elastomeric acrylic masonry paint to rendered external facades',
    defaultElement: 'Painting',
    defaultUnit: 'm²'
  },
  {
    subCategory: '4. Painting & Surface Decorations',
    code: 'M60/140',
    title: 'Gloss Enamel Painting to Timber Doors & Frames',
    description: 'Prime, knot, stop and apply two coats of synthetic gloss enamel paint to timber doors, frames, and architraves',
    defaultElement: 'Painting',
    defaultUnit: 'm²'
  }
];

// ─── Bill 6: Fittings & Joinery ─────────────────────────────────────────────

export const FITTINGS_SUB_CATEGORIES: FittingsSubCategory[] = [
  '1. Internal Doors & Screens',
  '2. Built-In Kitchen Cabinetry & Appliances',
  '3. Bedroom Wardrobes & Storage Closets',
  '4. Restroom, Bathroom & Vanity Accessories',
  '5. Specialized Commercial / Public Joinery'
];

export const FITTINGS_PRESETS: FittingsPreset[] = [
  {
    subCategory: '1. Internal Doors & Screens',
    code: 'L20/310',
    title: 'Solid Core Timber Flush Door Assembly (900×2100mm)',
    description: '900x2100mm Solid core flush timber door leaf lined with hardwood veneer, hardwood frame, architraves, and stops',
    defaultElement: 'Doors',
    defaultUnit: 'nr'
  },
  {
    subCategory: '1. Internal Doors & Screens',
    code: 'P20/110',
    title: 'Architectural Mortise Lockset & Lever Handles',
    description: 'Heavy duty stainless steel mortise sash lock, euro cylinder, master key system, and pair of lever handles',
    defaultElement: 'Doors',
    defaultUnit: 'nr'
  },
  {
    subCategory: '1. Internal Doors & Screens',
    code: 'L20/320',
    title: 'FD30 Fire-Rated Door Assembly with Intumescent Seals',
    description: 'FD30 30-minute fire-rated timber door assembly including intumescent smoke seals, vision panel, and certified self-closer',
    defaultElement: 'Doors',
    defaultUnit: 'nr'
  },
  {
    subCategory: '2. Built-In Kitchen Cabinetry & Appliances',
    code: 'N10/110',
    title: 'Base Kitchen Cabinets (600mm Deep HMR MDF)',
    description: '600mm Deep floor-mounted base kitchen cabinets in HMR MDF with melamine interiors, soft-close drawers, and adjustable legs',
    defaultElement: 'Other',
    defaultUnit: 'm'
  },
  {
    subCategory: '2. Built-In Kitchen Cabinetry & Appliances',
    code: 'N10/120',
    title: 'Polished Granite Kitchen Countertop (30mm Thick)',
    description: '30mm Thick polished natural granite countertop with bullnosed edges, sink cut-out, and 100mm matching stone backsplash',
    defaultElement: 'Finishes',
    defaultUnit: 'm²'
  },
  {
    subCategory: '2. Built-In Kitchen Cabinetry & Appliances',
    code: 'N10/130',
    title: 'Stainless Steel Double-Bowl Kitchen Sink Assembly',
    description: 'Undermount Grade 304 stainless steel double-bowl kitchen sink complete with waste basket strainers and mixer tap connections',
    defaultElement: 'Plumbing',
    defaultUnit: 'nr'
  },
  {
    subCategory: '3. Bedroom Wardrobes & Storage Closets',
    code: 'N11/110',
    title: 'Fitted Full-Height Bedroom Wardrobe (2.4m High)',
    description: '2400mm High full-height built-in bedroom wardrobe in laminated HMR board divided into hanging rails, shelves, and drawers',
    defaultElement: 'Other',
    defaultUnit: 'm'
  },
  {
    subCategory: '4. Restroom, Bathroom & Vanity Accessories',
    code: 'N12/110',
    title: 'Custom Vanity Cabinet with Quartz Countertop & Basin',
    description: 'Custom wall-hung vanity under-sink cabinet with quartz countertop, ceramic undermount basin, and soft-close drawers',
    defaultElement: 'Plumbing',
    defaultUnit: 'nr'
  },
  {
    subCategory: '4. Restroom, Bathroom & Vanity Accessories',
    code: 'L30/210',
    title: '10mm Toughened Glass Shower Enclosure Partition Screen',
    description: '10mm Toughened clear safety glass fixed shower screen with Grade 316 stainless steel wall channels and support bar',
    defaultElement: 'Finishes',
    defaultUnit: 'm²'
  },
  {
    subCategory: '4. Restroom, Bathroom & Vanity Accessories',
    code: 'P21/110',
    title: 'Grade 304 Stainless Steel Bathroom Accessory Set',
    description: 'Grade 304 SS bathroom accessories: Towel rail, toilet paper holder, double robe hook, soap dish holder, and vanity mirror',
    defaultElement: 'Other',
    defaultUnit: 'nr'
  },
  {
    subCategory: '5. Specialized Commercial / Public Joinery',
    code: 'N13/110',
    title: 'Phenolic Compact Laminate (HPL) Toilet Cubicle Partitions',
    description: '12mm Thick solid phenolic compact laminate (HPL) toilet cubicle partition panels with indicator latches and adjustable legs',
    defaultElement: 'Other',
    defaultUnit: 'm²'
  }
];

// ─── Bill 7: Services (MEP) ─────────────────────────────────────────────────

export const SERVICES_SUB_CATEGORIES: ServicesSubCategory[] = [
  '1. Electrical Power & Lighting Installations',
  '2. Plumbing & Public Health Services',
  '3. Heating, Ventilation & Air Conditioning (HVAC)',
  '4. Fire Protection & Life Safety Systems',
  '5. Extra-Low Voltage (ELV) & Building Technology Systems'
];

export const SERVICES_PRESETS: ServicesPreset[] = [
  {
    subCategory: '1. Electrical Power & Lighting Installations',
    code: 'V10/110',
    title: 'Main Low-Voltage Distribution Board (MDB Panel)',
    description: 'Floor-standing Main Low-Voltage (LV) distribution board MDB complete with main ACB incomer and MCCB outgoing circuit breakers',
    defaultElement: 'Electrical',
    defaultUnit: 'nr'
  },
  {
    subCategory: '1. Electrical Power & Lighting Installations',
    code: 'V20/110',
    title: 'Recessed 600×600mm LED Panel Light Luminaire',
    description: 'Recessed 36W 600x600mm LED ceiling panel light luminaire (4000K daylight) complete with driver and ceiling suspension clips',
    defaultElement: 'Electrical',
    defaultUnit: 'nr'
  },
  {
    subCategory: '1. Electrical Power & Lighting Installations',
    code: 'V20/120',
    title: '13A Switched Twin Socket Outlet Point',
    description: '13A Switched twin socket outlet point wired in 3x2.5mm² PVC copper cables pulled through concealed PVC conduits',
    defaultElement: 'Electrical',
    defaultUnit: 'nr'
  },
  {
    subCategory: '2. Plumbing & Public Health Services',
    code: 'S10/110',
    title: 'PPR Water Supply Pipework (25mm Outer Diameter)',
    description: '25mm PN20 Polypropylene Random Copolymer (PPR) cold/hot water supply pipework complete with fusion welded fittings and wall chases',
    defaultElement: 'Plumbing',
    defaultUnit: 'm'
  },
  {
    subCategory: '2. Plumbing & Public Health Services',
    code: 'S20/110',
    title: 'Vitreous China Water Closet (WC) with Concealed Cistern',
    description: 'Wall-hung vitreous china WC pan complete with concealed dual-flush cistern frame, chrome flush plate, and soft-close seat',
    defaultElement: 'Plumbing',
    defaultUnit: 'nr'
  },
  {
    subCategory: '2. Plumbing & Public Health Services',
    code: 'S30/110',
    title: 'uPVC Heavy Duty Soil Drain Stack (110mm Diameter)',
    description: '110mm Heavy-duty uPVC soil & waste discharge stack pipe complete with boss connectors, floor bracketing, and vent cowl cap',
    defaultElement: 'Plumbing',
    defaultUnit: 'm'
  },
  {
    subCategory: '3. Heating, Ventilation & Air Conditioning (HVAC)',
    code: 'U10/110',
    title: 'DX Inverter Split Wall-Mounted Air Conditioner (2.0 HP)',
    description: '2.0 HP Direct Expansion (DX) inverter wall-mounted split AC unit complete with outdoor condenser, wireless remote, and refrigerant piping',
    defaultElement: 'Other',
    defaultUnit: 'nr'
  },
  {
    subCategory: '3. Heating, Ventilation & Air Conditioning (HVAC)',
    code: 'U20/110',
    title: 'Galvanized Sheet Metal Air Ductwork (with Insulation)',
    description: 'Galvanized iron (GI) sheet metal air distribution ductwork insulated externally with 25mm fiberglass acoustic foil blanket',
    defaultElement: 'Other',
    defaultUnit: 'm²'
  },
  {
    subCategory: '4. Fire Protection & Life Safety Systems',
    code: 'W10/110',
    title: 'Addressable Main Fire Alarm Control Panel (FACP)',
    description: '4-Loop intelligent addressable main fire alarm control panel complete with 24-hour battery backup power and LCD display console',
    defaultElement: 'Electrical',
    defaultUnit: 'nr'
  },
  {
    subCategory: '4. Fire Protection & Life Safety Systems',
    code: 'W20/110',
    title: 'ABC Dry Chemical Powder (DCP) Fire Extinguisher (9kg)',
    description: '9kg ABC Dry Chemical Powder (DCP) portable fire extinguisher complete with wall-mounting bracket and pressure gauge',
    defaultElement: 'Other',
    defaultUnit: 'nr'
  },
  {
    subCategory: '5. Extra-Low Voltage (ELV) & Building Technology Systems',
    code: 'W30/110',
    title: 'Cat6A Horizontal UTP Data Cabling (Conduit Run)',
    description: 'Cat6A 4-pair UTP LSZH horizontal data network cable pulled through concealed PVC conduits to floor outlets',
    defaultElement: 'Electrical',
    defaultUnit: 'm'
  },
  {
    subCategory: '5. Extra-Low Voltage (ELV) & Building Technology Systems',
    code: 'W40/110',
    title: 'IP Dome CCTV Camera (4MP Infrared Night Vision)',
    description: '4MP High-definition IP indoor dome CCTV camera complete with infrared night vision, PoE power supply, and junction box',
    defaultElement: 'Electrical',
    defaultUnit: 'nr'
  }
];

// ─── Bill 8: External Works ─────────────────────────────────────────────────

export const EXTERNAL_SUB_CATEGORIES: ExternalSubCategory[] = [
  '1. Site Enclosure & Security (Boundary Fencing & Gates)',
  '2. Paved Areas, Access Roads & Hard Landscaping',
  '3. Surface & Stormwater Drainage Infrastructure',
  '4. Foul Drainage & Waste Disposal Systems',
  '5. External Water Supply & Storage Infrastructure',
  '6. External Electrical Reticulation & Site Lighting',
  '7. Soft Landscaping & External Amenities'
];

export const EXTERNAL_PRESETS: ExternalPreset[] = [
  {
    subCategory: '1. Site Enclosure & Security (Boundary Fencing & Gates)',
    code: 'Q10/110',
    title: '225mm Sandcrete Blockwork Perimeter Boundary Wall (2.4m High)',
    description: '225mm Thick sandcrete blockwork perimeter boundary wall (2.4m high) with RC stiffener columns at 3.0m centers and concrete coping',
    defaultElement: 'Blockwork',
    defaultUnit: 'm²'
  },
  {
    subCategory: '1. Site Enclosure & Security (Boundary Fencing & Gates)',
    code: 'Q10/120',
    title: 'Mild Steel Motorized Vehicular Sliding Gate Assembly (5.0m Wide)',
    description: '5.0m Wide mild steel vehicular sliding gate complete with bottom guide track, heavy duty lockset, and electric motor drive unit',
    defaultElement: 'Doors',
    defaultUnit: 'nr'
  },
  {
    subCategory: '2. Paved Areas, Access Roads & Hard Landscaping',
    code: 'Q20/110',
    title: '80mm Heavy-Duty Interlocking Concrete Paving Stones (50 N/mm²)',
    description: '80mm Heavy-duty interlocking paving stones bedded on 50mm sharp sand layer over 150mm compacted laterite base course',
    defaultElement: 'Finishes',
    defaultUnit: 'm²'
  },
  {
    subCategory: '2. Paved Areas, Access Roads & Hard Landscaping',
    code: 'Q20/120',
    title: 'Precast Concrete Road Kerbs (150×300×450mm)',
    description: 'Precast concrete road kerbs (150x300x450mm) bedded and backed with unreinforced concrete haunching along driveways',
    defaultElement: 'Concrete',
    defaultUnit: 'm'
  },
  {
    subCategory: '3. Surface & Stormwater Drainage Infrastructure',
    code: 'Q30/110',
    title: 'Open Trapezoidal Reinforced Concrete U-Drain Channel (600×600mm)',
    description: 'In-situ reinforced concrete rectangular open stormwater U-drain channel (600x600mm internal size) including trench excavation',
    defaultElement: 'Excavation',
    defaultUnit: 'm'
  },
  {
    subCategory: '4. Foul Drainage & Waste Disposal Systems',
    code: 'Q31/110',
    title: 'Heavy Duty uPVC Underground Sewer Main Pipe (160mm Diameter)',
    description: '160mm Class 41 heavy-duty uPVC underground main sewer pipe laid in sand-bedded trenches to inspection manholes',
    defaultElement: 'Plumbing',
    defaultUnit: 'm'
  },
  {
    subCategory: '4. Foul Drainage & Waste Disposal Systems',
    code: 'Q31/120',
    title: 'Reinforced Concrete Septic Tank & Soakaway Pit System',
    description: 'Construct reinforced concrete underground 3-compartment septic tank (20-user capacity) and honeycomb blockwork soakaway pit',
    defaultElement: 'Plumbing',
    defaultUnit: 'sum'
  },
  {
    subCategory: '5. External Water Supply & Storage Infrastructure',
    code: 'Q40/110',
    title: 'Deep Well Borehole Drilling & Submersible Pump Installation',
    description: 'Drill deep well water borehole (100m depth bracket) complete with casing, gravel pack, submersible pump, and control panel',
    defaultElement: 'Plumbing',
    defaultUnit: 'sum'
  },
  {
    subCategory: '5. External Water Supply & Storage Infrastructure',
    code: 'Q40/120',
    title: 'Structural Steel Elevated Water Tank Tower (9.0m High)',
    description: '9.0m High structural steel elevated water tank tower staging complete with platform, ladder, safety cage, and 10,000L tank',
    defaultElement: 'Steelwork',
    defaultUnit: 'sum'
  },
  {
    subCategory: '6. External Electrical Reticulation & Site Lighting',
    code: 'Q50/110',
    title: 'Standalone Solar LED Street Light Pole (6.0m High)',
    description: '6.0m High standalone galvanized steel solar street light pole complete with 60W LED luminaire, PV panel, lithium battery, and concrete base',
    defaultElement: 'Electrical',
    defaultUnit: 'nr'
  },
  {
    subCategory: '7. Soft Landscaping & External Amenities',
    code: 'Q60/110',
    title: 'Topsoil Spreading & Natural Carpet Grass Turf Sodding',
    description: 'Spread 150mm thick preserved topsoil and lay natural carpet grass sods including rolling and initial 30-day watering',
    defaultElement: 'Finishes',
    defaultUnit: 'm²'
  }
];

// ─── Bill 9: Provisional / PC Sums ──────────────────────────────────────────

export const PROVISIONAL_SUB_CATEGORIES: ProvisionalSubCategory[] = [
  '1. Prime Cost (PC) Sums (Nominated Packages & Equipment)',
  '2. Defined & Undefined Provisional Sums',
  '3. Daywork Schedule (Contingency Labor, Plant & Material)'
];

export const PROVISIONAL_PRESETS: ProvisionalPreset[] = [
  {
    subCategory: '1. Prime Cost (PC) Sums (Nominated Packages & Equipment)',
    code: 'Z10/110',
    title: 'Prime Cost (PC) Sum: Passenger Elevator / Lift Package',
    description: 'Prime Cost (PC) Sum for supply and installation of 10-person gearless passenger elevator by nominated specialist subcontractor',
    defaultElement: 'Other',
    defaultUnit: 'sum'
  },
  {
    subCategory: '1. Prime Cost (PC) Sums (Nominated Packages & Equipment)',
    code: 'Z10/120',
    title: 'Main Contractor Profit & Attendance on Nominated PC Packages',
    description: 'Main Contractor profit markup (5%) and general site attendance/power/storage for nominated specialist packages',
    defaultElement: 'Other',
    defaultUnit: 'sum'
  },
  {
    subCategory: '2. Defined & Undefined Provisional Sums',
    code: 'Z20/110',
    title: 'Defined Provisional Sum: Subsoil Ground Stabilization',
    description: 'Defined Provisional Sum for localized subsoil stabilization and geotextile soil reinforcement following excavation',
    defaultElement: 'Excavation',
    defaultUnit: 'sum'
  },
  {
    subCategory: '2. Defined & Undefined Provisional Sums',
    code: 'Z20/120',
    title: 'Undefined Provisional Sum: Unmapped Buried Utility Diversion',
    description: 'Undefined Provisional Sum for unforeseen diversion and re-routing of live underground public utility services',
    defaultElement: 'Other',
    defaultUnit: 'sum'
  },
  {
    subCategory: '3. Daywork Schedule (Contingency Labor, Plant & Material)',
    code: 'Z30/110',
    title: 'Daywork Schedule: Artisan Gang & Skilled Labor Allowance',
    description: 'Daywork labor allowance for urgent unmeasured site instructions (Foreman, Mason, Carpenter, Electrician, Plumber)',
    defaultElement: 'Other',
    defaultUnit: 'sum'
  },
  {
    subCategory: '3. Daywork Schedule (Contingency Labor, Plant & Material)',
    code: 'Z30/120',
    title: 'Daywork Schedule: Heavy Plant & Equipment Hire Allowance',
    description: 'Daywork plant hire allowance for excavator, mobile crane, dewatering pump, and tipper truck including fuel & operator',
    defaultElement: 'Other',
    defaultUnit: 'sum'
  }
];

// ─── Material Presets ────────────────────────────────────────────────────────

export const MATERIAL_PRESETS: MaterialPreset[] = [
  // 1. Substructure & Earthworks
  { name: 'Machine Excavation in Normal Soil', element: 'Excavation', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 2200, unit: 'm³' },
  { name: 'Hardcore Filling & Compaction (300mm)', element: 'Substructure', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 4500, unit: 'm²' },
  { name: '1000g DPM Polyethylene Membrane', element: 'Substructure', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 1200, unit: 'm²' },
  { name: 'In-Situ Concrete Footing (1:2:4 Mix)', element: 'Concrete', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 78000, unit: 'm³' },

  // 2. Superstructure — Concrete Works
  { name: 'Structural Column In-Situ Concrete (Grade 25)', element: 'Concrete', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 85000, unit: 'm³' },
  { name: 'Sawn Timber Formwork to Beam & Slab', element: 'Concrete', lengthM: 2.44, widthM: 1.22, unitPriceEstimate: 6500, unit: 'm²' },
  { name: 'High-Tensile Rebar (Y12 / Y16 Cut & Bent)', element: 'Steelwork', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 1250000, unit: 'ton' },

  // 3. Superstructure — Masonry & Walling
  { name: '9" Sandcrete Hollow Block (450 × 225mm)', element: 'Blockwork', lengthM: 0.45, widthM: 0.225, unitPriceEstimate: 850, unit: 'm²' },
  { name: '6" Sandcrete Hollow Block (450 × 150mm)', element: 'Blockwork', lengthM: 0.45, widthM: 0.15, unitPriceEstimate: 720, unit: 'm²' },
  { name: 'Facing Brickwork in Mortar (215 × 102.5mm)', element: 'Blockwork', lengthM: 0.215, widthM: 0.065, unitPriceEstimate: 350, unit: 'm²' },

  // 4. Superstructure — Roofing & Waterproofing
  { name: '0.55mm Longspan Aluminum Roofing Sheet', element: 'Roofing', lengthM: 3.60, widthM: 1.00, unitPriceEstimate: 14500, unit: 'm²' },
  { name: 'Stone-Coated Roof Tiles (Milano/Bond)', element: 'Roofing', lengthM: 1.35, widthM: 0.42, unitPriceEstimate: 6800, unit: 'm²' },
  { name: 'Timber Purlins & Rafters Framework', element: 'Roofing', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 5200, unit: 'm' },
  { name: 'Bituminous Waterproofing Membrane', element: 'Roofing', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 4800, unit: 'm²' },

  // 5. Superstructure — Carpentry, Joinery & Ironmongery
  { name: 'Hardwood Timber Door Frame (75 × 100mm)', element: 'Doors', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 28000, unit: 'nr' },
  { name: 'Solid Core Hardwood Door (900 × 2100mm)', element: 'Doors', lengthM: 0.90, widthM: 2.10, unitPriceEstimate: 95000, unit: 'nr' },
  { name: 'Mortise Lockset & Architectural Handles', element: 'Doors', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 24000, unit: 'nr' },

  // 6. Superstructure — Metalwork & Windows
  { name: 'Aluminum Sliding Window (1200 × 1200mm)', element: 'Windows', lengthM: 1.20, widthM: 1.20, unitPriceEstimate: 65000, unit: 'm²' },
  { name: 'Structural Glass Curtain Wall Glazing', element: 'Windows', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 120000, unit: 'm²' },
  { name: 'Stainless Steel Handrail Balustrade', element: 'Steelwork', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 45000, unit: 'm' },

  // 7. Finishes (Internal & External)
  { name: 'Cement-Sand Plastering / Screeding (20mm)', element: 'Finishes', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 2800, unit: 'm²' },
  { name: 'Porcelain Floor Tile (600 × 600mm)', element: 'Flooring', lengthM: 0.60, widthM: 0.60, unitPriceEstimate: 4200, unit: 'm²' },
  { name: 'Ceramic Wall Tile (300 × 600mm)', element: 'Finishes', lengthM: 0.60, widthM: 0.30, unitPriceEstimate: 3200, unit: 'm²' },
  { name: 'POP Suspended Ceiling & Cornices', element: 'Finishes', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 6500, unit: 'm²' },
  { name: 'Emulsion Paint (2 Coats Internal)', element: 'Painting', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 1800, unit: 'm²' },

  // 8. Mechanical & Plumbing Installations
  { name: 'Water Closet (WC) Suite & Fittings', element: 'Plumbing', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 110000, unit: 'nr' },
  { name: 'PPR Water Pipework (25mm Diameter)', element: 'Plumbing', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 3500, unit: 'm' },
  { name: '1.5HP Split Unit Air Conditioner (R410A)', element: 'Plumbing', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 420000, unit: 'nr' },

  // 9. Electrical & Low-Voltage (ELV) Installations
  { name: '12-Way Distribution Board (TPN MDB)', element: 'Electrical', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 185000, unit: 'nr' },
  { name: '2.5mm² Copper Building Cable (100m Roll)', element: 'Electrical', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 38000, unit: 'm' },
  { name: '600x600mm LED Panel Light Fixture', element: 'Electrical', lengthM: 0.60, widthM: 0.60, unitPriceEstimate: 16500, unit: 'nr' },
  { name: 'CCTV IP Dome Camera & Wiring Point', element: 'Electrical', lengthM: 1.0, widthM: 1.0, unitPriceEstimate: 65000, unit: 'nr' },

  // 10. External Works & Civil Infrastructure
  { name: 'Interlocking Paving Stones (60mm)', element: 'Finishes', lengthM: 0.20, widthM: 0.10, unitPriceEstimate: 5800, unit: 'm²' },
  { name: 'Precast Edge Kerb Block (500 × 250mm)', element: 'Finishes', lengthM: 0.50, widthM: 0.25, unitPriceEstimate: 3200, unit: 'm' },
  { name: 'Perimeter Wall Blockwork & Coping', element: 'Blockwork', lengthM: 0.45, widthM: 0.225, unitPriceEstimate: 14500, unit: 'm²' }
];
