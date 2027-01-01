/**
 * Site content. To replace a placeholder picture, drop the new file into
 * src/assets with the same file name, or change the import below.
 */
import { siteConfig } from "./site-config";
import teklaGuide from "./tekla-guide.json";
import { path as signageGuidePath, linkLabel as signageGuideLabel } from "./signage-guide.json";
import logo from "@/assets/skalaup-logo.png";
import logoReveal from "@/assets/skalaup-gold-reveal.webp";
import heroImage from "@/assets/gallery.webp";
import aboutImage from "@/assets/about-studio.jpg";
import steelImage from "@/assets/service-tekla.jpg";
import exhibition1 from "@/assets/service-exhibition.jpg";
import exhibition2 from "@/assets/portfolio-exhibition-2.jpg";
import signage1 from "@/assets/service-signage.jpg";
import wayfinding from "@/assets/wayfinding-totem.webp";
import joinery1 from "@/assets/service-joinery.jpg";
import joinery2 from "@/assets/portfolio-joinery-2.jpg";
import merch1 from "@/assets/service-visual-merchandising.jpg";
import merch2 from "@/assets/portfolio-visual-merchandising-2.jpg";
import furniture1 from "@/assets/service-furniture.jpg";
import furniture2 from "@/assets/portfolio-furniture-2.jpg";
import graphic1 from "@/assets/service-graphic-design.jpg";
import graphic2 from "@/assets/portfolio-graphic-design-2.jpg";
import web1 from "@/assets/service-website-development.jpg";
import web2 from "@/assets/portfolio-website-development-2.jpg";
import apartmentPlan from "@/assets/apartment-plan-2d-sketch.jpg";
import apartmentView from "@/assets/apartment-plan-3d.webp";
import exhibition3 from "@/assets/portfolio-exhibition-3.jpg";
import signage3 from "@/assets/portfolio-signage-3.jpg";
import joinery3 from "@/assets/portfolio-joinery-3.jpg";
import merch3 from "@/assets/portfolio-visual-merchandising-3.jpg";
import furniture3 from "@/assets/portfolio-furniture-3.jpg";
import processConcept from "@/assets/process-concept-3d.webp";
import processTechnical from "@/assets/process-technical-drawing.jpg";
import processProduction from "@/assets/process-production-drawing.jpg";

export { aboutImage, logo, logoReveal };

export const heroCopy = {
  image: heroImage,
  imageAlt: "A sunlit tree and sculpture plinths inside a gallery with brass lighting",
  heading: "From Concept to Creation.",
  accent: "We",
  secondLine: "Bring Ideas to\u00a0Life.",
  description:
    "From exhibition stands and custom joinery to structural steel, signage, branding, and websites, we deliver precision 3D visuals and fabrication-ready technical drawings—built to take your project seamlessly from concept to reality.",
  enquiry: "Discuss your project",
  services: "Explore our services",
  shortcuts: [
    { icon: "technical", label: "Engineering & Technical Design", href: "#tekla-structures" },
    { icon: "branding", label: "Graphic Design & Branding", href: "#graphic-design" },
    { icon: "web", label: "Website Design & Development", href: "#website-development" },
  ],
} as const;

export const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Our Process", href: "#process" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Contact", href: "#contact" },
] as const;

export const aboutCopy = {
  eyebrow: "About " + siteConfig.companyName,
  heading: "From first sketch",
  accent: "to final fit.",
  imageAlt: "Designers reviewing architectural plans with a scale ruler and pencil",
  caption: "Drawing review",
  imageLabel: "Design process",
  intro:
    "We design exhibition stands and shopfronts across the UAE and prepare AutoCAD shop drawings for contractors and fabricators. We also provide remote design and detailing support to businesses across the GCC, Europe, the USA, Canada and Australia.",
  detail:
    "We model steel frames in Tekla Structures and detail how signs, lighting and joinery fit together. Our graphic and web designers carry the same identity from your shopfront to your website.",
  portfolio: "View our work",
  steel: "Explore steel detailing",
} as const;

export const servicesCopy = {
  eyebrow: "Our services",
  title: "Design & detailing",
  subtitle: "Explore the drawings, models and digital work we can prepare for your project.",
} as const;

export type Service = {
  id: string;
  /** Preserve links to services now grouped under a shared card. */
  formerId?: string;
  number: string;
  title: string;
  description: string;
  deliverables: string[];
  image: string;
  imageAlt: string;
  comparison?: {
    plan: string;
    planAlt: string;
    instruction: string;
  };
  /** True when the three-stage drawing process applies to this service. */
  usesProcess: boolean;
  guide?: { path: string; linkLabel: string; showOnCard?: boolean };
};

