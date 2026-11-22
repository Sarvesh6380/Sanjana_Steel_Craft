-- ==============================================================================
-- STEELCRAFT DEMO SEED DATA (Idempotent)
-- ==============================================================================
-- Rich, realistic industrial manufacturing and structural fabrication dataset
-- for client demonstrations, tenders, and developer testing.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. REALISTIC INDUSTRIAL PRODUCTS (11 items across 5 categories)
-- ------------------------------------------------------------------------------

INSERT INTO products (name, slug, category, summary, description, specifications, image_url, catalogue_url, featured, published, sort_order)
VALUES
(
  'Heavy Universal Beams & Columns (ISMB / UC)',
  'heavy-universal-beams-columns',
  'Structural Steel',
  'High-strength structural beams for multi-storey frames, industrial sheds, and heavy crane gantries.',
  'Hot-rolled universal steel beams and column sections manufactured to tight dimensional tolerances. Suitable for high-load primary structural frameworks, flyover girders, and heavy industrial plant construction.',
  '{
    "Standard": "IS 2062 / IS 808",
    "Material Grade": "E250 / E350 (Fe 410 / Fe 490)",
    "Depth Range": "100 mm to 600 mm (ISMB 100 - ISMB 600)",
    "Flange Width": "50 mm to 210 mm",
    "Tensile Strength": "410 - 540 MPa",
    "Yield Strength": "250 - 350 MPa min",
    "Finish": "Mill finish or primer-coated",
    "Length": "6m / 12m standard or custom cut"
  }'::jsonb,
  'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1000&q=80',
  true,
  true,
  1
),
(
  'Mild Steel Structural Channels (ISMC)',
  'ms-structural-channels-ismc',
  'Structural Steel',
  'Standard medium and heavy channel sections for purlins, equipment bases, and secondary framing.',
  'Engineered for structural framing, equipment skids, transport chassis, and purlin systems. Features high weldability and excellent ductility under dynamic load stresses.',
  '{
    "Standard": "IS 2062:2011 / IS 808",
    "Material Grade": "E250 Grade A/B",
    "Section Size": "ISMC 75x40 to ISMC 400x100 mm",
    "Web Thickness": "4.8 mm to 8.8 mm",
    "Flange Thickness": "7.5 mm to 15.3 mm",
    "Standard Length": "6 to 12 meters",
    "Tolerance": "As per IS 1852"
  }'::jsonb,
  'https://images.unsplash.com/photo-1535813547-99c456a41d4a?auto=format&fit=crop&w=1000&q=80',
  null,
  false,
  true,
  2
),
(
  'Equal & Unequal Steel Angles (ISA)',
  'equal-unequal-steel-angles-isa',
  'Structural Steel',
  'Cold-formed and hot-rolled angle sections for transmission towers, trusses, and bracing.',
  'Comprehensive range of high-yield structural angles used extensively in power transmission towers, bridge cross-bracings, communication masts, and industrial shed trusses.',
  '{
    "Standard": "IS 2062:2011 / IS 808",
    "Material Grade": "E250 / E350 BR/BO",
    "Size Range": "25x25x3 mm to 200x200x24 mm",
    "Elongation": "23% minimum",
    "Impact Test": "Charpy V-Notch at 0°C / -20°C available",
    "Surface Coating": "Hot-dip galvanized (up to 86 microns) or raw mill"
  }'::jsonb,
  'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?auto=format&fit=crop&w=1000&q=80',
  null,
  false,
  true,
  3
),
(
  'High-Tensile Hot-Rolled Steel Plates',
  'high-tensile-hr-steel-plates',
  'Steel Plates & Sheets',
  'Heavy boiler-quality and structural steel plates for pressure vessels, bridge decks, and fabrication.',
  'Premium hot-rolled structural steel plates supplied with 3.1 Mill Test Certificates. Tested for ultrasonic soundness, through-thickness tensile properties (Z-grade), and low-temperature toughness.',
  '{
    "Specification": "IS 2062 E350C / ASTM A572 Grade 50",
    "Thickness Range": "5 mm to 120 mm",
    "Widths Available": "1250 mm, 1500 mm, 2000 mm, 2500 mm",
    "Lengths": "Up to 12,000 mm",
    "Testing": "100% Ultrasonic Tested as per ASTM A578 Level II",
    "Surface": "Shot blasted to Sa 2.5 on request"
  }'::jsonb,
  'https://images.unsplash.com/photo-1567789884554-0b844b597180?auto=format&fit=crop&w=1000&q=80',
  null,
  true,
  true,
  4
),
(
  'Industrial Chequered Floor Plates',
  'industrial-chequered-floor-plates',
  'Steel Plates & Sheets',
  'Anti-skid tear-drop and diamond pattern plates for walkways, stair treads, and factory mezzanines.',
  'High-traction chequered steel plates designed for slip resistance in oil refineries, chemical plants, thermal power stations, and heavy machinery platforms.',
  '{
    "Standard": "IS 3502 / IS 2062 E250",
    "Pattern Type": "Tear-drop / Diamond raised pattern",
    "Base Thickness": "3 mm, 4 mm, 5 mm, 6 mm, 8 mm, 10 mm",
    "Width x Length": "1250 x 2500 mm / 1500 x 6000 mm",
    "Application": "Industrial catwalks, ramp floors, ship gangways",
    "Finish": "Self-color black or hot-dip galvanized"
  }'::jsonb,
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
  null,
  false,
  true,
  5
),
(
  'Heavy Fabricated Box Girders & Columns',
  'heavy-fabricated-box-girders-columns',
  'Fabricated Components',
  'Custom welded built-up box sections and H-columns for long-span bridges and high-capacity cranes.',
  'Precision fabricated and submerged arc-welded (SAW) box girders engineered to client drawings. Built in our automated fabrication facility with full weld radiography and dimensional compliance checks.',
  '{
    "Fabrication Code": "AWS D1.1 / IS 800:2007",
    "Welding Process": "Submerged Arc Welding (SAW) & FCAW",
    "NDT Checks": "100% UT on butt welds, MPI on fillet welds",
    "Unit Weight": "Up to 35 Metric Tonnes per piece",
    "Blasting & Paint": "Grit blasting to Sa 2.5 + Inorganic Zinc Silicate primer",
    "Maximum Span": "Up to 32 meters per modular section"
  }'::jsonb,
  'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1000&q=80',
  true,
  true,
  6
),
(
  'Pre-Engineered PEB Built-Up Rafters & Frames',
  'peb-built-up-rafters-frames',
  'Fabricated Components',
  'Tapered built-up I-sections and portal frames optimized for warehouse and manufacturing sheds.',
  'CNC plasma cut and automatic flange-to-web welded rafters engineered to reduce steel tonnage while delivering superior structural performance for clear-span industrial buildings.',
  '{
    "Steel Grade": "ASTM A572 Grade 50 / IS 2062 E350",
    "Yield Stress": "345 MPa / 350 MPa",
    "Connection Type": "High-strength friction grip (HSFG) bolting",
    "Clear Spans": "15 m to 60 m clear span designs",
    "Coating": "Epoxy Zinc Phosphate Primer (75 DFT)",
    "Compliance": "MBMA & IS 800 standards"
  }'::jsonb,
  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=80',
  null,
  false,
  true,
  7
),
(
  'Square & Rectangular Hollow Sections (SHS/RHS)',
  'square-rectangular-hollow-sections-shs-rhs',
  'Pipes & Hollow Sections',
  'Cold-formed structural hollow sections offering superior torsional rigidity and aesthetic appeal.',
  'Seamless and ERW hollow structural sections widely specified in architectural steelwork, airport concourses, stadium roofs, highway sign gantries, and material handling frames.',
  '{
    "Standard": "IS 4923 / EN 10219",
    "Grades": "YSt 210, YSt 310, YSt 355",
    "SHS Dimensions": "20x20 mm to 300x300 mm (up to 12 mm thk)",
    "RHS Dimensions": "40x20 mm to 400x200 mm (up to 12 mm thk)",
    "Length": "6.0m to 12.0m with clean cut square ends",
    "Corner Radius": "3t maximum radius"
  }'::jsonb,
  'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1000&q=80',
  null,
  false,
  true,
  8
),
(
  'ERW Heavy Structural Steel Pipes',
  'erw-heavy-structural-steel-pipes',
  'Pipes & Hollow Sections',
  'Large-diameter circular hollow sections (CHS) for piling, foundation casings, and truss chords.',
  'Electric Resistance Welded (ERW) and Longitudinal Submerged Arc Welded (LSAW) structural pipes capable of handling high compression loads and extreme foundation hydraulic pressures.',
  '{
    "Standard": "IS 1161 / IS 3589 / API 5L",
    "Nominal Bore": "50 mm NB to 1200 mm OD",
    "Wall Thickness": "3.2 mm up to 25.0 mm",
    "Hydrostatic Testing": "Factory tested to 5 MPa min",
    "End Preparation": "Plain square cut or 30° beveled ends",
    "Certification": "NABL accredited lab test reports included"
  }'::jsonb,
  'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f8?auto=format&fit=crop&w=1000&q=80',
  null,
  false,
  true,
  9
),
(
  'Heavy-Duty Electroforged Steel Gratings',
  'heavy-duty-electroforged-steel-gratings',
  'Industrial Gratings & Mesh',
  'Forge-welded bar gratings engineered for drainage trenches, refinery decks, and vehicle loading bays.',
  'High-load electroforged gratings consisting of load-bearing flat bars cross-welded with twisted square rods under high hydraulic pressure and electric resistance, ensuring monolithic joint integrity.',
  '{
    "Manufacturing Standard": "IS 3959 / NAAMM MBG 531",
    "Bearing Bar Size": "25x3 mm up to 65x5 mm",
    "Bearing Bar Pitch": "30 mm / 41 mm standard",
    "Cross Bar Pitch": "50 mm / 100 mm",
    "Galvanizing": "Hot-dip galvanized as per IS 2629 / BS EN ISO 1461",
    "Serrated Surface": "Available for extreme oily anti-slip environments"
  }'::jsonb,
  'https://images.unsplash.com/photo-1508615039623-a25605d2b022?auto=format&fit=crop&w=1000&q=80',
  null,
  false,
  true,
  10
),
(
  'Anchor Bolts, Embedment Plates & Base Assemblies',
  'anchor-bolts-embedment-plates-base-assemblies',
  'Fabricated Components',
  'Precision foundation anchor assemblies, shear keys, and heavy baseplates for civil-structural interfaces.',
  'Complete foundation embedment packages manufactured with CNC-drilled baseplates, high-tensile threaded studs (Grade 8.8 / 10.9), lock nuts, and template cage alignments.',
  '{
    "Bolt Grades": "IS 1367 Class 4.6 / 8.8 / 10.9, ASTM A325",
    "Stud Diameter": "M16 to M72",
    "Embedment Plate Thickness": "12 mm to 80 mm (CNC milled)",
    "Thread Standards": "Metric coarse ISO 68-1",
    "Corrosion Protection": "Hot-dip galvanized, Sherardized, or Xylan coated",
    "Delivery": "Supplied assembled with rigid positioning templates"
  }'::jsonb,
  'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80',
  null,
  false,
  true,
  11
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  summary = EXCLUDED.summary,
  description = EXCLUDED.description,
  specifications = EXCLUDED.specifications,
  image_url = EXCLUDED.image_url,
  catalogue_url = EXCLUDED.catalogue_url,
  featured = EXCLUDED.featured,
  published = EXCLUDED.published,
  sort_order = EXCLUDED.sort_order;

