import { Project, TakingOffItem, MarketPriceItem, LaborRateItem } from '../types/takingOff';

export const INITIAL_LABOR_RATES: LaborRateItem[] = [
  {
    id: 'lab-mso-01',
    code: 'LAB-MSO-01',
    tradeTitle: 'Master Blocklayer / Mason Gang (1 Mason + 1 Helper)',
    category: 'Masonry & Blockwork',
    dailyGangRate: 14500,
    dailyOutputUnitArea: 16,
    unit: 'm²',
    derivedLaborRatePerUnit: 3500,
    skillLevel: 'Master Artisan',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'lab-til-02',
    code: 'LAB-TIL-02',
    tradeTitle: 'Professional Tiler & Screeder Gang (1 Tiler + 1 Helper)',
    category: 'Tiling & Finishes',
    dailyGangRate: 18000,
    dailyOutputUnitArea: 14,
    unit: 'm²',
    derivedLaborRatePerUnit: 4200,
    skillLevel: 'Skilled Gang',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'lab-stl-03',
    code: 'LAB-STL-03',
    tradeTitle: 'Steel Fixer / Rebar Bending & Tying Gang',
    category: 'Steelwork & Rebar',
    dailyGangRate: 22000,
    dailyOutputUnitArea: 250,
    unit: 'kg',
    derivedLaborRatePerUnit: 250,
    skillLevel: 'Skilled Gang',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'lab-crp-04',
    code: 'LAB-CRP-04',
    tradeTitle: 'Formwork Carpenter & Shuttering Gang',
    category: 'Concreting & Formwork',
    dailyGangRate: 16500,
    dailyOutputUnitArea: 18,
    unit: 'm²',
    derivedLaborRatePerUnit: 3200,
    skillLevel: 'Skilled Gang',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'lab-rf-05',
    code: 'LAB-RF-05',
    tradeTitle: 'Aluminum Roofing Installer Gang',
    category: 'Roofing',
    dailyGangRate: 17500,
    dailyOutputUnitArea: 25,
    unit: 'm²',
    derivedLaborRatePerUnit: 3500,
    skillLevel: 'Master Artisan',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'lab-pnt-06',
    code: 'LAB-PNT-06',
    tradeTitle: 'Painter & Surface Prep Decorator',
    category: 'Painting & Decorating',
    dailyGangRate: 12000,
    dailyOutputUnitArea: 35,
    unit: 'm²',
    derivedLaborRatePerUnit: 1200,
    skillLevel: 'Semi-Skilled',
    lastUpdated: '2026-08-17T09:00:00Z'
  }
];