export const teklaService: Service = {
  id: "tekla-structures",
  number: "02",
  title: "Tekla Structures Design",
  description:
    "We model structural steel in Tekla Structures and prepare shop drawings from your approved engineering plans.",
  deliverables: [
    "3D steel model with beams, columns and bracing",
    "General arrangement and erection drawings",
    "Assembly and single-part fabrication drawings",
    "Material lists and bolt schedules",
  ],
  guide: { path: teklaGuide.path, linkLabel: teklaGuide.linkLabel },
  image: steelImage,
  imageAlt: "Steel workshop frame with open bays and roof beams against the Dubai skyline",
  usesProcess: false,
};

export const services: Service[] = [
  {
    id: "exhibition",
    formerId: "visual-merchandising",
    number: "01",
    title: "Exhibitions & Retail Displays",
    description:
      "We plan exhibition stands, window displays and retail layouts around your products and visitor flow.",
    deliverables: [
      "3D stand concepts and visual merchandising layouts",
      "Dimensioned plans, elevations and project support through approval",
      "Production drawings for stands and display units",
    ],
    image: exhibition1,
    imageAlt: "Exhibition stand with charcoal structure, lit display walls and a timber counter",
    usesProcess: true,
  },
  teklaService,
  {
    id: "civil-architectural-2d-to-3d",
    number: "03",
    title: "Civil & Architectural 2D to 3D",
    description:
      "We convert 2D CAD plans into realistic 3D layouts, perspective views, and construction-ready detailing for residential and commercial spaces.",
    deliverables: [
      "3D layouts based on your 2D CAD plans",
      "Furnished isometric and perspective views",
      "Dimensioned plans, sections and construction details",
    ],
    image: apartmentView,
    imageAlt: "Furnished 3D view of a one-bedroom apartment with a balcony and open living area",
    comparison: {
      plan: apartmentPlan,
      planAlt: "Dimensioned 2D floor plan of a 63.5 m² one-bedroom apartment",
      instruction: "Drag left or right to compare 2D and 3D.",
    },
    usesProcess: false,
  },
  {
    id: "signage",
    guide: { path: signageGuidePath, linkLabel: signageGuideLabel, showOnCard: true },
    number: "04",
    title: "Signage Design",
    description:
      "We design shopfront signs, illuminated letters and wayfinding systems, with details for fabrication and installation.",
    deliverables: [
      "3D signage concepts and placement studies",
      "Sign layouts, dimensions and finish specifications",
      "Letter sections, fixing details and installation drawings",
    ],
    image: signage1,
    imageAlt: "Backlit brass dimensional signage mounted on a dark stone facade",
    usesProcess: true,
  },
  {
    id: "joinery",
    formerId: "custom-furniture",
    number: "05",
    title: "Joinery & Custom Furniture",
    description:
      "We prepare joinery and interior fit-out drawings for reception counters, built-in cabinetry and bespoke furniture.",
    deliverables: [
      "3D concepts for fitted joinery and freestanding furniture",
      "Plans, elevations and sections for approval",
      "Shop drawings with materials, hardware and assembly details",
    ],
    image: joinery1,
    imageAlt: "Fitted oak wall cabinetry with lit shelves beside a stone reception counter",
    usesProcess: true,
  },
  {
    id: "graphic-design",
    number: "06",
    title: "Graphic Design",
    description:
      "We design logos, brand identities and print artwork, then adapt them for digital campaigns and social media.",
    deliverables: [
      "Posters and social media advertisements",
      "Promotional graphics and print artwork",
      "Short advertising videos for social media",
    ],
    image: graphic1,
    imageAlt: "Printed graphic design pieces with bold geometric shapes and colour swatches",
    usesProcess: false,
  },
  {
    id: "website-development",
    number: "07",
    title: "Website Development",
    description:
      "We build responsive business websites and landing pages with clear navigation, mobile-friendly UI/UX design and on-page SEO.",
    deliverables: [
      "Responsive website design and development",
      "Static business websites and campaign landing pages",
      "Website maintenance and updates",
    ],
    image: web1,
    imageAlt: "Laptop and phone showing a responsive website for a Dubai villa",
    usesProcess: false,
  },
];

function studyService(id: string) {
  const service = services.find((item) => item.id === id);
  if (!service) throw new Error("Unknown slide service " + id);
  return service;
}

const apartment = studyService("civil-architectural-2d-to-3d");