-- ------------------------------------------------------------------------------
-- 2. REALISTIC INFRASTRUCTURE & INDUSTRIAL PROJECTS (7 Case Studies)
-- ------------------------------------------------------------------------------

INSERT INTO projects (title, slug, division, location, description, image_url, completed_on, published)
VALUES
(
  'Metro Rail Elevated Station Structural Superstructure',
  'pune-metro-elevated-station-superstructure',
  'Sanjana Structures',
  'Pune, Maharashtra',
  'Engineered, fabricated, and supplied 1,850 MT of heavy curved steel roof trusses and box cross-girders for three elevated metro stations. All main butt welds underwent 100% radiographic inspection, and structures were finished with high-durability aliphatic polyurethane coatings.',
  'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1000&q=80',
  '2025-11-15',
  true
),
(
  'City Gas Distribution Smart Ultrasonic Metering Network',
  'hazira-petrochemical-pipe-rack-skids',
  'Sanjana Metering',
  'Hazira, Gujarat',
  'Turnkey supply and deployment of IoT-enabled smart ultrasonic flow meters and automated pressure monitoring skids for city gas distribution network. Integrated with SCADA and cloud telemetry for real-time loss detection.',
  'https://images.unsplash.com/photo-1567789884554-0b844b597180?auto=format&fit=crop&w=1000&q=80',
  '2025-08-20',
  true
),
(
  'Automotive Stamping Facility Heavy PEB Framework',
  'sriperumbudur-automotive-stamping-facility',
  'Sanjana Structures',
  'Sriperumbudur, Tamil Nadu',
  'Designed and fabricated 32,000 sq. meters of continuous clear-span PEB portal frames with 40-tonne EOT crane gantry beams for an international EV manufacturing assembly line. Delivered 10 days ahead of the project milestone schedule.',
  'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1000&q=80',
  '2025-04-10',
  true
),
(
  'Industrial Circular Scrap Processing & Metal Recovery Plant',
  'bellary-pellet-plant-structural-tower',
  'Sanjana Recovery',
  'Bellary, Karnataka',
  'Industrial-scale segregation, shredding, and briquetting facility processing 4,500 MT/month of post-industrial metal scrap and MGL recovery, transforming mixed industrial residues into certified secondary charging grade steel.',
  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=80',
  '2024-12-18',
  true
),
(
  'Multi-Storey Commercial IT Park Formwork & Composite Core',
  'navi-mumbai-it-park-composite-core',
  'Sanjana Structures',
  'Navi Mumbai, Maharashtra',
  'Supplied self-climbing hydraulic formwork and high-yield built-up box columns with pre-welded shear studs for an energy-efficient 18-storey commercial tower. Delivered with full 3D BIM detailing coordination and site support.',
  'https://images.unsplash.com/photo-1535813547-99c456a41d4a?auto=format&fit=crop&w=1000&q=80',
  '2024-09-30',
  true
),
(
  'State Water Grid Flow Metering & Automated Calibration Benches',
  'kalinganagar-bridge-pylon-anchors',
  'Sanjana Metering',
  'Kalinganagar, Odisha',
  'Supplied and commissioned 45 electromagnetic flow measurement stations and automated test benches for bulk municipal water distribution pipeline networks. Certified with Class B measurement accuracy.',
  'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?auto=format&fit=crop&w=1000&q=80',
  '2024-06-14',
  true
),
(
  'Manufacturing Plant Foundry By-Product Reclamation Contract',
  'jamshedpur-coil-storage-crane-gantries',
  'Sanjana Recovery',
  'Jamshedpur, Jharkhand',
  'Long-term circular recovery contract processing foundry slag, mill scale, and heavy scrap into clean ferrous feedstock for secondary melting, delivering 94% resource recovery efficiency.',
  'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f8?auto=format&fit=crop&w=1000&q=80',
  '2024-02-28',
  true
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  division = EXCLUDED.division,
  location = EXCLUDED.location,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  completed_on = EXCLUDED.completed_on,
  published = EXCLUDED.published;

-- ------------------------------------------------------------------------------
-- 3. REALISTIC INBOUND CLIENT ENQUIRIES (14 leads across all statuses)
-- ------------------------------------------------------------------------------

INSERT INTO enquiries (enquiry_type, name, company, email, phone, subject, division, message, status, source)
VALUES
(
  'quote',
  'Rajesh Varma',
  'Larsen & Toubro Heavy Civil Infra',
  'rajesh.varma@intecc.com',
  '+91 98201 44521',
  'Quote for High-Rise Formwork Systems & Climbing Screens',
  'Sanjana Structures',
  'We are floating an RFQ for our Package 3 Metro Viaduct and station pier construction. Require self-climbing hydraulic formwork and perimeter safety screens for 12 piers in Navi Mumbai starting next month.',
  'new',
  'website'
),
(
  'quote',
  'Sunil Kulkarni',
  'Afcons Infrastructure Ltd.',
  's.kulkarni@afcons.com',
  '+91 97690 12845',
  'Quote for Smart Ultrasonic Gas Metering Network',
  'Sanjana Metering',
  'Looking for qualified metering partner for 15,000 smart domestic and industrial ultrasonic gas meters with LoRaWAN telemetry for city gas distribution project near Surat. Please share calibration accreditations.',
  'new',
  'website'
),
(
  'contact',
  'Ananya Sengupta',
  'Tata Consulting Engineers (TCE)',
  'ananya.s@tce.co.in',
  '+91 98310 99402',
  'Vendor Registration for Circular Slag & Metal Recovery',
  'Sanjana Recovery',
  'We are preparing the approved vendor list (AVL) for industrial resource recovery and scrap processing at an integrated plant in Odisha. Would like to review your processing capacity and environmental certifications.',
  'in_progress',
  'website'
),
(
  'quote',
  'Manish Chawla',
  'KEC International Ltd.',
  'mchawla@kecrpg.com',
  '+91 98112 30981',
  'Quote for Heavy Scaffolding & Shoring Towers',
  'Sanjana Structures',
  'Require urgent rate contract for 300 MT of modular cuplock scaffolding and heavy-duty shoring towers with hot-dip galvanized finish. Delivery required at Nagpur substation site.',
  'in_progress',
  'website'
),
(
  'quote',
  'Vikramaditya Solanki',
  'Shapoorji Pallonji Engineering & Construction',
  'v.solanki@shapoorji.com',
  '+91 98790 55120',
  'Quote for Automated Calibration Benches',
  'Sanjana Metering',
  'Please quote for 2 dual-run automated flow calibration benches for testing DN15-DN50 smart water and gas meters. Required for utility testing lab in Bandra-Kurla Complex.',
  'quoted',
  'website'
),
(
  'quote',
  'Karthik Ramanathan',
  'Godrej Construction',
  'karthik.r@godrej.com',
  '+91 94440 88219',
  'Quote for Industrial Metal Scrap Recovery Processing',
  'Sanjana Recovery',
  'We require an on-site scrap segregation, shearing, and recovery solution for our industrial facility in Bhiwandi (estimated 800 MT/month scrap volume). Looking for turnkey pricing and recovery yields.',
  'quoted',
  'website'
),
(
  'quote',
  'Pradeep Nambiar',
  'JSW Projects Ltd.',
  'pradeep.nambiar@jsw.in',
  '+91 98860 33412',
  'Quote for Formwork Aluminum Decking Systems',
  'Sanjana Structures',
  'Need 4,500 sq.m of modular aluminum slab formwork with quick-strip prop heads for commercial project at Vijayanagar plant. Please specify dispatch lead time.',
  'closed',
  'website'
),
(
  'contact',
  'Meera Joshi',
  'ArchAxis Structural Consultants',
  'meera@archaxis.in',
  '+91 98230 44109',
  'Technical Query on Climbing Screen Wind Load Standards',
  'Sanjana Structures',
  'We are specifying exterior climbing safety screens for a 45-storey residential tower in Ahmedabad. Could you confirm wind load design ratings and deflection limits for your system?',
  'closed',
  'website'
),
(
  'quote',
  'Harish Patel',
  'Gujarat Infra Projects Pvt. Ltd.',
  'harish@gujinfra.com',
  '+91 98250 77123',
  'Quote for IoT Flow Transmitter Skids',
  'Sanjana Metering',
  'Please provide price for 12 explosion-proof battery-powered IoT flow monitoring skids for regional gas pipeline monitoring near Vadodara.',
  'new',
  'website'
),
(
  'quote',
  'Naveen Patnaik',
  'Utkal Industrial Erectors',
  'naveen@utkalerectors.com',
  '+91 99370 22341',
  'Quote for Heavy-Duty Electroforged Steel Gratings',
  'Steel fabrication',
  'Requirement of 1,200 sq. meters of electroforged hot-dip galvanized gratings (bearing bar 32x5 mm, pitch 30x100 mm) with matching fixing saddle clamps for thermal power plant drainage ducts.',
  'new',
  'website'
),
(
  'contact',
  'Amitabh Saxena',
  'NCC Limited',
  'amitabh.saxena@nccltd.in',
  '+91 98490 66520',
  'Inquiry for Fabricated Substation Structures',
  'Steel fabrication',
  'We are bidding for a 400kV PowerGrid substation package in Madhya Pradesh. Need pre-bid tie-up for approximately 900 MT of fabricated galvanized lattice structures.',
  'in_progress',
  'website'
),
(
  'quote',
  'Rameshwar Bhardwaj',
  'Bhardwaj Heavy Fabricators',
  'rameshwar@bhardwajsteel.com',
  '+91 94140 11984',
  'Quote for ERW Heavy Structural Steel Pipes',
  'Steel manufacturing',
  'Need 120 MT of 400mm NB structural pipes with 10mm wall thickness in IS 1161 YSt 240 grade. Destination: Kota, Rajasthan.',
  'quoted',
  'website'
),
(
  'quote',
  'Subhashis Roy',
  'Bridge & Roof Co. (India) Ltd.',
  's.roy@bridgeroof.co.in',
  '+91 98300 77810',
  'Quote for Anchor Bolts, Embedment Plates & Base Assemblies',
  'Custom project solution',
  'Urgent quote required for 48 sets of heavy foundation cage assemblies with M48 Grade 8.8 anchor studs and 40mm CNC milled embedment plates for a fertilizer plant compressor foundation.',
  'quoted',
  'website'
),
(
  'contact',
  'Siddharth Deshmukh',
  'Deshmukh & Associates Architects',
  'sid@deshmukharchitects.com',
  '+91 98220 33812',
  'Catalogue and Spec Sheet Request',
  'Other',
  'Could you please share your updated PDF structural product catalogue and dimensional tolerance handbook for our design studio library?',
  'closed',
  'website'
);

-- ------------------------------------------------------------------------------
-- 4. PROFESSIONAL SITE CONTENT (Fully fleshed-out non-lorem-ipsum copy)
-- ------------------------------------------------------------------------------

INSERT INTO site_content (key, value)
VALUES
(
  'company',
  '{
    "name": "Sanjana Steel Craft",
    "tagline": "Integrated engineering solutions across structures, metering, and recovery.",
    "description": "Sanjana Steel Craft is an integrated engineering enterprise delivering high-rise formwork systems, heavy scaffolding, IoT smart metering infrastructure, and sustainable circular metallurgy services across India.",
    "founded_year": "2008",
    "headquarters": "Mumbai, Maharashtra, India"
  }'::jsonb
),
(
  'home',
  '{
    "eyebrow": "ENGINEERED FOR EVERY HEIGHT",
    "headline": "Build. Measure. Recover.",
    "description": "Integrated engineering solutions across structures, metering, and recovery — built around the demands of India’s infrastructure."
  }'::jsonb
),
(
  'about',
  '{
    "profile": "Sanjana Steel Craft operates across three specialized divisions — Sanjana Structures, Sanjana Metering, and Sanjana Recovery. We bridge heavy structural formwork, smart utility metering infrastructure, and circular metallurgy with rigorous engineering standards, modern equipment, and responsive client coordination.",
    "vision": "To be India’s most trusted multi-division engineering partner, setting benchmarks in structural safety, measurement precision, and circular sustainability.",
    "mission": "To empower contractors, utilities, and industrial partners with integrated engineering solutions through skilled teams, cutting-edge technology, and responsible execution across every division.",
    "infrastructure": "Modern fabrication yards, specialized high-rise formwork yards, automated meter testing and calibration benches, and certified metal recovery and processing facilities strategically located across key industrial corridors."
  }'::jsonb
),
(
  'services',
  '{
    "eyebrow": "Our three divisions",
    "title": "Structures · Metering · Recovery",
    "intro": "Integrated engineering solutions across formwork, metering infrastructure, and metal recovery — coordinated around your project requirements.",
    "items": [
      {
        "id": "structures",
        "title": "Sanjana Structures",
        "subtitle": "Formwork & Scaffolding",
        "description": "Complete formwork systems, scaffolding solutions, climbing safety screens and civil structural works for high-rise buildings and infrastructure projects across India.",
        "image": "photo-1504307651254-35680f356dfd"
      },
      {
        "id": "metering",
        "title": "Sanjana Metering",
        "subtitle": "Smart Metering & IoT Infrastructure",
        "description": "Smart meter installation, IoT-enabled flow measurement systems, calibration services and metering infrastructure for utility companies and industrial facilities.",
        "image": "photo-1581092921461-eab62e97a780"
      },
      {
        "id": "recovery",
        "title": "Sanjana Recovery",
        "subtitle": "Circular Metallurgy & Material Processing",
        "description": "MGL recovery, scrap metal processing, sustainable material recovery and circular metallurgy services that turn industrial waste into high-grade value.",
        "image": "photo-1567789884554-0b844b597180"
      }
    ]
  }'::jsonb
),
(
  'industries',
  '{
    "eyebrow": "Industries we serve",
    "title": "Engineering for the work that moves India forward.",
    "intro": "Integrated solutions across high-rise construction, municipal utilities, and circular industrial manufacturing.",
    "items": [
      {
        "title": "Construction & Infrastructure",
        "description": "Engineered formwork systems, heavy scaffolding, climbing safety screens, and structural steel packages for high-rise towers, bridges, and infrastructure builds.",
        "image": "photo-1504307651254-35680f356dfd"
      },
      {
        "title": "Utilities & Smart Metering",
        "description": "IoT-enabled smart meter deployments, high-accuracy flow measurement benches, and distribution infrastructure for natural gas, water, and electricity utilities.",
        "image": "photo-1581092921461-eab62e97a780"
      },
      {
        "title": "Industrial & Resource Recovery",
        "description": "Industrial-scale scrap processing, MGL recovery, and circular metallurgy services turning manufacturing waste into high-specification usable materials.",
        "image": "photo-1567789884554-0b844b597180"
      }
    ]
  }'::jsonb
),
(
  'quality',
  '{
    "eyebrow": "Quality & standards",
    "title": "Quality is engineered into every division.",
    "approach": "Across Sanjana Structures, Sanjana Metering, and Sanjana Recovery, we adhere to strict quality management systems, rigorous metallurgical testing, ISO-aligned inspection protocols, and verified traceability from raw material through final project handover.",
    "certifications": "• ISO 9001:2015 (Quality Management System)\n• ISO 14001:2015 (Environmental Management)\n• ISO 45001:2018 (Occupational Health & Safety)\n• Accredited Calibration Bench for Flow and Smart Gas Meters\n• In-house NDT Level II certified inspectors and Metallurgical Testing"
  }'::jsonb
),
(
  'contact',
  '{
    "email": "enquiry@sanjanasteelcraft.in",
    "phone": "+91 22 2847 5000",
    "address": "Sanjana Steel Craft, Plot 14-B, MIDC Industrial Area, Phase II, Taloja, Navi Mumbai, Maharashtra 410208, India",
    "whatsapp": "+919820144521",
    "map_query": "MIDC Industrial Area Taloja Navi Mumbai"
  }'::jsonb
)
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value,
  updated_at = NOW();
