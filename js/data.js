// ---------------------------------------------------------------------------
// Seed data for the Meridian Industrial Supplies demonstration catalogue.
// Everything here is fictional sample content. The store layer (store.js)
// copies this into localStorage on first run; the "Reset demo data" admin
// action restores exactly this state.
// ---------------------------------------------------------------------------

const U = (id, w = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

export const CATEGORY_IMAGES = {
  hero: U("photo-1581091226825-a6a2a5aee158", 1600),
  "Power Tools": U("photo-1504148455328-c376907d081c"),
  "Material Handling": U("photo-1553413077-190dd305871c"),
  "Safety & PPE": U("photo-1504307651254-35680f356dfd"),
  "Packaging Solutions": U("photo-1586528116311-ad8dd3c8310d"),
  "Industrial Electricals": U("photo-1621905251189-08b45d6a269e"),
  "Measuring Instruments": U("photo-1503387762-592deb58ef4e")
};

export const seedCategories = [
  {
    id: "cat-power-tools", name: "Power Tools",
    description: "Professional-grade drills, grinders and saws built for daily site abuse and long service intervals.",
    image: CATEGORY_IMAGES["Power Tools"],
    subcategories: ["Drills & Drivers", "Grinders & Sanders", "Saws & Cutters"]
  },
  {
    id: "cat-material-handling", name: "Material Handling",
    description: "Pallet trucks, stackers and conveyors that keep warehouses and production lines moving safely.",
    image: CATEGORY_IMAGES["Material Handling"],
    subcategories: ["Pallet Trucks", "Stackers & Lifts", "Conveyors & Trolleys"]
  },
  {
    id: "cat-safety-ppe", name: "Safety & PPE",
    description: "Certified head, hand, eye and fall protection matched to Indian site conditions and IS standards.",
    image: CATEGORY_IMAGES["Safety & PPE"],
    subcategories: ["Head & Eye Protection", "Hand Protection", "Fall Protection", "Hi-Vis Clothing"]
  },
  {
    id: "cat-packaging", name: "Packaging Solutions",
    description: "Strapping, stretch-film and carton-sealing systems for export-ready dispatch and storage.",
    image: CATEGORY_IMAGES["Packaging Solutions"],
    subcategories: ["Strapping Systems", "Stretch & Shrink Film", "Carton Sealing"]
  },
  {
    id: "cat-electricals", name: "Industrial Electricals",
    description: "Control panels, sensors and industrial cabling for reliable plant automation and power distribution.",
    image: CATEGORY_IMAGES["Industrial Electricals"],
    subcategories: ["Control Panels", "Sensors & Switches", "Cables & Wiring"]
  },
  {
    id: "cat-measuring", name: "Measuring Instruments",
    description: "Laser measures, testers and inspection instruments that bring audit-grade accuracy to the shop floor.",
    image: CATEGORY_IMAGES["Measuring Instruments"],
    subcategories: ["Laser Measurement", "Electrical Testing", "Inspection Tools"]
  }
];

const P = (o) => o;
export const seedProducts = [
  P({
    id: "p01", name: "TorquePro 20V Brushless Drill Driver", sku: "MT-PT-2001",
    category: "Power Tools", subcategory: "Drills & Drivers",
    short: "Brushless 20V drill driver with 60 Nm torque and metal gearbox for site work.",
    description: "A compact cordless drill driver engineered for structural steel, shuttering and MEP installation work. The brushless motor and all-metal gearbox deliver 60 Nm of torque through 2-speed ranges, while the 13 mm keyless chuck and electronic motor protection keep bits and batteries alive on punishing sites.",
    images: [CATEGORY_IMAGES["Power Tools"]], availability: "In Stock", featured: true,
    tags: ["Brushless", "20V Platform", "Metal Gearbox"],
    specs: { Motor: "Brushless, 20V MAX platform", Torque: "60 Nm", "Chuck capacity": "13 mm keyless", Speed: "0–600 / 0–2,000 rpm", Battery: "2 × 4.0 Ah Li-ion", Weight: "1.6 kg" },
    features: ["Brushless motor for longer runtime and less maintenance", "All-metal 2-speed gearbox for steel and masonry anchors", "LED work light with afterglow for dark services shafts"],
    applications: ["Structural steel erection", "MEP first-fix installation", "False-ceiling and drywall framing"],
    createdAt: "2026-11-04"
  }),
  P({
    id: "p02", name: "GrindMax 125 mm Angle Grinder 1100W", sku: "MT-PT-2110",
    category: "Power Tools", subcategory: "Grinders & Sanders",
    short: "1100W angle grinder with restart protection and anti-vibration side handle.",
    description: "A 125 mm angle grinder tuned for cutting, grinding and fettling in fabrication shops. Restart protection prevents accidental switch-on after a power cut, and the anti-vibration handle keeps operator fatigue low across long grinding shifts.",
    images: [CATEGORY_IMAGES["Power Tools"]], availability: "In Stock", featured: false,
    tags: ["125 mm", "Restart Protection"],
    specs: { Power: "1100 W", Disc: "125 mm", Speed: "11,000 rpm", Spindle: "M14", Weight: "2.3 kg" },
    features: ["Restart protection after power interruption", "Tool-free guard adjustment", "Anti-vibration side handle reduces fatigue"],
    applications: ["Fabrication and structural steelwork", "Pipeline cutting and joint preparation", "Concrete chasing"],
    createdAt: "2026-09-18"
  }),
  P({
    id: "p03", name: "CutPro 185 mm Circular Saw 1600W", sku: "MT-PT-2185",
    category: "Power Tools", subcategory: "Saws & Cutters",
    short: "Laser-guided 185 mm circular saw for clean, straight cuts in sheet and timber.",
    description: "A 1600W circular saw with a 65 mm depth of cut at 90°, laser cutting guide and dust extraction port. The aluminium shoe and magnesium guards keep the saw light without sacrificing the rigidity needed for repeatable rip cuts in plywood and composite panels.",
    images: [CATEGORY_IMAGES["Power Tools"]], availability: "Low Stock", featured: false,
    tags: ["Laser Guide", "185 mm Blade"],
    specs: { Power: "1600 W", Blade: "185 mm × 20 mm bore", "Depth at 90°": "65 mm", Speed: "5,800 rpm", Weight: "4.4 kg" },
    features: ["Laser guide for accurate long cuts", "Dust extraction port for cleaner work areas", "Bevel capacity to 45° with positive stops"],
    applications: ["Formwork and shuttering sheets", "Furniture and panel production", "Site carpentry"],
    createdAt: "2026-08-02"
  }),
  P({
    id: "p04", name: "MoveMaster 2.5T Hydraulic Pallet Truck", sku: "MT-MH-2501",
    category: "Material Handling", subcategory: "Pallet Trucks",
    short: "2.5-tonne hand pallet truck with sealed hydraulics and nylon rollers.",
    description: "A 2500 kg hand pallet truck with a 1150 mm fork, sealed pump unit and nylon entry rollers for smooth pallet entry on dock levelers. Polyurethane load rollers protect finished floors while the reinforced frame survives three-shift warehouse duty.",
    images: [CATEGORY_IMAGES["Material Handling"]], availability: "In Stock", featured: true,
    tags: ["2500 kg", "PU Rollers", "1150 mm Fork"],
    specs: { Capacity: "2500 kg", "Fork length": "1150 mm", "Fork width": "540 mm", Lift: "85–195 mm", Rollers: "PU load / nylon entry" },
    features: ["Sealed hydraulic pump for leak-free operation", "Nylon entry rollers glide under pallets", "Reinforced fork frame for three-shift duty"],
    applications: ["Warehouse dock operations", "Production line replenishment", "Retail backroom handling"],
    createdAt: "2026-10-21"
  }),
  P({
    id: "p05", name: "LiftStack 1.5T Semi-Electric Stacker", sku: "MT-MH-2515",
    category: "Material Handling", subcategory: "Stackers & Lifts",
    short: "1.5-tonne semi-electric stacker lifting to 3.5 m with stride legs.",
    description: "A semi-electric stacker combining electric lift with manual travel for narrow-aisle put-away up to 3.5 metres. Straddle legs suit closed pallets, and the proportional lift control lets operators place loads gently on rack beams.",
    images: [CATEGORY_IMAGES["Material Handling"]], availability: "Made to Order", featured: false,
    tags: ["1500 kg", "3.5 m Lift"],
    specs: { Capacity: "1500 kg", "Lift height": "3500 mm", Travel: "Manual push / electric lift", Battery: "24V 120Ah (optional)", "Turning radius": "1580 mm" },
    features: ["Proportional controls for gentle load placement", "Straddle legs handle closed pallets", "Compact chassis for narrow aisles"],
    applications: ["Rack put-away in retail warehouses", "Spare-parts stores", "Cold-store handling"],
    createdAt: "2026-07-11"
  }),
  P({
    id: "p06", name: "FlowLine Belt Conveyor 6 m × 600 mm", sku: "MT-MH-2606",
    category: "Material Handling", subcategory: "Conveyors & Trolleys",
    short: "6-metre powered belt conveyor with VFD drive and adjustable legs.",
    description: "A 6 m × 600 mm belt conveyor with variable-frequency drive, crowned pulleys and height-adjustable legs. Designed as a building block for packing and dispatch lines, it accepts cartons, totes and loose components at controlled speeds.",
    images: [CATEGORY_IMAGES["Material Handling"]], availability: "In Stock", featured: false,
    tags: ["VFD Drive", "Modular"],
    specs: { Length: "6000 mm", Width: "600 mm", Speed: "0.1–0.5 m/s (VFD)", Load: "80 kg/m", Frame: "MS powder-coated, adjustable legs" },
    features: ["Variable-frequency drive for line matching", "Modular sections extend or reconfigure quickly", "Crowned pulleys keep the belt tracking true"],
    applications: ["Packing and dispatch lines", "E-commerce fulfilment", "Food processing transfer"],
    createdAt: "2026-06-05"
  }),
  P({
    id: "p07", name: "SafeHead Vented Safety Helmet (IS 2925)", sku: "MT-SP-0701",
    category: "Safety & PPE", subcategory: "Head & Eye Protection",
    short: "Vented HDPE safety helmet with 4-point harness, IS 2925 certified.",
    description: "A vented HDPE helmet with a four-point suspension harness and sweatband, certified to IS 2925. The low-profile shell balances impact protection with the ventilation needed for all-day wear in Indian summer conditions.",
    images: [CATEGORY_IMAGES["Safety & PPE"]], availability: "In Stock", featured: false,
    tags: ["IS 2925", "Vented"],
    specs: { Standard: "IS 2925 : 1984", Shell: "HDPE, vented", Harness: "4-point, adjustable", Sweatband: "Replaceable terry", Colours: "White / yellow / blue / red" },
    features: ["Vented shell reduces heat build-up", "4-point harness distributes impact load", "Replaceable sweatband for hygiene"],
    applications: ["Construction sites", "Plant maintenance shutdowns", "Warehousing"],
    createdAt: "2026-10-02"
  }),
  P({
    id: "p08", name: "GripShield Cut-Resistant Gloves (A4)", sku: "MT-SP-0804",
    category: "Safety & PPE", subcategory: "Hand Protection",
    short: "ANSI A4 cut-resistant gloves with nitrile palm coating for sheet handling.",
    description: "13-gauge HPPE cut-resistant gloves at ANSI A4 level with a sandy nitrile palm. The coating keeps grip on oily sheet and glass edges while the seamless liner avoids the finger fatigue of bulky leather gauntlets.",
    images: [CATEGORY_IMAGES["Safety & PPE"]], availability: "In Stock", featured: true,
    tags: ["ANSI A4", "Nitrile Palm"],
    specs: { Standard: "ANSI/ISEA 105 A4 · EN 388", Liner: "13-gauge HPPE", Coating: "Sandy nitrile palm", Sizes: "7–11", Pack: "Pair / dozen" },
    features: ["A4 cut resistance for sheet and glass handling", "Sandy nitrile palm grips oily parts", "Seamless liner for all-shift comfort"],
    applications: ["Sheet-metal handling", "Glass and panel installation", "Warehouse picking"],
    createdAt: "2026-11-15"
  }),
  P({
    id: "p09", name: "SkyLink Full-Body Harness (Fall Arrest)", sku: "MT-SP-0902",
    category: "Safety & PPE", subcategory: "Fall Protection",
    short: "3-point full-body fall-arrest harness with dorsal and sternal D-rings.",
    description: "A three-point full-body harness for fall arrest and restraint, with dorsal and sternal attachment rings, forged adjusters and webbing protectors. Certified to EN 361 / IS 3521 for work at height in construction and telecom tower erection.",
    images: [CATEGORY_IMAGES["Safety & PPE"]], availability: "Low Stock", featured: false,
    tags: ["EN 361", "IS 3521"],
    specs: { Standard: "EN 361 · IS 3521", Webbing: "45 mm polyester", Fittings: "Forged steel D-rings", Sizes: "Universal adjustable", Label: "Inspection record tag" },
    features: ["Dorsal and sternal fall-arrest points", "Forged adjusters that lock under load", "Tether-ready inspection label for audits"],
    applications: ["Tower erection and maintenance", "Roof and facade work", "Plant shutdown jobs"],
    createdAt: "2026-05-20"
  }),
  P({
    id: "p10", name: "StrapMaster Pneumatic Strapping Tool", sku: "MT-PK-1012",
    category: "Packaging Solutions", subcategory: "Strapping Systems",
    short: "Pneumatic combination tool for 12–16 mm PET and PP strap sealing.",
    description: "A pneumatic combination tool that tensions, seals and cuts PET or PP strap in one cycle. Adjustable tension up to 4500 N suits steel coils, timber bundles and palletised cartons without separate sealers cluttering the line.",
    images: [CATEGORY_IMAGES["Packaging Solutions"]], availability: "In Stock", featured: true,
    tags: ["PET Strap", "4500 N Tension"],
    specs: { Strap: "12–16 mm PET / PP", Tension: "Up to 4500 N", Sealing: "Friction weld", Air: "0.5–0.7 MPa", Weight: "4.8 kg" },
    features: ["One-cycle tension, seal and cut", "Adjustable tension for delicate cartons", "Friction-weld seal stronger than crimp seals"],
    applications: ["Steel and timber bundling", "Pallet unitisation for dispatch", "Export packing stations"],
    createdAt: "2026-09-29"
  }),
  P({
    id: "p11", name: "WrapSure 23 Micron Stretch Film Roll", sku: "MT-PK-1123",
    category: "Packaging Solutions", subcategory: "Stretch & Shrink Film",
    short: "23-micron blown stretch film, 500 mm × 1500 m, for pallet wrapping.",
    description: "A 23-micron blown LLDPE stretch film with high cling and puncture resistance. The 500 mm web wraps standard pallets in fewer passes than cast film, and the roll is compatible with both hand dispensers and turntable wrappers.",
    images: [CATEGORY_IMAGES["Packaging Solutions"]], availability: "In Stock", featured: false,
    tags: ["Blown LLDPE", "500 mm"],
    specs: { Gauge: "23 micron", Width: "500 mm", Length: "1500 m", Type: "Blown LLDPE", Core: "50 mm paper" },
    features: ["Blown film resists punctures from sharp loads", "High cling keeps wrapped loads stable", "Works with hand and machine wrapping"],
    applications: ["Pallet unit load wrapping", "Warehouse dispatch protection", "Cold-chain consolidation"],
    createdAt: "2026-08-19"
  }),
  P({
    id: "p12", name: "SealPro Carton Sealing Machine (Side Belt)", sku: "MT-PK-1250",
    category: "Packaging Solutions", subcategory: "Carton Sealing",
    short: "Side-belt carton sealer handling 200–500 mm cartons up to 40 kg.",
    description: "A side-belt case sealer for 200–500 mm cartons up to 40 kg, with dual-side drive for centring light boxes and top-flap folding for consistent tape placement. The modular frame drops straight into manual packing lines.",
    images: [CATEGORY_IMAGES["Packaging Solutions"]], availability: "Made to Order", featured: false,
    tags: ["Side Belt", "40 kg Capacity"],
    specs: { "Carton range": "200–500 mm width", "Max weight": "40 kg", Tape: "Up to 75 mm", Speed: "18 m/min", Drive: "Side belt, dual motor" },
    features: ["Dual side belts centre lightweight cartons", "Consistent top and bottom seal quality", "Modular frame for line integration"],
    applications: ["E-commerce packing lines", "FMCG secondary packaging", "3PL contract packing"],
    createdAt: "2026-07-25"
  }),
  P({
    id: "p13", name: "PanelCore MCCB Distribution Board 415V", sku: "MT-EL-1315",
    category: "Industrial Electricals", subcategory: "Control Panels",
    short: "415V distribution board with 250A MCCB incomer and 12 outgoings.",
    description: "A powder-coated distribution board with a 250A MCCB incomer, 12 modular outgoings, surge protection and full copper busbar work. Factory-wired and tested to IEC 61439, it arrives ready for final termination at client premises.",
    images: [CATEGORY_IMAGES["Industrial Electricals"]], availability: "In Stock", featured: true,
    tags: ["415V", "IEC 61439", "250A MCCB"],
    specs: { Voltage: "415V, 3-phase", Incomer: "250A MCCB", Outgoings: "12 modular ways", Enclosure: "CRCA, powder-coated, IP54", Standard: "IEC 61439" },
    features: ["Factory-wired and routine-tested", "Copper busbar with tinned joints", "Surge protection on incomer"],
    applications: ["Plant power distribution", "Commercial building risers", "Machine shop feeds"],
    createdAt: "2026-11-22"
  }),
  P({
    id: "p14", name: "SensePoint Inductive Proximity Sensor M18", sku: "MT-EL-1418",
    category: "Industrial Electricals", subcategory: "Sensors & Switches",
    short: "M18 inductive proximity sensor, 8 mm sensing range, PNP output.",
    description: "An M18 inductive proximity sensor with an 8 mm sensing range, PNP normally-open output and IP67 housing. Nickel-plated brass barrels survive coolant splash and metal-chip environments across packaging and machine-tool cells.",
    images: [CATEGORY_IMAGES["Industrial Electricals"]], availability: "In Stock", featured: false,
    tags: ["M18", "PNP", "IP67"],
    specs: { Range: "8 mm", Output: "PNP NO", Housing: "M18 nickel-plated brass", Rating: "IP67", Supply: "10–30 V DC" },
    features: ["IP67 sealing for coolant environments", "LED status indication on the rear face", "Standard M18 mounting for retrofits"],
    applications: ["Packaging machine sensing", "Machine-tool positioning", "Automated assembly lines"],
    createdAt: "2026-09-07"
  }),
  P({
    id: "p15", name: "FlexCore 3-Core Armoured Cable 25 sqmm", sku: "MT-EL-1525",
    category: "Industrial Electricals", subcategory: "Cables & Wiring",
    short: "25 sqmm 3-core armoured copper cable, 1100V grade, ISI marked.",
    description: "A 1100V-grade, 3-core 25 sqmm armoured cable with XLPE insulation and galvanised steel wire armouring. ISI-marked copper conductors keep voltage drop predictable on long plant runs, with flame-retardant outer sheathing throughout.",
    images: [CATEGORY_IMAGES["Industrial Electricals"]], availability: "In Stock", featured: false,
    tags: ["1100V", "Armoured", "ISI"],
    specs: { Size: "3 × 25 sqmm", Voltage: "1100V grade", Conductor: "Annealed copper", Armour: "Galvanised steel wire", Standard: "IS 1554 (Part 1)" },
    features: ["XLPE insulation for thermal endurance", "Steel wire armour for direct burial", "FR outer sheath for plant safety"],
    applications: ["Plant power distribution", "Underground feeder runs", "DG and solar auxiliary cabling"],
    createdAt: "2026-06-27"
  }),
  P({
    id: "p16", name: "LaserTape 60 m Laser Distance Measurer", sku: "MT-MI-1660",
    category: "Measuring Instruments", subcategory: "Laser Measurement",
    short: "60-metre laser measure with Pythagorean mode and 40-record memory.",
    description: "A pocket laser distance measurer reading to 60 metres with ±2 mm accuracy, indirect measurement modes and onboard memory for 40 readings. Backlit display and tripod thread make it practical from floor to ceiling on fit-out sites.",
    images: [CATEGORY_IMAGES["Measuring Instruments"]], availability: "In Stock", featured: true,
    tags: ["60 m", "±2 mm"],
    specs: { Range: "0.05–60 m", Accuracy: "±2 mm", Modes: "Length, area, volume, Pythagoras", Memory: "40 readings", Power: "2 × AAA" },
    features: ["Pythagorean indirect measurement", "Stores 40 readings for billing quantities", "Backlit display for dark interiors"],
    applications: ["Interior fit-out measurement", "Warehouse racking audits", "Civil billing quantities"],
    createdAt: "2026-10-30"
  }),
  P({
    id: "p17", name: "VoltCheck Digital Clamp Meter 600A", sku: "MT-MI-1760",
    category: "Measuring Instruments", subcategory: "Electrical Testing",
    short: "True-RMS 600A clamp meter with NCV detection and inrush capture.",
    description: "A True-RMS clamp meter measuring to 600A AC with inrush capture for motor starting currents, plus non-contact voltage detection for quick live-circuit checks. CAT III 600V rating suits distribution boards and plant maintenance rounds.",
    images: [CATEGORY_IMAGES["Measuring Instruments"]], availability: "In Stock", featured: false,
    tags: ["True RMS", "CAT III 600V"],
    specs: { Current: "600A AC True-RMS", Voltage: "600V AC/DC", Safety: "CAT III 600V", Extras: "NCV, inrush capture", Display: "6000-count backlit" },
    features: ["Inrush capture for motor diagnostics", "NCV detection speeds live checks", "CAT III rating for distribution work"],
    applications: ["Plant electrical maintenance", "Panel testing and commissioning", "Facility energy audits"],
    createdAt: "2026-08-28"
  }),
  P({
    id: "p18", name: "PipeSight Inspection Camera 3.9 mm", sku: "MT-MI-1839",
    category: "Measuring Instruments", subcategory: "Inspection Tools",
    short: "3.9 mm articulated inspection camera with 4.3-inch monitor for drains and ducts.",
    description: "A handheld inspection camera with a 3.9 mm articulating head, 4.3-inch IPS monitor and LED ring light. The 1-metre probe reaches into drains, ducts and machine cavities, recording stills and video for maintenance reports.",
    images: [CATEGORY_IMAGES["Measuring Instruments"]], availability: "Low Stock", featured: false,
    tags: ["3.9 mm Head", "Articulating"],
    specs: { Head: "3.9 mm articulating", Probe: "1 m semi-rigid", Monitor: "4.3-inch IPS", Lighting: "LED ring, adjustable", Storage: "Still + video capture" },
    features: ["Articulating head steers around bends", "Photo and video evidence for reports", "Slim 3.9 mm head enters small openings"],
    applications: ["Drain and duct inspection", "Machine cavity checks", "HVAC coil and plant surveys"],
    createdAt: "2026-12-01"
  })
];

export const seedInquiries = [
  {
    id: "INQ-3101", name: "Anita Deshmukh", company: "Shakti Fabricators Pvt. Ltd.",
    email: "anita@shaktifab.example", phone: "+91 98220 41763",
    product: "TorquePro 20V Brushless Drill Driver",
    message: "Please quote 25 drill drivers with the 20V platform for our fabrication division. Delivery to Pune works.",
    date: "2026-11-26", status: "In Progress"
  },
  {
    id: "INQ-3102", name: "Rohit Sharma", company: "NorthGate Logistics",
    email: "rohit.sharma@northgate.example", phone: "+91 98110 22345",
    product: "MoveMaster 2.5T Hydraulic Pallet Truck",
    message: "Need pricing for 8 pallet trucks for our Nagpur warehouse, including GST and freight terms.",
    date: "2026-12-03", status: "New"
  },
  {
    id: "INQ-3103", name: "Meera Krishnan", company: "Coastal Cold Chain",
    email: "meera@coastalcc.example", phone: "+91 98470 55678",
    product: "WrapSure 23 Micron Stretch Film Roll",
    message: "Monthly requirement of approx. 300 rolls for frozen cargo pallet wrapping. Please share contract pricing.",
    date: "2026-11-18", status: "Completed"
  }
];

export const seedSettings = {
  companyName: "Meridian",
  companyFull: "Meridian Industrial Supplies",
  tagline: "Engineered Equipment & Industrial Supplies",
  email: "sales@meridianindustrial.example",
  phone: "+91 98200 12345",
  phoneIntl: "919820012345",
  address: "Plot 42, MIDC Industrial Area, Bhosari, Pune — 411026, Maharashtra",
  hours: "Mon–Sat · 9:30–18:30 IST",
  footerText: "Meridian Industrial Supplies equips plants, warehouses and sites across India with certified tools, handling equipment, safety gear and packaging systems.",
  linkedin: "", x: ""
};

export const seedHomepage = {
  heroEyebrow: "Pune · Serving Pan-India Since 2009",
  heroHeadline: "Equipment & Supplies Engineered for Indian Industry",
  heroDescription: "From brushless power tools to pallet handling and certified PPE, Meridian delivers specification-matched industrial supplies with honest pricing and dependable dispatch.",
  heroImage: "",
  ctaText: "Browse the Catalogue",
  ctaDestination: "#/products",
  intro: "",
  stats: [
    { value: 15, suffix: "+", label: "Years in business" },
    { value: 2400, suffix: "+", label: "B2B customers served" },
    { value: 6, suffix: "", label: "Product departments" },
    { value: 28, suffix: "", label: "States delivered" }
  ],
  showFeatured: true,
  showStats: true,
  showWhy: true,
  showIndustries: true,
  showTrust: true
};

export const seedAppearance = {
  primary: "#12141a",
  secondary: "#5b6472",
  accent: "#6c5ce7",
  font: "condensed",
  adminTheme: "light"
};

export const industries = [
  { title: "Manufacturing Plants", text: "Tooling, electricals and material handling for production lines and maintenance shutdowns." },
  { title: "Warehousing & 3PL", text: "Pallet trucks, stackers, conveyors and strapping systems for high-throughput distribution." },
  { title: "Construction & Infrastructure", text: "Site-ready power tools, certified PPE and measuring instruments for civil and MEP work." },
  { title: "Automotive & Engineering", text: "Precision grinders, sensors and inspection tools for fabrication and assembly cells." },
  { title: "Food & Cold Chain", text: "Washdown-friendly handling and film packaging that keep temperature-controlled cargo protected." },
  { title: "Facilities & Maintenance", text: "Testing instruments, cables and safety gear for plant engineering and facility teams." }
];

export const testimonials = [
  {
    quote: "Meridian matched our conveyor specification exactly and dispatched in four days. The VFD settings were pre-configured for our packing line.",
    name: "Sandeep Kulkarni", role: "Plant Head, Shakti Fabricators"
  },
  {
    quote: "Their PPE pricing beat three other quotations, and every helmet arrived with test certificates. Our safety audit closed without a single observation.",
    name: "Farah Sheikh", role: "EHS Manager, NorthGate Logistics"
  },
  {
    quote: "We order stretch film and strapping on a monthly contract now. Consistent quality roll after roll — that is rarer than it sounds.",
    name: "Joseph Mathew", role: "Warehouse Manager, Coastal Cold Chain"
  }
];