export const INITIAL_MARKET_PRICES: MarketPriceItem[] = [
  {
    id: 'mat-cem-01',
    code: 'MAT-CEM-01',
    name: 'Dangote Ordinary Portland Cement (50kg Bag)',
    category: 'Binders & Aggregates',
    unit: '50kg Bag',
    currentPrice: 12800,
    marketLocation: 'Lagos & Environs',
    supplierSource: 'Dangote Cement Depot / Major Distributor',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'mat-snd-02',
    code: 'MAT-SND-02',
    name: 'Clean Sharp Sand (Screened for Mortar & Concreting)',
    category: 'Binders & Aggregates',
    unit: 'm³',
    currentPrice: 16500,
    marketLocation: 'Lagos & Ogun Axis',
    supplierSource: 'River Sand Dredging Site',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'mat-grn-03',
    code: 'MAT-GRN-03',
    name: 'Crushed Granite Aggregate (3/4" - 20mm)',
    category: 'Binders & Aggregates',
    unit: 'Ton',
    currentPrice: 22500,
    marketLocation: 'Abeokuta Quarry / Lagos',
    supplierSource: 'Quarry Site Delivery',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'mat-blk-04',
    code: 'MAT-BLK-04',
    name: '9" Standard Sandcrete Hollow Block (450 × 225 × 225mm)',
    category: 'Masonry & Blocks',
    unit: 'Piece (nr)',
    currentPrice: 850,
    marketLocation: 'Commercial Block Industry Lagos',
    supplierSource: 'Vibrated Block Factory',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'mat-blk-05',
    code: 'MAT-BLK-05',
    name: '6" Sandcrete Hollow Partition Block (450 × 150 × 225mm)',
    category: 'Masonry & Blocks',
    unit: 'Piece (nr)',
    currentPrice: 720,
    marketLocation: 'Commercial Block Industry Lagos',
    supplierSource: 'Vibrated Block Factory',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'mat-stl-06',
    code: 'MAT-STL-06',
    name: 'High-Yield Deformed Steel Rebar (Y12 / Y16 / Y20)',
    category: 'Metals & Steel',
    unit: 'Ton',
    currentPrice: 1250000,
    marketLocation: 'Mainland Steel Market Lagos',
    supplierSource: 'Prime Steel Rolling Mills',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'mat-rf-07',
    code: 'MAT-RF-07',
    name: '0.55mm Thick Longspan Aluminum Roofing Sheet',
    category: 'Roofing',
    unit: 'm²',
    currentPrice: 14500,
    marketLocation: 'Aluminum Rolling Mill Factory',
    supplierSource: 'Tower Aluminum / First Aluminum',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'mat-til-08',
    code: 'MAT-TIL-08',
    name: 'Glazed Porcelain Floor Tile (600 × 600mm)',
    category: 'Finishes & Tiles',
    unit: 'Piece (nr)',
    currentPrice: 3800,
    marketLocation: 'Orile Tile Market Lagos',
    supplierSource: 'Royal Ceramics / Imported',
    lastUpdated: '2026-08-17T09:00:00Z'
  },
  {
    id: 'mat-adh-09',
    code: 'MAT-ADH-09',
    name: 'Standard Tile Cement Adhesive Bag (20kg Bag)',
    category: 'Finishes & Tiles',
    unit: '20kg Bag',
    currentPrice: 5200,
    marketLocation: 'Building Materials Market',
    supplierSource: 'Super Set Tile Adhesive',
    lastUpdated: '2026-08-17T09:00:00Z'
  }
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'prj-101',
    projectCode: 'PRJ-EKO-01',
    name: 'Eko Atlantic Horizon Luxury Tower',
    clientName: 'Eko Atlantic Development Corp',
    location: 'Victoria Island, Lagos',
    startDate: '2026-03-01',
    completionDate: '2027-09-30',
    status: 'Active',
    budget: 450000000,
    description: 'High-rise residential and commercial luxury tower development consisting of 18 suspended floors, basement parking, and rooftop pool.',
    createdByUserId: 'usr-003',
    createdByUserName: 'Chidimma Okonkwo (MNIQS)',
    drawings: [
      {
        id: 'drw-101',
        projectId: 'prj-101',
        drawingNumber: 'A-101',
        title: 'Ground Floor Architectural Plan & Blockwork Layout',
        category: 'Architectural',
        scale: '1:100',
        fileUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        fileName: 'A101_Ground_Floor_Plan.pdf',
        fileType: 'image',
        uploadedAt: '2026-08-17T10:00:00Z'
      },
      {
        id: 'drw-102',
        projectId: 'prj-101',
        drawingNumber: 'S-201',
        title: 'Foundation Strip Footing & Column Base Reinforcement Plan',
        category: 'Structural',
        scale: '1:50',
        fileUrl: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
        fileName: 'S201_Substructure_Foundation.pdf',
        fileType: 'image',
        uploadedAt: '2026-08-17T10:30:00Z'
      }
    ]
  },
  {
    id: 'prj-102',
    projectCode: 'PRJ-LKK-02',
    name: 'Lekki Commercial Mall Phase 2',
    clientName: 'Prime Properties West Africa Ltd',
    location: 'Lekki Expressway, Lagos',
    startDate: '2026-05-15',
    completionDate: '2027-04-15',
    status: 'Active',
    budget: 280000000,
    description: 'Commercial shopping mall complex with pre-stressed concrete frame, glass curtain walling, and external interlocking paved parking.',
    createdByUserId: 'usr-002',
    createdByUserName: 'Babajide Adeleke (FNIS)',
    drawings: [
      {
        id: 'drw-201',
        projectId: 'prj-102',
        drawingNumber: 'A-002',
        title: 'Mall Level 1 Floor Plan & Store Layout',
        category: 'Architectural',
        scale: '1:100',
        fileUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=1200&q=80',
        fileName: 'A002_Mall_Level1_Layout.pdf',
        fileType: 'image',
        uploadedAt: '2026-08-17T11:00:00Z'
      }
    ]
  },
  {
    id: 'prj-103',
    projectCode: 'PRJ-ABJ-03',
    name: 'Maitama Luxury Villa Extension',
    clientName: 'Highland Estates & Infrastructure',
    location: 'Maitama District, Abuja',
    startDate: '2026-06-01',
    completionDate: '2027-01-31',
    status: 'Planning',
    budget: 165000000,
    description: 'Residential villa extension project comprising substructure footings, superstructure brickwork, external swimming pool, and landscaping.',
    createdByUserId: 'usr-004',
    createdByUserName: 'Emmanuel Danjuma'
  }
];

