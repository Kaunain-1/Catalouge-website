// ---------------------------------------------------------------------------
// Product data — EDIT THIS FILE to add / change products.
// Each product: id, name, category, size (short spec line), description,
// specs (table shown in the detail popup), image (optional URL).
// ---------------------------------------------------------------------------

export const CATEGORIES = ["HDPE Pipes", "PVC Pipes", "CPVC Pipes", "Steel Pipes", "Fittings & Valves"];

const U = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;

export const PRODUCTS = [
  {
    id: "hdpe-110",
    name: "HDPE Pipe 110mm PN16",
    category: "HDPE Pipes",
    size: "110mm · PN16 · 6m length",
    description: "High-density polyethylene pipe for water supply lines, borewell delivery and industrial pipelines. Corrosion-free and suitable for underground installation.",
    specs: { Material: "HDPE PE100", Size: "110 mm", Pressure: "PN16 (16 bar)", Length: "6 metres", Standards: "IS 4984" },
    image: U("photo-1541888946425-d81bb19240f5")
  },
  {
    id: "hdpe-90-sprinkler",
    name: "HDPE Sprinkler Pipe 90mm",
    category: "HDPE Pipes",
    size: "90mm · PN10 · 6m length",
    description: "Lightweight HDPE pipe made for agricultural sprinkler irrigation systems. Easy to lay in fields and long service life in sunlight.",
    specs: { Material: "HDPE PE80", Size: "90 mm", Pressure: "PN10 (10 bar)", Length: "6 metres", Standards: "ISO 4427" },
    image: U("photo-1504307651254-35680f356dfd")
  },
  {
    id: "hdpe-drip-16",
    name: "HDPE Drip Irrigation Lateral 16mm",
    category: "HDPE Pipes",
    size: "16mm · 100m coil",
    description: "16mm lateral pipe for drip irrigation in orchards, vegetables and landscaping. Supplied in 100 metre coils with uniform wall thickness.",
    specs: { Material: "LDPE / HDPE", Size: "16 mm", Coil: "100 metres", Pressure: "Up to 4 bar", Use: "Drip irrigation" },
    image: U("photo-1504307651254-35680f356dfd")
  },
  {
    id: "pvc-agri-4",
    name: "PVC Agriculture Pipe 4 inch",
    category: "PVC Pipes",
    size: "4 inch · Class 6 · 6m",
    description: "UPVC agriculture pipe for borewell water delivery and farm irrigation. Smooth inner wall reduces friction loss and power consumption.",
    specs: { Material: "UPVC", Size: "4 inch (110mm)", Class: "Class 6", Length: "6 metres", Standards: "IS 13592" },
    image: U("photo-1541888946425-d81bb19240f5")
  },
  {
    id: "pvc-conduit-25",
    name: "PVC Conduit Pipe 25mm",
    category: "PVC Pipes",
    size: "25mm · 3m length",
    description: "Electrical conduit pipe for concealed wiring in homes and buildings. Fire-retardant grade available on request.",
    specs: { Material: "PVC", Size: "25 mm", Length: "3 metres", Use: "Electrical conduit", Standards: "IS 9537" },
    image: U("photo-1621905251189-08b45d6a269e")
  },
  {
    id: "cpvc-1inch",
    name: "CPVC FlowGuard Pipe 1 inch",
    category: "CPVC Pipes",
    size: "1 inch · SDR-11 · 3m",
    description: "CPVC hot and cold water pipe for plumbing lines that handle higher temperatures. Smooth flow with negligible scaling over time.",
    specs: { Material: "CPVC", Size: "1 inch (33.4mm)", Pressure: "PN16", Length: "3 metres", Standards: "IS 15778" },
    image: U("photo-1585704032915-c3400ca199e7")
  },
  {
    id: "cpvc-cement",
    name: "CPVC Solvent Cement 500ml",
    category: "CPVC Pipes",
    size: "500ml tin with brush applicator",
    description: "Solvent cement for strong, leak-proof CPVC joints in plumbing work. Suitable for pipe sizes up to 2 inch.",
    specs: { Pack: "500 ml tin", Type: "Solvent cement", Use: "CPVC joints to 2 inch", "Shelf life": "24 months" },
    image: U("photo-1585704032915-c3400ca199e7")
  },
  {
    id: "gi-2inch",
    name: "GI Steel Pipe 2 inch",
    category: "Steel Pipes",
    size: "2 inch · medium class · 6m",
    description: "Galvanised iron pipe for water lines, fencing and structural work. Zinc coating protects against rust in outdoor use.",
    specs: { Material: "Galvanised iron", Size: "2 inch (60.3mm)", Class: "Medium", Length: "6 metres", Standards: "IS 1239" },
    image: U("photo-1504307651254-35680f356dfd")
  },
  {
    id: "ms-4inch",
    name: "MS ERW Steel Pipe 4 inch",
    category: "Steel Pipes",
    size: "4 inch · ERW · 6m",
    description: "Electric-resistance welded mild steel pipe for industrial carrying lines, sheds and fabrication work.",
    specs: { Material: "Mild steel ERW", Size: "4 inch (114.3mm)", Length: "6 metres", Standards: "IS 3589" },
    image: U("photo-1541888946425-d81bb19240f5")
  },
  {
    id: "pvc-elbow-2",
    name: "PVC Elbow 90° — 2 inch",
    category: "Fittings & Valves",
    size: "2 inch · solvent weld",
    description: "90 degree elbow for joining PVC pipes at corners in drainage and water lines. Injection moulded for a uniform, leak-free fit.",
    specs: { Material: "UPVC", Size: "2 inch", Angle: "90°", Joint: "Solvent weld" },
    image: U("photo-1585704032915-c3400ca199e7")
  },
  {
    id: "pvc-tee-3",
    name: "PVC Tee — 3 inch",
    category: "Fittings & Valves",
    size: "3 inch · solvent weld",
    description: "Equal tee for branching 3 inch PVC lines in drainage, agriculture and plumbing installations.",
    specs: { Material: "UPVC", Size: "3 inch", Type: "Equal tee", Joint: "Solvent weld" },
    image: U("photo-1621905251189-08b45d6a269e")
  },
  {
    id: "ball-valve-1",
    name: "CPVC Ball Valve 1 inch",
    category: "Fittings & Valves",
    size: "1 inch · full bore",
    description: "Full-bore ball valve for CPVC plumbing lines. Quarter-turn handle gives quick shut-off with low pressure drop.",
    specs: { Material: "CPVC body", Size: "1 inch", Type: "Full bore ball valve", Operation: "Quarter turn" },
    image: U("photo-1585704032915-c3400ca199e7")
  }
];

// ---------------------------------------------------------------------------
// ADMIN LOGIN (demo fallback) — change your admin email/password HERE.
// When Supabase is connected (js/config.js), real logins use Supabase Auth
// accounts instead; this demo pair only works as a fallback until then.
// ---------------------------------------------------------------------------
export const ADMIN = {
  email: "admin@apexpipes.example",
  password: "apex123"
};

export const COMPANY = {
  name: "Apex Pipes",
  fullName: "Apex Pipes & Fittings",
  phone: "+91 98250 12345",
  phoneIntl: "919825012345",
  email: "sales@apexpipes.example",
  address: "Plot 18, GIDC Industrial Estate, Vatva, Ahmedabad — 382445, Gujarat",
  hours: "Mon–Sat · 9:30am–7:00pm"
};