export const designStudies = [
  {
    title: "Studio overview",
    image: heroCopy.image,
    alt: heroCopy.imageAlt,
    service: null,
    copy: heroCopy,
  },
  {
    title: "Structural steel detailing",
    image: teklaService.image,
    alt: teklaService.imageAlt,
    service: teklaService,
    copy: {
      heading: "Steel Detailing with",
      accent: "Tekla",
      secondLine: "Structures.",
      description:
        "We turn your steel plans into a Tekla model, assembly drawings and part lists for the fabrication shop.",
      enquiry: "Discuss steelwork",
      services: "View service",
    },
  },
  {
    title: "Signage design",
    image: signage1,
    alt: "Illuminated dimensional letters on a dark stone shopfront",
    service: studyService("signage"),
    copy: {
      heading: "Shopfront Signage.",
      accent: "Letters",
      secondLine: "in Light.",
      description:
        "Preview your sign after dark. Our drawings show how each letter is lit, wired and fixed to the wall.",
      enquiry: "Discuss signage",
      services: "View signage",
    },
  },
  {
    title: "Joinery & custom furniture",
    image: joinery1,
    alt: "Fitted oak panels and a stone reception counter",
    service: studyService("joinery"),
    copy: {
      heading: "Bespoke Joinery.",
      accent: "Drawn",
      secondLine: "to Fit.",
      description:
        "We detail the panels, joints and fittings your workshop needs to build cabinetry and reception counters.",
      enquiry: "Discuss joinery",
      services: "View joinery",
    },
  },
  {
    title: "Website development",
    image: web1,
    alt: "Dubai villa website on a laptop and phone",
    service: studyService("website-development"),
    copy: {
      heading: "Business Websites.",
      accent: "Built",
      secondLine: "for Enquiries.",
      description:
        "Show your work and turn visits into enquiries with a website designed for phones, tablets and desktops.",
      enquiry: "Discuss a website",
      services: "View web services",
    },
  },
  {
    title: "2D to 3D floor plans",
    image: apartment.image,
    alt: apartment.imageAlt,
    service: apartment,
    copy: {
      heading: "Your Floor Plan.",
      accent: "Furnished",
      secondLine: "in 3D.",
      description:
        "See how the sofa and dining table fit in this 63.5\u00a0m² apartment.",
      enquiry: "Send your plan",
      services: "View service",
    },
  },
] as const;

export const processCopy = {
  eyebrow: "Our Workflow",
  title: "How We Bring",
  accent: "Spaces to Life",
  subtitle:
    "We take exhibition, signage and joinery projects in the UAE from concept to fabrication in three stages.",
} as const;

export const processStages = [
  {
    id: "concept",
    number: "01",
    title: "Concept 3D Drawing",
    description:
      "We turn your ideas into a 3D model so you can see the layout, compare finishes and check how people will move through the space.",
    image: processConcept,
    imageAlt: "Designer looking at a 3D exhibition stand model on a desktop monitor",
  },
  {
    id: "approval",
    number: "02",
    title: "Technical Drawing for Client Approval",
    description:
      "We prepare plans, elevations and sections with dimensions and material specifications for you to review and approve.",
    image: processTechnical,
    imageAlt: "Designer and client reviewing dimensioned drawings of a reception counter",
  },
  {
    id: "fabrication",
    number: "03",
    title: "Production Drawing for Fabrication",
    description:
      "We turn the approved design into shop drawings, cut lists and assembly views that show the workshop how each part fits together.",
    image: processProduction,
    imageAlt: "Joinery workshop with an exploded assembly drawing and a cut list on screen",
  },
] as const;

export const portfolioCopy = {
  eyebrow: "Portfolio",
  title: "Selected Work",
  subtitle:
    "Explore design concepts for exhibition stands, shopfronts, interiors, print and websites.",
  study: "Design concept",
  inHouse: "In-house project",
} as const;

export const portfolioCategories = [
  "Exhibition",
  "Signage",
  "Joinery",
  "Visual Merchandising",
  "Custom Furniture",
  "Graphic Design",
  "Website Development",
] as const;

export type PortfolioCategory = (typeof portfolioCategories)[number];

export type PortfolioItem = {
  id: string;
  title: string;
  category: PortfolioCategory;
  image: string;
  alt: string;
  alignTop?: boolean;
  inHouse?: boolean;
  description?: string;
};