export const INITIAL_TAKING_OFF_ITEMS: TakingOffItem[] = [
  // BILL 1: PRELIMINARIES & GENERAL CONDITIONS
  {
    id: 'tak-1000a',
    projectId: 'prj-101',
    boqSection: 'Bill 1: Preliminaries',
    preliminariesSubCategory: '1. Particulars, Contractual & Statutory Requirements',
    itemReference: 'TAK-PRE-01',
    element: 'Other',
    description: 'Contractor All Risk (CAR) Insurance, 3rd-party public liability insurance, and Performance Bond provision',
    location: 'Project Site Wide',
    classificationCode: 'A10/110',
    unit: 'sum',
    timesing: 1,
    deductions: [],
    wastePercentage: 0.0,
    createdAt: '2026-08-10T08:00:00Z',
    updatedAt: '2026-08-10T08:00:00Z'
  },
  {
    id: 'tak-1000b',
    projectId: 'prj-101',
    boqSection: 'Bill 1: Preliminaries',
    preliminariesSubCategory: '2. Site Establishment & Temporary Facilities',
    itemReference: 'TAK-PRE-02',
    element: 'Other',
    description: 'Provide, erect, furnish, air condition and maintain temporary office accommodation for Resident Engineers, Consultants, and Contractor staff',
    location: 'Site Entrance Compound',
    classificationCode: 'A20/110',
    unit: 'sum',
    timesing: 1,
    deductions: [],
    wastePercentage: 0.0,
    createdAt: '2026-08-11T09:00:00Z',
    updatedAt: '2026-08-11T09:00:00Z'
  },
  {
    id: 'tak-1000c',
    projectId: 'prj-101',
    boqSection: 'Bill 1: Preliminaries',
    preliminariesSubCategory: '2. Site Establishment & Temporary Facilities',
    itemReference: 'TAK-PRE-03',
    element: 'Other',
    description: 'Erect and maintain 2.40m high timber/corrugated perimeter hoarding around site boundary with double vehicular access gates',
    location: 'Perimeter Boundary Fence Line',
    classificationCode: 'A20/120',
    unit: 'm',
    timesing: 1,
    length: 185.0,
    deductions: [],
    wastePercentage: 0.0,
    createdAt: '2026-08-11T10:30:00Z',
    updatedAt: '2026-08-11T10:30:00Z'
  },
  {
    id: 'tak-1000d',
    projectId: 'prj-101',
    boqSection: 'Bill 1: Preliminaries',
    preliminariesSubCategory: '3. Temporary Services & Utilities',
    itemReference: 'TAK-PRE-04',
    element: 'Other',
    description: 'Provide main diesel generator power setup, distribution boards, site task illumination, and running fuel costs',
    location: 'Central Generator Shed',
    classificationCode: 'A30/110',
    unit: 'sum',
    timesing: 1,
    deductions: [],
    wastePercentage: 0.0,
    createdAt: '2026-08-11T14:00:00Z',
    updatedAt: '2026-08-11T14:00:00Z'
  },

  // BILL 4: SUPERSTRUCTURE & MEASURED TRADES
  {
    id: 'tak-1001',
    projectId: 'prj-101',
    boqSection: 'Bill 4: Superstructure',
    itemReference: 'TAK-1001',
    element: 'Blockwork',
    description: '225mm Thick Hollow Sandcrete Blockwork in 1:4 cement mortar with plasticizer laying in stretcher bond',
    location: 'Ground Floor External Perimeter Walls',
    classificationCode: 'F10/110',
    unit: 'm²',
    timesing: 2,
    length: 28.5,
    height: 3.2,
    deductions: [
      { id: 'ded-1', description: 'Window W1 Opening (2.0 x 1.5m)', timesing: 4, length: 2.0, height: 1.5 },
      { id: 'ded-2', description: 'Entrance Door D1 Void (1.2 x 2.1m)', timesing: 1, length: 1.2, height: 2.1 }
    ],
    wastePercentage: 5.0,
    createdAt: '2026-08-12T10:00:00Z',
    updatedAt: '2026-08-12T10:00:00Z'
  },
  {
    id: 'tak-1002',
    projectId: 'prj-101',
    boqSection: 'Bill 4: Superstructure',
    itemReference: 'TAK-1002',
    element: 'Concrete',
    description: 'Grade C25/30 Reinforced Concrete in suspended floor slab including placing, compacting and curing',
    location: 'First Floor Suspended Slab - Grid A-D/1-4',
    classificationCode: 'E10/220',
    unit: 'm³',
    timesing: 1,
    length: 18.0,
    width: 12.5,
    height: 0.2,
    deductions: [
      { id: 'ded-3', description: 'Stairwell Duct Opening (2.5 x 1.5m)', timesing: 1, length: 2.5, height: 1.5 }
    ],
    wastePercentage: 3.5,
    createdAt: '2026-08-13T11:30:00Z',
    updatedAt: '2026-08-13T11:30:00Z'
  },
  {
    id: 'tak-1003',
    projectId: 'prj-101',
    boqSection: 'Bill 4: Superstructure',
    itemReference: 'TAK-1003',
    element: 'Roofing',
    description: '0.55mm Thick Longspan Aluminum Roofing Sheets with matching ridge caps and structural timber trusses',
    location: 'Main Building Roof Level Slope',
    classificationCode: 'H60/110',
    unit: 'm²',
    timesing: 2,
    length: 20.0,
    height: 7.5,
    deductions: [],
    wastePercentage: 7.0,
    createdAt: '2026-08-14T09:15:00Z',
    updatedAt: '2026-08-14T09:15:00Z'
  },
  {
    id: 'tak-1004',
    projectId: 'prj-102',
    boqSection: 'Bill 4: Superstructure',
    itemReference: 'TAK-1004',
    element: 'Doors',
    description: 'Hardwood Flush Panel Single Leaf Door 900x2100mm complete with mortise lockset, hinges and ironmongery',
    location: 'Interior Bedrooms & Executive Offices',
    classificationCode: 'L20/120',
    unit: 'nr',
    timesing: 12,
    deductions: [],
    wastePercentage: 0.0,
    createdAt: '2026-08-15T14:20:00Z',
    updatedAt: '2026-08-15T14:20:00Z'
  },
  {
    id: 'tak-1005',
    projectId: 'prj-102',
    boqSection: 'Bill 4: Superstructure',
    itemReference: 'TAK-1005',
    element: 'Windows',
    description: 'Powder Coated Aluminum Sliding Window 1500x1200mm with 6mm tinted safety glass and subframe',
    location: 'Facade Elevations North & South',
    classificationCode: 'L10/110',
    unit: 'nr',
    timesing: 8,
    deductions: [],
    wastePercentage: 0.0,
    createdAt: '2026-08-16T16:45:00Z',
    updatedAt: '2026-08-16T16:45:00Z'
  },
  {
    id: 'tak-1006',
    projectId: 'prj-103',
    boqSection: 'Bill 3: Substructure',
    itemReference: 'TAK-1006',
    element: 'Excavation',
    description: 'Trench excavation in ordinary soil not exceeding 1.50m deep for strip foundation footings',
    location: 'Building Footprint Perimeter Grid 1-8',
    classificationCode: 'D20/110',
    unit: 'm³',
    timesing: 1,
    length: 64.0,
    width: 0.675,
    height: 1.2,
    deductions: [],
    wastePercentage: 0.0,
    createdAt: '2026-08-17T08:10:00Z',
    updatedAt: '2026-08-17T08:10:00Z'
  }
];
