import { ItemCatalogEntry } from '../types/itemCatalog';

export const INITIAL_ITEM_CATALOG: ItemCatalogEntry[] = [
  // Bill 1: Preliminaries
  {
    id: 'cat-101',
    code: 'A10/110',
    boqSection: 'Bill 1: Preliminaries',
    subCategory: '1. Particulars, Contractual & Statutory Requirements',
    element: 'Other',
    title: 'Insurances & Performance Bonds',
    standardDescription: 'Contractor All Risk (CAR) Insurance, 3rd-party public liability insurance, and Performance Bond provision',
    defaultUnit: 'sum',
    categoryTags: ['insurance', 'car', 'bond', 'preliminaries'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },
  {
    id: 'cat-102',
    code: 'A20/110',
    boqSection: 'Bill 1: Preliminaries',
    subCategory: '2. Site Establishment & Temporary Facilities',
    element: 'Other',
    title: 'Temporary Site Offices (Furnished)',
    standardDescription: 'Provide, erect, furnish, air condition and maintain temporary office accommodation for Resident Engineers, Consultants, and Contractor staff',
    defaultUnit: 'sum',
    categoryTags: ['office', 'site office', 'temporary', 'preliminaries'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },
  {
    id: 'cat-103',
    code: 'A20/120',
    boqSection: 'Bill 1: Preliminaries',
    subCategory: '2. Site Establishment & Temporary Facilities',
    element: 'Other',
    title: 'Site Security Fencing & Perimeter Hoarding',
    standardDescription: 'Erect and maintain 2.40m high timber/corrugated perimeter hoarding around site boundary with double vehicular access gates',
    defaultUnit: 'm',
    categoryTags: ['hoarding', 'fencing', 'boundary', 'preliminaries'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },

  // Bill 3: Substructure
  {
    id: 'cat-301',
    code: 'D20/110',
    boqSection: 'Bill 3: Substructure',
    subCategory: '1. Earthworks & Excavation',
    element: 'Excavation',
    title: 'Topsoil Stripping (150-300mm Deep)',
    standardDescription: 'Excavate topsoil average 200mm deep over building footprint and preserve on site for landscaping reuse',
    defaultUnit: 'm²',
    categoryTags: ['topsoil', 'stripping', 'excavation', 'earthworks'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },
  {
    id: 'cat-302',
    code: 'D20/120',
    boqSection: 'Bill 3: Substructure',
    subCategory: '1. Earthworks & Excavation',
    element: 'Excavation',
    title: 'Strip Foundation Trench Excavation (0.00-1.50m Deep)',
    standardDescription: 'Trench excavation in ordinary soil not exceeding 1.50m deep for strip foundation footings',
    defaultUnit: 'm³',
    categoryTags: ['trench', 'excavation', 'strip footing', 'substructure'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },
  {
    id: 'cat-303',
    code: 'E10/120',
    boqSection: 'Bill 3: Substructure',
    subCategory: '3. Concrete Work (In-Situ)',
    element: 'Concrete',
    title: 'Reinforced Concrete in Strip Footings (Grade C25/C30)',
    standardDescription: 'Reinforced in-situ concrete (Grade C25/30 - 20mm aggregate) poured in strip foundation footings',
    defaultUnit: 'm³',
    categoryTags: ['concrete', 'strip footing', 'substructure', 'c25'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },
  {
    id: 'cat-304',
    code: 'E30/110',
    boqSection: 'Bill 3: Substructure',
    subCategory: '4. Reinforcement (Rebar & Fabric Mesh)',
    element: 'Steelwork',
    title: 'High Yield Deformed Rebar Y12-Y16 (Foundation Bars)',
    standardDescription: 'High-yield deformed steel bar reinforcement Y12/Y16 bent and placed in strip footings, pad bases and column necks',
    defaultUnit: 'kg',
    categoryTags: ['rebar', 'steel', 'foundation', 'y12', 'y16'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },
  {
    id: 'cat-305',
    code: 'F10/110',
    boqSection: 'Bill 3: Substructure',
    subCategory: '6. Substructure Masonry & Blockwork',
    element: 'Blockwork',
    title: '225mm Solid-Filled Sandcrete Foundation Footing Wall',
    standardDescription: '225mm Thick sandcrete hollow blockwork filled solid with Grade 1:3:6 concrete core in 1:3 cement mortar up to DPC level',
    defaultUnit: 'm²',
    categoryTags: ['blockwork', 'sandcrete', 'foundation wall', 'solid filled'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },

  // Bill 4: Superstructure
  {
    id: 'cat-401',
    code: 'E10/210',
    boqSection: 'Bill 4: Superstructure',
    subCategory: '1. Reinforced Concrete Frame (Structural Elements)',
    element: 'Concrete',
    title: 'Reinforced Concrete Columns (Grade C25/C30)',
    standardDescription: 'Reinforced in-situ concrete Grade C25/30 in vertical square/rectangular columns including placing and vibrated compaction',
    defaultUnit: 'm³',
    categoryTags: ['concrete', 'column', 'superstructure', 'c25'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },
  {
    id: 'cat-402',
    code: 'F10/210',
    boqSection: 'Bill 4: Superstructure',
    subCategory: '3. Vertical Enclosures (Blockwork & Brickwork)',
    element: 'Blockwork',
    title: '225mm (9") Hollow Sandcrete Blockwork External Walls',
    standardDescription: '225mm Thick hollow sandcrete blockwork in 1:4 cement mortar with plasticizer laid in stretcher bond',
    defaultUnit: 'm²',
    categoryTags: ['blockwork', '9 inch block', 'external wall', 'superstructure'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },
  {
    id: 'cat-403',
    code: 'F10/220',
    boqSection: 'Bill 4: Superstructure',
    subCategory: '3. Vertical Enclosures (Blockwork & Brickwork)',
    element: 'Blockwork',
    title: '150mm (6") Hollow Sandcrete Blockwork Internal Partitions',
    standardDescription: '150mm Thick hollow sandcrete blockwork internal dividing partition walls bedded in 1:4 cement mortar',
    defaultUnit: 'm²',
    categoryTags: ['blockwork', '6 inch block', 'internal partition', 'superstructure'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },
  {
    id: 'cat-404',
    code: 'H60/210',
    boqSection: 'Bill 4: Superstructure',
    subCategory: '6. Roof Structure & Coverings',
    element: 'Roofing',
    title: '0.55mm Longspan Aluminum Roofing Sheet Coverings',
    standardDescription: '0.55mm Thick longspan aluminum step-tile roofing sheets fixed with rubber washers and roofing screws to purlins',
    defaultUnit: 'm²',
    categoryTags: ['roofing', 'longspan', 'aluminum', 'step tile'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },

  // Bill 5: Finishes
  {
    id: 'cat-501',
    code: 'M20/110',
    boqSection: 'Bill 5: Finishes',
    subCategory: '1. Wall Finishes (Internal & External)',
    element: 'Finishes',
    title: 'Internal 12-15mm Two-Coat Cement-Sand Plaster (1:4 Mix)',
    standardDescription: '15mm Thick two-coat cement-sand plastering (1:4 mix) to internal walls, columns, and beams, steel trowelled smooth',
    defaultUnit: 'm²',
    categoryTags: ['plaster', 'internal wall', 'cement sand', 'finishes'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },
  {
    id: 'cat-502',
    code: 'M40/210',
    boqSection: 'Bill 5: Finishes',
    subCategory: '2. Floor Finishes & Base Trims',
    element: 'Flooring',
    title: 'Vitrified Porcelain Floor Tiling (600×600mm)',
    standardDescription: '600x600mm Vitrified glazed porcelain floor tiles bedded in polymer tile adhesive with 2mm tile spacers and grouting',
    defaultUnit: 'm²',
    categoryTags: ['tiling', 'porcelain tile', 'floor tile', '600x600'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },
  {
    id: 'cat-503',
    code: 'M60/120',
    boqSection: 'Bill 5: Finishes',
    subCategory: '4. Painting & Surface Decorations',
    element: 'Painting',
    title: 'Internal 3-Coat Acrylic Emulsion / Vinyl Silk Painting',
    standardDescription: 'Apply 1 coat acrylic primer sealer and 2 coats of premium silk/matt emulsion paint to internal walls and POP ceilings',
    defaultUnit: 'm²',
    categoryTags: ['painting', 'emulsion paint', 'internal painting', 'decorations'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },

  // Bill 6: Fittings
  {
    id: 'cat-601',
    code: 'L20/310',
    boqSection: 'Bill 6: Fittings & Joinery',
    subCategory: '1. Internal Doors & Screens',
    element: 'Doors',
    title: 'Solid Core Timber Flush Door Assembly (900×2100mm)',
    standardDescription: '900x2100mm Solid core flush timber door leaf lined with hardwood veneer, hardwood frame, architraves, and stops',
    defaultUnit: 'nr',
    categoryTags: ['door', 'timber door', 'flush door', 'joinery'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },

  // Bill 7: Services
  {
    id: 'cat-701',
    code: 'V10/110',
    boqSection: 'Bill 7: Services (MEP)',
    subCategory: '1. Electrical Power & Lighting Installations',
    element: 'Electrical',
    title: 'Main Low-Voltage Distribution Board (MDB Panel)',
    standardDescription: 'Floor-standing Main Low-Voltage (LV) distribution board MDB complete with main ACB incomer and MCCB outgoing circuit breakers',
    defaultUnit: 'nr',
    categoryTags: ['electrical', 'mdb', 'switchboard', 'distribution board'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },

  // Bill 8: External Works
  {
    id: 'cat-801',
    code: 'Q10/110',
    boqSection: 'Bill 8: External Works',
    subCategory: '1. Site Enclosure & Security (Boundary Fencing & Gates)',
    element: 'Blockwork',
    title: '225mm Sandcrete Blockwork Perimeter Boundary Wall (2.4m High)',
    standardDescription: '225mm Thick sandcrete blockwork perimeter boundary wall (2.4m high) with RC stiffener columns at 3.0m centers and concrete coping',
    defaultUnit: 'm²',
    categoryTags: ['boundary wall', 'perimeter fence', 'blockwork', 'external works'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },

  // Bill 9: Provisional Sums
  {
    id: 'cat-901',
    code: 'Z10/110',
    boqSection: 'Bill 9: Provisional / PC Sums',
    subCategory: '1. Prime Cost (PC) Sums (Nominated Packages & Equipment)',
    element: 'Other',
    title: 'Prime Cost (PC) Sum: Passenger Elevator / Lift Package',
    standardDescription: 'Prime Cost (PC) Sum for supply and installation of 10-person gearless passenger elevator by nominated specialist subcontractor',
    defaultUnit: 'sum',
    categoryTags: ['pc sum', 'elevator', 'lift', 'nominated subcontractor'],
    createdAt: '2026-08-17T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  }
];