/** Design studies shown in Selected Work. */
export const portfolioItems: PortfolioItem[] = [
  {
    id: "p1",
    title: "Island Exhibition Stand",
    category: "Exhibition",
    image: exhibition2,
    alt: "Island exhibition stand with a suspended lighting ring",
  },
  {
    id: "p2",
    title: "Facade Signage Concept",
    category: "Signage",
    image: signage1,
    alt: "Backlit brass facade signage on dark stone",
  },
  {
    id: "p3",
    title: "Reception Wall Joinery",
    category: "Joinery",
    image: joinery1,
    alt: "Oak wall cabinetry with a stone reception counter",
  },
  {
    id: "p4",
    title: "Window Display Concept",
    category: "Visual Merchandising",
    image: merch1,
    alt: "Retail window display with stepped plinths",
  },
  {
    id: "p5",
    title: "Dining Table and Bench",
    category: "Custom Furniture",
    image: furniture2,
    alt: "Pale oak dining table with a steel base and matching bench",
  },
  {
    id: "p6",
    title: "Poster Series",
    category: "Graphic Design",
    image: graphic2,
    alignTop: true,
    alt: "Black and gold SkalaUp posters promoting design services and a shopfront signage upgrade",
  },
  {
    id: "p7",
    title: "Responsive Business Website",
    category: "Website Development",
    image: web2,
    alt: "Dubai skyline on a SkalaUp business website displayed on a laptop beside a branded phone",
  },
  {
    id: "p8",
    title: "Trade Show Stand",
    category: "Exhibition",
    image: exhibition1,
    alt: "Trade show stand with lit display walls",
  },
  {
    id: "p9",
    title: "Wayfinding Totem",
    category: "Signage",
    image: wayfinding,
    alt: "Curved bronze and gold wayfinding totem with Arabic and English directions on a desert walkway",
  },
  {
    id: "p10",
    title: "Slatted Lounge Seating",
    category: "Joinery",
    image: joinery2,
    alt: "Dark oak slatted wall with built-in bench seating",
  },
  {
    id: "p11",
    title: "In-Store Display Island",
    category: "Visual Merchandising",
    image: merch2,
    alt: "Tiered travertine retail display island",
  },
  {
    id: "p12",
    title: "Lounge Chair and Side Table",
    category: "Custom Furniture",
    image: furniture1,
    alt: "Walnut lounge chair with a side table",
  },
  {
    id: "p13",
    title: "Brand Print Collateral",
    category: "Graphic Design",
    image: graphic1,
    alt: "Printed brand graphics laid out on a desk",
  },
  {
    id: "p14",
    title: "Landing Page Layout",
    category: "Website Development",
    image: web1,
    alt: "Dubai villa landing page on a laptop and phone in a sunlit studio",
  },
  {
    id: "p15",
    title: "Convention Hall Stand Concept",
    category: "Exhibition",
    image: exhibition3,
    alt: "Exhibition booth with a timber reception counter in a convention hall",
  },
  {
    id: "p16",
    title: "Shopfront Sign Concept",
    category: "Signage",
    image: signage3,
    alt: "Charcoal shopfront with halo-lit brass signage at early evening",
  },
  {
    id: "p17",
    title: "Walnut Reception Concept",
    category: "Joinery",
    image: joinery3,
    alt: "Walnut reception desk and fitted wall joinery in natural daylight",
  },
  {
    id: "p18",
    title: "Boutique Display Concept",
    category: "Visual Merchandising",
    image: merch3,
    alt: "Boutique shelving and product display under warm track lighting",
  },
  {
    id: "p19",
    title: "Slatted Sideboard Concept",
    category: "Custom Furniture",
    image: furniture3,
    alt: "Oak sideboard with slatted doors and slim steel legs",
  },
];

export const whyChooseUs = [
  {
    icon: "sparkles",
    title: "Creative Excellence",
    text: "Original concepts that give every space and brand a distinct presence.",
  },
  {
    icon: "ruler",
    title: "Technical Precision",
    text: "Accurate dimensions, specifications and detailing in every drawing.",
  },
  {
    icon: "file-check",
    title: "Production-Ready Documentation",
    text: "Drawings prepared with the detail fabricators need to build.",
  },
  {
    icon: "layers",
    title: "Multiple Services Under One Roof",
    text: "Design, technical drawings, graphics and websites from one team.",
  },
  {
    icon: "handshake",
    title: "Client-Focused Approach",
    text: "Your requirements, feedback and approvals guide each stage.",
  },
  {
    icon: "badge-check",
    title: "Quality and Attention to Detail",
    text: "Careful review of every line, finish and deliverable.",
  },
] as const;
