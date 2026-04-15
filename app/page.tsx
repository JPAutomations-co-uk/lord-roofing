"use client";

import {
  motion, useInView, AnimatePresence, useScroll, useTransform,
  useMotionValue, useSpring,
} from "framer-motion";
import { useRef, useState, useEffect, type MouseEvent as ReactMouseEvent } from "react";
import Image from "next/image";
import {
  ArrowRight, Shield, Star, ChevronDown, Check,
  Phone, Clock, MapPin, Play, Home, Wrench, Sun,
  Zap, AlertTriangle, HardHat, Layers, Wind,
  Droplets, Building2, TreePine, Mail,
} from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;

const px = (id: number, w = 800) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

const LOGO_URL = "https://www.lordroofing.co.uk/wp-content/uploads/2018/11/lord-roofing-logo.png";

const IMAGES = {
  heroMain:   px(3030272),        // Aerial residential roofscape
  heroFloat:  px(7788264, 600),   // Roofer on site
  service:    px(19046324),       // Roof tiles close-up
  lifestyle1: px(48784, 600),     // Slate roof
  lifestyle2: px(4394224, 600),   // House chimney
  lifestyle3: px(2219074, 600),   // Stone driveway / grounds
  howto1:     px(13572282, 400),  // Property exterior
  howto2:     px(7788264, 400),   // Roofer working
  howto3:     px(18815467, 400),  // Finished roof
  included:   px(19046324),       // Tiles close-up
  cta:        px(3030272, 1400),  // Wide aerial
};

const BADGE_CLAIMS = ["New Roofs", "Roof Repairs", "Solar Panels", "Flat Roofing", "Block Paving", "Chimney Stacks", "Grounds Works"];
const TRUST_ITEMS  = ["NFRC Approved", "Checkatrade Member", "Federation of Master Builders", "50+ Locations"];

const ACCREDITATIONS = [
  "Checkatrade", "NFRC", "Federation of\nMaster Builders", "TrustMark", "CERTASS",
  "Durabound", "VELUX Installer", "Tobermore", "CPA Craftsman", "Bark Verified",
];

const PROCESS_STAGES = [
  { period: "Enquiry",    desc: "Call, email or use our online form — same day response guaranteed" },
  { period: "Survey",     desc: "Free no-obligation site survey and honest assessment of works needed" },
  { period: "Quote",      desc: "Full written quotation with itemised costs — no hidden charges ever" },
  { period: "Schedule",   desc: "Start date, materials and timeline agreed and confirmed in writing" },
  { period: "Works",      desc: "Carried out to the highest standard by our experienced teams" },
  { period: "Completion", desc: "Full walkthrough, sign-off, and all waste removed from site" },
];

type ServiceCategory = "roofing" | "building" | "grounds";

const SERVICE_CATEGORIES: Record<ServiceCategory, { label: string; icon: typeof Home; colour: string; services: { icon: typeof Home; name: string; badge: string; detail: string }[] }> = {
  roofing: {
    label: "Roofing",
    icon: Home,
    colour: "text-yellow-400",
    services: [
      { icon: Home,     name: "New Roofs",                  badge: "Full installation",  detail: "Pitched, hipped, flat or complex new roofs. Any tile or material specification, built to last." },
      { icon: Wrench,   name: "Roof Repairs",               badge: "Any scale",          detail: "Single tile to full section. Honest assessment, fixed price, guaranteed workmanship." },
      { icon: Sun,      name: "Solar Panel Installations",  badge: "MCS certified",      detail: "Integrated solar PV systems installed by certified specialists during a roof build or retrofit." },
      { icon: Layers,   name: "Flat Roofs",                 badge: "GRP & felt",         detail: "Fully watertight GRP fibreglass and felt flat roof systems with long-term guarantee." },
      { icon: Building2,name: "Chimney Stack Repairs",      badge: "Repoint & rebuild",  detail: "Full chimney repointing, flashing replacement, and full stack rebuilds where needed." },
      { icon: Droplets, name: "Leadworks",                  badge: "Valleys & flashings", detail: "Expert lead valleys, soakers and flashings in the correct gauge — done once, done right." },
      { icon: Wind,     name: "Fascias, Soffits & Guttering", badge: "UPVC installed",   detail: "Full UPVC fascia, soffit and guttering installation — maintenance-free and weatherproof." },
      { icon: Home,     name: "Dry Ridge & Dry Verge",      badge: "Modern systems",     detail: "Ventilated dry ridge and verge systems — no mortar failure, no maintenance headaches." },
    ],
  },
  building: {
    label: "Building",
    icon: Building2,
    colour: "text-blue-400",
    services: [
      { icon: Building2, name: "Garage Conversions",       badge: "Full conversion",    detail: "Convert your garage into a usable living space. Planning, building regs, construction — handled." },
      { icon: HardHat,   name: "Listed Building Works",    badge: "Specialist approved", detail: "Sympathetic repairs and alterations to listed buildings. Fully compliant and heritage-appropriate." },
      { icon: Layers,    name: "Rendering",                badge: "External finish",     detail: "External wall rendering in a range of finishes. Weatherproof, smart, and long-lasting." },
      { icon: Wrench,    name: "Repointing",               badge: "All masonry",         detail: "Brickwork, stonework and blockwork repointing using correct mortar specifications." },
      { icon: Wind,      name: "REHAU Windows & Doors",    badge: "Premium UPVC",        detail: "REHAU premium UPVC windows and doors — energy-efficient, secure, and professionally installed." },
      { icon: Sun,       name: "VELUX Windows",            badge: "Approved installer",  detail: "VELUX roof windows installed by approved contractors. Bring natural light into any roof space." },
    ],
  },
  grounds: {
    label: "Grounds Works",
    icon: TreePine,
    colour: "text-green-400",
    services: [
      { icon: Layers,   name: "Patios & Block Paving",     badge: "Tobermore approved",  detail: "Patio and block paving installed by Tobermore-approved contractors. Clean, precise, guaranteed." },
      { icon: Droplets, name: "Resin Bound Driveways",     badge: "Durabound approved",  detail: "Permeable resin bound driveway and path surfaces. SUDS compliant and maintenance-free." },
      { icon: TreePine, name: "Artificial Grass",          badge: "Premium grades",       detail: "Premium artificial lawn installation. No mowing, no watering — looks immaculate year-round." },
    ],
  },
};

const PAIN_POINTS = [
  { icon: AlertTriangle, title: "Roof Left Too Long",       desc: "Most roofing problems were preventable. What starts as a loose tile or cracked pointing becomes structural damage. A free survey costs nothing." },
  { icon: Zap,           title: "Cowboy Contractors",       desc: "We hear this all the time. We're Checkatrade-vetted, NFRC-registered, and members of the Federation of Master Builders. You can check us before you book." },
  { icon: Clock,         title: "No-Shows & Delays",        desc: "We respond same day and stick to our schedule. Our reviews speak for themselves — and we back every job with full written guarantees." },
  { icon: HardHat,       title: "One Trade for Everything", desc: "Roofing, building, grounds works — we cover it all. One contractor, one schedule, one point of contact. No chasing different trades." },
];

const TESTIMONIAL = {
  quote: "My roof started leaking just before our holiday — the team pulled out all the stops to ensure the work was completed in time for peace of mind. A fast, efficient, professional service which I would highly recommend.",
  name: "Simon A.",
  location: "County Durham",
  project: "Roofing Project",
};

const FAQS = [
  { q: "What areas do you cover?", a: "We cover 50+ locations across the North East, including Newcastle, Durham, Darlington, Sunderland, Teesside, Stockton, Hartlepool, Northumberland and beyond. Call 01740 655444 and we'll confirm your area." },
  { q: "Do you provide free quotes?", a: "Yes — all surveys and quotations are completely free with no obligation. We'll visit the site, assess the work, and provide a fully itemised written quote." },
  { q: "Are you accredited and insured?", a: "Yes. We're members of the NFRC, Federation of Master Builders, Checkatrade, TrustMark, CERTASS, Durabound, and more. Fully insured. You can verify every accreditation independently." },
  { q: "Do you do emergency call-outs?", a: "Yes — we provide emergency roofing cover for active leaks and storm damage. Call our head office on 01740 655444 or your nearest regional number for a rapid response." },
  { q: "Can you handle all three trades — roofing, building and grounds?", a: "Yes. That's our unique proposition. One contractor manages roofing, building works and grounds works under a single contract — saving you time, cost and co-ordination headaches." },
  { q: "What guarantee do I get on the work?", a: "All workmanship is covered by a full written guarantee. Material guarantees vary by product — we'll specify exactly what's covered in your quotation before any work begins." },
];

/* ─── SPARK PARTICLE FIELD ─── */
function SparkField() {
  const sparks = Array.from({ length: 45 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 6,
    duration: 2.5 + Math.random() * 3,
    size: 1 + Math.random() * 2,
    drift: (Math.random() - 0.5) * 60,
    opacity: 0.05 + Math.random() * 0.12,
  }));
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {sparks.map((s) => (
        <motion.div
          key={s.id}
          className="absolute rounded-full bg-yellow-400"
          style={{
            left: `${s.x}%`,
            bottom: "-5%",
            width: s.size,
            height: s.size,
            opacity: s.opacity,
          }}
          animate={{
            y: [0, -1100],
            x: [0, s.drift],
            opacity: [s.opacity, s.opacity * 0.8, 0],
          }}
          transition={{
            duration: s.duration,
            repeat: Infinity,
            delay: s.delay,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}

/* ─── FLOATING ORBS ─── */
function FloatingOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      <motion.div
        animate={{ y: [0, -45, 0], x: [0, 25, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-40 -left-40 w-[650px] h-[650px] bg-yellow-500 rounded-full opacity-[0.04] blur-[160px] will-change-transform"
      />
      <motion.div
        animate={{ y: [0, 35, 0], x: [0, -20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute top-1/2 -right-48 w-[550px] h-[550px] bg-amber-400 rounded-full opacity-[0.035] blur-[140px] will-change-transform"
      />
      <motion.div
        animate={{ y: [0, -25, 0], x: [0, 30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 4 }}
        className="absolute -bottom-20 left-1/3 w-96 h-96 bg-yellow-700 rounded-full opacity-[0.03] blur-[100px] will-change-transform"
      />
    </div>
  );
}

/* ─── ROTATING BADGE ─── */
function PulsingBadge() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((p) => (p + 1) % BADGE_CLAIMS.length), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-3 py-1 mb-6">
      <div className="relative">
        <div className="w-1.5 h-1.5 rounded-full bg-[var(--gold)]" />
        <div className="absolute inset-0 w-1.5 h-1.5 rounded-full bg-[var(--gold)] animate-ping" />
      </div>
      <AnimatePresence mode="wait">
        <motion.span
          key={idx}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="text-[11px] font-medium text-[var(--gold)] tracking-wide font-mono"
        >
          {BADGE_CLAIMS[idx]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

/* ─── 3D TILT CARD ─── */
function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0); const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [5, -5]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-5, 5]), { stiffness: 200, damping: 20 });
  function handleMouse(e: ReactMouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  }
  function handleLeave() { x.set(0); y.set(0); }
  return (
    <motion.div ref={ref} onMouseMove={handleMouse} onMouseLeave={handleLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className={className}>
      {children}
    </motion.div>
  );
}

/* ─── MAGNETIC BUTTON ─── */
function MagneticButton({ children, className = "", href }: { children: React.ReactNode; className?: string; href?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0); const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 20 });
  const springY = useSpring(y, { stiffness: 300, damping: 20 });
  function handleMouse(e: ReactMouseEvent<HTMLButtonElement>) {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.15);
    y.set((e.clientY - r.top - r.height / 2) * 0.15);
  }
  function handleLeave() { x.set(0); y.set(0); }
  function handleClick() { if (href) window.open(href, "_blank", "noopener,noreferrer"); }
  return (
    <motion.button ref={ref} onMouseMove={handleMouse} onMouseLeave={handleLeave}
      onClick={handleClick} style={{ x: springX, y: springY }} whileTap={{ scale: 0.95 }}
      className={className}>
      {children}
    </motion.button>
  );
}

/* ─── HERO IMAGE COLLAGE ─── */
function HeroCollage() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [30, -30]);

  return (
    <div ref={ref} className="relative h-[520px] sm:h-[600px]">
      <motion.div
        animate={{ scale: [1, 1.05, 1], opacity: [0.12, 0.28, 0.12] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 rounded-2xl bg-gradient-to-br from-yellow-400/20 via-transparent to-amber-600/15 blur-2xl pointer-events-none"
      />
      <TiltCard className="perspective-1000 absolute inset-0">
        <motion.div style={{ y }} className="relative h-full rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl shadow-black/50">
          <motion.div
            className="absolute inset-0 z-20 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent -skew-x-12 pointer-events-none"
            animate={{ x: ["-150%", "250%"] }}
            transition={{ duration: 4, repeat: Infinity, repeatDelay: 9, ease: "easeInOut" }}
          />
          <Image src={IMAGES.heroMain} alt="Lord Roofing — North East roofing specialists" fill
            className="object-cover" priority sizes="(max-width: 768px) 100vw, 50vw" />
          <div className="absolute bottom-0 inset-x-0 h-36 bg-gradient-to-t from-black/70 via-black/20 to-transparent z-20" />

          {/* Accreditation badge bottom right */}
          <motion.div initial={{ opacity: 0, scale: 0.8, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 1.3, type: "spring", stiffness: 200 }}
            className="absolute bottom-5 right-5 z-30 bg-black/55 backdrop-blur-md border border-yellow-400/25 rounded-xl px-4 py-2.5">
            <div className="flex items-center gap-1 mb-0.5">
              {[1,2,3,4,5].map(n => <Star key={n} className="w-3 h-3 fill-yellow-400 text-yellow-400" />)}
            </div>
            <span className="text-xs font-bold text-white">Checkatrade Verified</span>
          </motion.div>
        </motion.div>
      </TiltCard>

      {/* Floating roofer image */}
      <motion.div initial={{ opacity: 0, x: -20, y: 20 }} animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.9, duration: 0.7, ease }}
        className="absolute -bottom-5 -left-5 w-44 sm:w-52 z-30 rounded-xl overflow-hidden border border-white/20 shadow-2xl shadow-black/50">
        <Image src={IMAGES.heroFloat} alt="Lord Roofing engineer on site"
          width={300} height={300} className="w-full aspect-square object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
          <span className="text-[10px] font-semibold text-white tracking-wide">On Site</span>
        </div>
      </motion.div>

      {/* NFRC chip top */}
      <motion.div initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: [0, -5, 0] }}
        transition={{ delay: 1.0, duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-3 left-6 z-30 bg-yellow-500/15 backdrop-blur-md border border-yellow-500/30 rounded-full px-3.5 py-1.5">
        <span className="text-xs font-semibold text-yellow-300">NFRC Registered ✓</span>
      </motion.div>

      {/* Coverage chip */}
      <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.15, duration: 0.6, ease }}
        className="absolute top-[42%] -right-4 z-30 bg-[var(--bg-card)] border border-white/[0.1] rounded-xl px-3 py-2.5 shadow-xl shadow-black/40">
        <div className="flex items-center gap-2 mb-1">
          <MapPin className="w-3.5 h-3.5 text-[var(--gold)]" />
          <span className="text-[11px] font-semibold text-white">50+ Locations</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-1 h-1 rounded-full bg-yellow-400" />
          <span className="text-[9px] text-[var(--text-secondary)]">Across the North East</span>
        </div>
      </motion.div>

      {/* Services count chip */}
      <motion.div initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: [0, -4, 0] }}
        transition={{ delay: 1.3, duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[12%] -right-2 z-30 bg-[var(--bg-card)] border border-yellow-500/20 rounded-lg px-3 py-2 shadow-lg shadow-black/30">
        <div className="flex items-center gap-1.5">
          <HardHat className="w-3 h-3 text-yellow-400" />
          <span className="text-[10px] font-medium text-[var(--text-secondary)]">3 Trade Divisions</span>
        </div>
      </motion.div>
    </div>
  );
}

/* ─── SERVICE CATEGORY SWITCHER ─── */
function ServiceShowcase() {
  const [active, setActive] = useState<ServiceCategory>("roofing");
  const cat = SERVICE_CATEGORIES[active];
  const CatIcon = cat.icon;

  return (
    <div>
      {/* Category tabs */}
      <div className="flex items-center justify-center gap-2 mb-10 flex-wrap">
        {(Object.entries(SERVICE_CATEGORIES) as [ServiceCategory, typeof SERVICE_CATEGORIES[ServiceCategory]][]).map(([key, val]) => {
          const Icon = val.icon;
          const isActive = active === key;
          return (
            <motion.button
              key={key}
              onClick={() => setActive(key)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                isActive
                  ? "bg-[var(--gold)] text-[var(--bg-primary)] border-[var(--gold)] shadow-lg shadow-yellow-500/20"
                  : "bg-white/[0.04] text-[var(--text-secondary)] border-white/[0.08] hover:border-yellow-500/20 hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {val.label}
            </motion.button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-12 items-center">
        {/* Image */}
        <motion.div key={active + "-img"} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease }} className="relative rounded-2xl overflow-hidden border border-white/[0.06] shadow-2xl shadow-black/30">
          <motion.div
            className="absolute inset-0 z-20 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent -skew-x-12 pointer-events-none"
            animate={{ x: ["-150%", "250%"] }}
            transition={{ duration: 3.5, repeat: Infinity, repeatDelay: 8, ease: "easeInOut" }}
          />
          <Image src={IMAGES.service} alt="Lord Roofing works" width={800} height={600}
            className="w-full aspect-[4/3] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
          <div className="absolute bottom-4 left-4 z-30 flex items-center gap-2 bg-black/50 backdrop-blur-md border border-white/15 rounded-lg px-3 py-2">
            <CatIcon className={`w-4 h-4 ${cat.colour}`} />
            <span className="text-xs font-semibold text-white">{cat.label} Division</span>
          </div>
        </motion.div>

        {/* Services grid */}
        <motion.div key={active + "-grid"} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {cat.services.map((svc, i) => {
              const Icon = svc.icon;
              return (
                <motion.div key={svc.name}
                  initial={{ opacity: 0, y: 15, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: i * 0.07, duration: 0.4, ease }}
                  whileHover={{ y: -2, scale: 1.02 }}
                  className="bg-[var(--bg-card)] rounded-xl border border-white/[0.06] p-4 hover:border-yellow-500/20 transition-all cursor-default">
                  <div className="flex items-center gap-2 mb-2">
                    <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.6 }}
                      className="w-7 h-7 rounded-lg bg-white/[0.06] flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5 text-[var(--gold)]" />
                    </motion.div>
                    <span className="text-xs font-semibold text-[var(--text-primary)]">{svc.name}</span>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                    {svc.badge}
                  </span>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed mt-2">{svc.detail}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ─── ACCREDITATIONS GRID ─── */
function AccreditationsGrid() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <div ref={ref} className="grid grid-cols-3 sm:grid-cols-5 gap-3">
      {ACCREDITATIONS.map((name, i) => (
        <motion.div key={name}
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={inView ? { opacity: 1, scale: 1, y: 0 } : {}}
          transition={{ delay: i * 0.07, duration: 0.5, type: "spring", stiffness: 180 }}
          whileHover={{ y: -3, borderColor: "rgba(234,179,8,0.3)" }}
          className="bg-[var(--bg-card)] border border-white/[0.06] rounded-xl p-3 flex items-center justify-center text-center cursor-default transition-all">
          <div>
            <div className="w-6 h-6 rounded-lg bg-yellow-500/15 border border-yellow-500/20 flex items-center justify-center mx-auto mb-2">
              <Shield className="w-3 h-3 text-yellow-400" />
            </div>
            <span className="text-[10px] font-semibold text-[var(--text-secondary)] leading-tight whitespace-pre-line">{name}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/* ─── LIFESTYLE GALLERY ─── */
function LifestyleGallery() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const images = [
    { src: IMAGES.lifestyle1, label: "Roofing Works",   delay: 0 },
    { src: IMAGES.lifestyle2, label: "Chimney & Stack", delay: 0.15 },
    { src: IMAGES.lifestyle3, label: "Grounds Works",   delay: 0.3 },
  ];
  return (
    <div ref={ref} className="grid grid-cols-3 gap-3 sm:gap-5">
      {images.map((img) => (
        <motion.div key={img.label}
          initial={{ opacity: 0, y: 60, scale: 0.9 }}
          animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ delay: img.delay, duration: 0.7, ease }}
          className="group relative">
          <TiltCard className="perspective-1000">
            <div className="relative rounded-xl overflow-hidden border border-white/[0.06]">
              <motion.div
                className="absolute inset-0 z-10 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent -skew-x-12 pointer-events-none"
                initial={{ x: "-150%" }} whileHover={{ x: "250%" }} transition={{ duration: 0.8 }}
              />
              <Image src={img.src} alt={img.label} width={400} height={500}
                className="w-full aspect-[3/4] object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent z-10" />
              <motion.div initial={{ opacity: 0, y: 10 }} animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: img.delay + 0.4 }} className="absolute bottom-3 left-3 z-20">
                <span className="text-[10px] font-mono text-yellow-400 tracking-wider uppercase">{img.label}</span>
              </motion.div>
            </div>
          </TiltCard>
        </motion.div>
      ))}
    </div>
  );
}

/* ─── PROCESS TIMELINE ─── */
function ProcessTimeline() {
  const [activeIdx, setActiveIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActiveIdx((p) => (p + 1) % PROCESS_STAGES.length), 2800);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/[0.06] bg-[var(--bg-card)] shadow-2xl shadow-black/30">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.06] bg-white/[0.02]">
        <div className="relative">
          <div className="w-1.5 h-1.5 rounded-full bg-[var(--gold)]" />
          <div className="absolute inset-0 w-1.5 h-1.5 rounded-full bg-[var(--gold)] animate-ping" />
        </div>
        <span className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase">Our Process</span>
        <span className="text-[10px] font-mono text-[var(--text-tertiary)] ml-auto">6 steps</span>
      </div>
      <div className="p-1.5 space-y-0.5">
        {PROCESS_STAGES.map((stage, i) => (
          <motion.div key={stage.period}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + i * 0.1, duration: 0.4, ease }}
            onClick={() => setActiveIdx(i)}
            className={`flex items-center gap-2.5 p-2.5 rounded-lg cursor-pointer transition-all duration-300 ${
              activeIdx === i
                ? "bg-white/[0.05] border-l-2 border-l-[var(--gold)]"
                : "border-l-2 border-l-transparent hover:bg-white/[0.02]"
            }`}>
            <div className="flex-1 min-w-0">
              <p className={`text-[12px] font-semibold transition-colors duration-300 ${activeIdx === i ? "text-yellow-300" : "text-[var(--text-primary)]"}`}>
                {stage.period}
              </p>
              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{stage.desc}</p>
            </div>
            {activeIdx === i && (
              <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
                className="shrink-0 flex items-center gap-1 text-[8px] text-[var(--gold)] bg-white/[0.06] px-1.5 py-0.5 rounded">
                <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
                  <Play className="w-2.5 h-2.5 fill-current" />
                </motion.div>
                <span>Active</span>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
      {/* Animated course tile bar */}
      <div className="px-4 py-3 border-t border-white/[0.04] overflow-hidden">
        <div className="relative h-4 flex gap-0.5 rounded overflow-hidden">
          {Array.from({ length: 22 }).map((_, i) => (
            <motion.div key={i}
              className="flex-1 rounded-sm"
              style={{ background: i % 2 === 0 ? "rgba(234,179,8,0.20)" : "rgba(234,179,8,0.10)" }}
              animate={{ opacity: [0.3, 0.9, 0.3], scaleY: [0.6, 1, 0.6] }}
              transition={{ duration: 1.3 + Math.random() * 0.8, repeat: Infinity, delay: i * 0.09, ease: "easeInOut" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── SCROLL PROGRESS ─── */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return (
    <motion.div style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-yellow-700 via-yellow-400 to-yellow-700 z-[60] origin-left"
    />
  );
}

/* ─── ANIMATED COUNTER ─── */
function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const inc = target / 60;
    const timer = setInterval(() => {
      start += inc;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ═══════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════ */
export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] overflow-hidden relative">
      <FloatingOrbs />
      <SparkField />
      <ScrollProgress />

      {/* Slow scan line */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-yellow-400/12 to-transparent z-50 pointer-events-none"
        animate={{ y: ["-1px", "100vh"] }}
        transition={{ duration: 8, repeat: Infinity, repeatDelay: 16, ease: "linear" }}
      />

      {/* ─── NAV ─── */}
      <motion.nav initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
        className="relative z-10 flex items-center justify-between max-w-6xl mx-auto px-6 py-5">
        <motion.div className="flex items-center gap-3" whileHover={{ scale: 1.03 }}
          transition={{ type: "spring", stiffness: 300 }}>
          <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/[0.1] shadow-lg shadow-black/30 flex-shrink-0">
            <Image src={LOGO_URL} alt="Lord Roofing and Grounds Works Ltd"
              width={48} height={48} className="w-full h-full object-contain bg-[#1a2a6c]" />
          </div>
          <div>
            <span className="text-base font-bold text-[var(--text-primary)] font-display leading-none block">
              Lord Roofing &amp; Grounds Works
            </span>
            <span className="text-[9px] text-[var(--text-tertiary)] tracking-wider">Ferryhill · County Durham · North East England</span>
          </div>
        </motion.div>
        <div className="flex items-center gap-4">
          <a href="tel:01740655444"
            className="hidden sm:flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
            <Phone className="w-3 h-3" /><span className="font-medium">01740 655444</span>
          </a>
          <MagneticButton href="tel:01740655444"
            className="text-sm font-semibold bg-gradient-to-r from-yellow-500 to-amber-600 text-[var(--bg-primary)] px-4 py-2 rounded-lg hover:from-yellow-400 hover:to-amber-500 transition-all shadow-lg shadow-yellow-500/15">
            Free Quote
          </MagneticButton>
        </div>
      </motion.nav>

      {/* ─── HERO ─── */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-6 sm:pt-10 pb-16">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease }}>
            <PulsingBadge />
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold text-[var(--text-primary)] leading-[1.08] tracking-tight">
              <motion.span initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }} className="block">
                The Premier
              </motion.span>
              <motion.span initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.6 }}
                className="block bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-400 bg-clip-text text-transparent">
                North East Roofers.
              </motion.span>
            </h1>

            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55, duration: 0.6 }}
              className="mt-5 text-[1.05rem] text-[var(--text-secondary)] max-w-md leading-relaxed">
              Roofing, building and grounds works across{" "}
              <span className="text-yellow-400 font-semibold">50+ locations</span> in County Durham,
              Newcastle, Teesside, Sunderland and Northumberland. Building with you in mind.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75, duration: 0.5 }}
              className="mt-8 flex items-center gap-3 flex-wrap">
              <MagneticButton href="tel:01740655444"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-amber-600 text-[var(--bg-primary)] px-6 py-3.5 rounded-xl text-sm font-bold hover:from-yellow-400 hover:to-amber-500 transition-all shadow-lg shadow-yellow-500/20">
                <Phone className="w-4 h-4" />
                Call 01740 655444
                <motion.span animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}>
                  <ArrowRight className="w-4 h-4" />
                </motion.span>
              </MagneticButton>
              <a href="mailto:enquiries@lordroofing.co.uk"
                className="inline-flex items-center gap-1.5 text-sm text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors">
                <Mail className="w-3.5 h-3.5" />
                enquiries@lordroofing.co.uk
              </a>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.95, duration: 0.6 }}
              className="mt-7 flex items-center gap-2 flex-wrap">
              {TRUST_ITEMS.map((item, i) => (
                <motion.div key={item}
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1 + i * 0.08, duration: 0.4, type: "spring", stiffness: 200 }}
                  whileHover={{ scale: 1.05, borderColor: "rgba(234,179,8,0.3)" }}
                  className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.08] rounded-md px-2.5 py-1.5 cursor-default">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--gold)]" />
                  <span className="text-[11px] text-[var(--text-secondary)]">{item}</span>
                </motion.div>
              ))}
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 0.6 }}
              className="mt-6 flex items-center gap-1.5 text-[11px] text-[var(--text-tertiary)]">
              <MapPin className="w-3 h-3 text-yellow-600 shrink-0" />
              <span>Durham · Newcastle · Darlington · Teesside · Sunderland · Northumberland &amp; 45+ more</span>
            </motion.div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 50, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ delay: 0.25, duration: 0.9, ease }} className="relative lg:pl-4">
            <HeroCollage />
          </motion.div>
        </div>
      </section>

      {/* ─── SOCIAL PROOF TICKER ─── */}
      <section className="border-y border-white/[0.06] bg-white/[0.01] py-5 relative z-10 overflow-hidden">
        <motion.div animate={{ x: [0, -1400] }} transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
          className="flex items-center gap-14 whitespace-nowrap">
          {[...Array(3)].map((_, rep) => (
            <div key={rep} className="flex items-center gap-14">
              <div className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-yellow-500" />
                <span className="text-sm text-[var(--text-secondary)] font-medium">NFRC Registered · CERTASS Approved · Federation of Master Builders</span>
              </div>
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map(n => <Star key={n} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />)}
                <span className="text-sm text-[var(--text-secondary)] ml-1.5">Checkatrade Verified</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-yellow-600" />
                <span className="text-sm text-[var(--text-tertiary)]">Durham · Newcastle · Teesside · Sunderland · Northumberland</span>
              </div>
              <div className="flex items-center gap-1.5">
                <HardHat className="w-3.5 h-3.5 text-yellow-600" />
                <span className="text-sm text-[var(--text-tertiary)]">Roofing · Building · Grounds Works</span>
              </div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ─── PAIN POINTS ─── */}
      <section className="py-20 relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Sound familiar?{" "}
              <span className="bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">We fix that.</span>
            </h2>
            <p className="text-[var(--text-secondary)] mt-3 max-w-sm mx-auto text-sm">
              The most common reasons people call us — and why they keep coming back.
            </p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PAIN_POINTS.map((point, i) => {
              const Icon = point.icon;
              return (
                <TiltCard key={point.title} className="perspective-1000">
                  <motion.div initial={{ opacity: 0, y: 30, rotateX: 10 }}
                    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{ delay: i * 0.12, duration: 0.6, ease }} viewport={{ once: true }}
                    whileHover={{ y: -4, borderColor: "rgba(234,179,8,0.22)" }}
                    className="bg-[var(--bg-card)] rounded-xl border border-white/[0.06] p-5 group transition-all h-full">
                    <motion.div whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }} transition={{ duration: 0.4 }}
                      className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center text-[var(--gold)] mb-3 group-hover:bg-yellow-500/10 transition-colors">
                      <Icon className="w-5 h-5" />
                    </motion.div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1.5">{point.title}</h3>
                    <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{point.desc}</p>
                  </motion.div>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── SERVICES SHOWCASE ─── */}
      <section className="py-20 relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }} viewport={{ once: true }} className="text-center mb-10">
            <span className="inline-block font-mono text-[11px] text-yellow-700 tracking-wider bg-white/[0.04] px-2.5 py-1 rounded mb-3">
              What We Do
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Three divisions.{" "}
              <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-400 bg-clip-text text-transparent">One trusted contractor.</span>
            </h2>
            <p className="text-[var(--text-secondary)] mt-2.5 text-sm max-w-md mx-auto">
              Roofing, building and grounds works under one roof. Select a division to explore our services.
            </p>
          </motion.div>
          <ServiceShowcase />
        </div>
      </section>

      {/* ─── LIFESTYLE GALLERY ─── */}
      <section className="py-20 relative z-10">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }} viewport={{ once: true }} className="text-center mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Built for{" "}
              <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-400 bg-clip-text text-transparent">every property.</span>
            </h2>
          </motion.div>
          <LifestyleGallery />
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="max-w-6xl mx-auto px-6 py-20 relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Simple as{" "}
            <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-400 bg-clip-text text-transparent">1, 2, 3</span>
          </h2>
        </motion.div>
        <div className="grid sm:grid-cols-3 gap-6 relative">
          <div className="hidden sm:block absolute top-[4.5rem] left-[16.66%] right-[16.66%] h-px">
            <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }}
              transition={{ duration: 1.2, delay: 0.3, ease }} viewport={{ once: true }}
              className="h-full bg-gradient-to-r from-yellow-600/25 via-yellow-400/10 to-yellow-600/25 origin-left" />
          </div>
          {[
            { n: "01", icon: Phone,   title: "Get a Free Quote",  desc: "Call 01740 655444 or email us. Free survey within 24 hours, full written quote to follow — no surprises.", img: IMAGES.howto1 },
            { n: "02", icon: HardHat, title: "We Get Started",    desc: "Date, materials, timeline — all agreed upfront. Our team arrives on schedule, site kept clean throughout.", img: IMAGES.howto2 },
            { n: "03", icon: Shield,  title: "Guaranteed Finish", desc: "Full walkthrough on completion. Signed off when you're happy. All waste removed. Work guaranteed in writing.", img: IMAGES.howto3 },
          ].map((step, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15, duration: 0.6, ease }} viewport={{ once: true }}
              className="relative text-center sm:text-left group">
              <div className="relative rounded-xl overflow-hidden mb-4 border border-white/[0.06]">
                <Image src={step.img} alt={step.title} width={400} height={250}
                  className="w-full aspect-video object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <motion.div initial={{ scale: 0 }} whileInView={{ scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.15, type: "spring", stiffness: 200 }} viewport={{ once: true }}
                  className="absolute top-3 left-3 w-8 h-8 rounded-full bg-yellow-500/20 backdrop-blur-md border border-yellow-400/40 flex items-center justify-center">
                  <span className="text-[11px] font-bold text-yellow-300 font-mono">{step.n}</span>
                </motion.div>
              </div>
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <step.icon className="w-5 h-5 text-[var(--gold)]" />
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">{step.title}</h3>
              </div>
              <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── STATS BAR ─── */}
      <section className="border-y border-white/[0.06] bg-white/[0.01] py-12 relative z-10">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 sm:grid-cols-4 gap-8">
          {[
            { value: 50,  suffix: "+",  label: "Service Locations" },
            { value: 10,  suffix: "+",  label: "Accreditations Held" },
            { value: 17,  suffix: "",   label: "Services Offered" },
            { value: 100, suffix: "%",  label: "Free Quotations" },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5, ease }} viewport={{ once: true }} className="text-center">
              <p className="font-display text-3xl sm:text-4xl font-bold bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-400 bg-clip-text text-transparent">
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
              </p>
              <p className="text-xs text-[var(--text-tertiary)] mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── WHAT'S INCLUDED ─── */}
      <section className="max-w-4xl mx-auto px-6 py-20 relative z-10">
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }} viewport={{ once: true }}
          className="bg-[var(--bg-card)] rounded-2xl border border-white/[0.06] shadow-2xl shadow-black/30 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06]">
            <div className="w-2.5 h-2.5 rounded-full bg-red-400/40" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/40" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/40" />
            <span className="ml-3 text-[10px] text-[var(--text-tertiary)] font-mono">lordroofing.co.uk/services</span>
          </div>
          <div className="grid md:grid-cols-2">
            <div className="relative overflow-hidden min-h-[220px]">
              <Image src={IMAGES.included} alt="Quality roofing materials" fill className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[var(--bg-card)]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-card)] via-transparent to-transparent" />
            </div>
            <div className="p-6">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)] mb-4">Included as standard</h3>
              <div className="space-y-3">
                {[
                  { item: "Free Site Survey",       detail: "Full assessment before any quote is prepared" },
                  { item: "Written Itemised Quote",  detail: "No vague estimates — clear costs before you commit" },
                  { item: "All Waste Removed",       detail: "Site left clean and clear on completion" },
                  { item: "Written Guarantee",       detail: "All workmanship guaranteed — specified in your contract" },
                ].map((box, i) => (
                  <motion.div key={box.item} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.1, duration: 0.5, ease }} viewport={{ once: true }}
                    whileHover={{ x: 4 }}
                    className="flex items-start gap-3 p-3 rounded-lg bg-white/[0.02] border border-white/[0.04] cursor-default">
                    <motion.div initial={{ scale: 0 }} whileInView={{ scale: 1 }}
                      transition={{ delay: 0.4 + i * 0.1, type: "spring", stiffness: 300 }} viewport={{ once: true }}
                      className="mt-0.5 shrink-0">
                      <Check className="w-4 h-4 text-[var(--gold)]" />
                    </motion.div>
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{box.item}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{box.detail}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ─── ACCREDITATIONS ─── */}
      <section className="py-20 relative z-10 border-t border-white/[0.04]">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }} viewport={{ once: true }} className="text-center mb-10">
            <span className="inline-block font-mono text-[11px] text-yellow-700 tracking-wider bg-white/[0.04] px-2.5 py-1 rounded mb-3">
              Fully Accredited
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Credentials you can{" "}
              <span className="bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">verify independently.</span>
            </h2>
            <p className="text-[var(--text-secondary)] mt-2.5 text-sm max-w-sm mx-auto">
              Every accreditation is independently searchable. We hold more certifications than most contractors in the North East.
            </p>
          </motion.div>
          <AccreditationsGrid />
        </div>
      </section>

      {/* ─── PROCESS TIMELINE ─── */}
      <section className="py-20 relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }} viewport={{ once: true }}>
              <span className="inline-block font-mono text-[11px] text-yellow-700 tracking-wider bg-white/[0.04] px-2.5 py-1 rounded mb-3">
                The Journey
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-3">
                From first call to{" "}
                <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-400 bg-clip-text text-transparent">
                  completed job.
                </span>
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-md">
                Every step is handled professionally. No surprises, no hidden costs, no chasing — just clear communication from enquiry to sign-off.
              </p>
              <div className="mt-6 flex items-center gap-3 flex-wrap">
                <a href="tel:01740655444"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-yellow-400 hover:text-yellow-300 transition-colors">
                  <Phone className="w-4 h-4" />01740 655444
                </a>
                <span className="text-[var(--text-tertiary)]">·</span>
                <a href="mailto:enquiries@lordroofing.co.uk"
                  className="inline-flex items-center gap-1.5 text-sm text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors">
                  <Mail className="w-3.5 h-3.5" />enquiries@lordroofing.co.uk
                </a>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.7, ease }} viewport={{ once: true }}>
              <ProcessTimeline />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIAL ─── */}
      <section className="border-y border-white/[0.06] bg-white/[0.01] py-20 relative z-10">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              What our customers{" "}
              <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-400 bg-clip-text text-transparent">say about us.</span>
            </h2>
          </motion.div>
          <TiltCard className="perspective-1000 max-w-2xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease }} viewport={{ once: true }}
              className="bg-[var(--bg-card)] rounded-2xl border border-yellow-500/15 p-8 shadow-2xl shadow-black/30 relative overflow-hidden">
              {/* Quote decoration */}
              <div className="absolute top-4 right-6 text-[80px] font-serif leading-none text-yellow-500/10 pointer-events-none select-none">&ldquo;</div>
              <div className="flex gap-0.5 mb-5">
                {Array.from({ length: 5 }).map((_, j) => (
                  <motion.div key={j} initial={{ opacity: 0, scale: 0, rotate: -180 }}
                    whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ delay: 0.3 + j * 0.06, type: "spring", stiffness: 200 }} viewport={{ once: true }}>
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  </motion.div>
                ))}
              </div>
              <p className="text-base text-[var(--text-primary)] leading-relaxed mb-6 relative z-10">
                &ldquo;{TESTIMONIAL.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-500 to-amber-700 flex items-center justify-center">
                  <span className="text-sm font-bold text-[var(--bg-primary)]">{TESTIMONIAL.name.charAt(0)}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{TESTIMONIAL.name}</p>
                  <p className="text-[11px] text-[var(--text-tertiary)]">{TESTIMONIAL.location} · {TESTIMONIAL.project}</p>
                </div>
                <div className="ml-auto">
                  <span className="text-[10px] px-2 py-1 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                    Checkatrade Review
                  </span>
                </div>
              </div>
            </motion.div>
          </TiltCard>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="max-w-3xl mx-auto px-6 py-20 relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }} viewport={{ once: true }} className="text-center mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">Common questions</h2>
          <p className="text-[var(--text-secondary)] mt-2 text-sm">Anything else — call 01740 655444 or email enquiries@lordroofing.co.uk</p>
        </motion.div>
        <div className="space-y-2">
          {FAQS.map((faq, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.4, ease }} viewport={{ once: true }}
              className="bg-[var(--bg-card)] rounded-xl border border-white/[0.06] overflow-hidden">
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-white/[0.02] transition-colors">
                <span className="text-sm font-semibold text-[var(--text-primary)] pr-4">{faq.q}</span>
                <motion.div animate={{ rotate: openFaq === i ? 180 : 0 }}
                  transition={{ duration: 0.3, type: "spring", stiffness: 200 }}>
                  <ChevronDown className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
                </motion.div>
              </button>
              <AnimatePresence>
                {openFaq === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }}>
                    <div className="px-4 pb-4">
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{faq.a}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="relative z-10 overflow-hidden">
        <div className="absolute inset-0">
          <Image src={IMAGES.cta} alt="" fill className="object-cover opacity-12" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/80 to-[var(--bg-primary)]/55" />
        </div>
        <div className="relative border-t border-white/[0.06] py-24">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }} viewport={{ once: true }}
            className="max-w-lg mx-auto px-6 text-center">
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="mx-auto w-16 h-16 mb-6 rounded-xl overflow-hidden border border-yellow-500/20 shadow-lg shadow-yellow-500/10">
              <Image src={LOGO_URL} alt="Lord Roofing" width={64} height={64}
                className="w-full h-full object-contain bg-[#1a2a6c]" />
            </motion.div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] leading-tight">
              Built with you in mind.{" "}
              <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-400 bg-clip-text text-transparent">
                Call us today.
              </span>
            </h2>
            <p className="text-[var(--text-secondary)] mt-4 text-lg">
              The North East&apos;s premier roofing and grounds works contractor. Free survey, honest quote, guaranteed finish.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <MagneticButton href="tel:01740655444"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-amber-600 text-[var(--bg-primary)] px-8 py-4 rounded-xl text-base font-bold hover:from-yellow-400 hover:to-amber-500 transition-all shadow-xl shadow-yellow-500/15">
                <Phone className="w-5 h-5" />
                Call 01740 655444
                <motion.span animate={{ x: [0, 5, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}>
                  <ArrowRight className="w-5 h-5" />
                </motion.span>
              </MagneticButton>
              <a href="mailto:enquiries@lordroofing.co.uk"
                className="inline-flex items-center gap-1.5 text-sm text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors">
                <Mail className="w-3.5 h-3.5" />
                enquiries@lordroofing.co.uk
              </a>
            </div>
            <p className="text-xs text-[var(--text-tertiary)] mt-5">
              Free quote · Fully insured · NFRC registered · 50+ locations covered
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-white/[0.06] py-10 relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid sm:grid-cols-4 gap-8 mb-8">
            {/* Brand */}
            <div className="sm:col-span-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/[0.1]">
                  <Image src={LOGO_URL} alt="Lord Roofing" width={40} height={40}
                    className="w-full h-full object-contain bg-[#1a2a6c]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)] font-display leading-tight">Lord Roofing &amp;<br/>Grounds Works Ltd</p>
                </div>
              </div>
              <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed mb-3">
                The premier North East roofing &amp; grounds works company. Building with you in mind.
              </p>
              <p className="text-[10px] text-[var(--text-tertiary)]">
                Unit 1B, Dean And Chapter Industrial Estate,<br />Ferryhill, County Durham, DL17 8LH
              </p>
            </div>

            {/* Roofing Services */}
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)] mb-3 tracking-wider uppercase">Roofing</p>
              <div className="space-y-1.5">
                {["New Roofs", "Roof Repairs", "Solar Panels", "Flat Roofs", "Chimney Works", "Leadworks", "Dry Ridge & Verge"].map(s => (
                  <p key={s} className="text-[12px] text-[var(--text-tertiary)]">{s}</p>
                ))}
              </div>
            </div>

            {/* Building & Grounds */}
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)] mb-3 tracking-wider uppercase">Building &amp; Grounds</p>
              <div className="space-y-1.5">
                {["Garage Conversions", "Rendering", "Repointing", "REHAU Windows", "VELUX Windows", "Block Paving", "Resin Driveways", "Artificial Grass"].map(s => (
                  <p key={s} className="text-[12px] text-[var(--text-tertiary)]">{s}</p>
                ))}
              </div>
            </div>

            {/* Contact */}
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)] mb-3 tracking-wider uppercase">Contact</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                  <Phone className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                  <span>01740 655444 (Head Office)</span>
                </div>
                <div className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                  <Phone className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                  <span>0191 406 1724 (Newcastle)</span>
                </div>
                <div className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                  <Phone className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                  <span>01325 521370 (Darlington)</span>
                </div>
                <div className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                  <Phone className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                  <span>01642 927151 (Teesside)</span>
                </div>
                <div className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                  <Mail className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                  <span>enquiries@lordroofing.co.uk</span>
                </div>
                <div className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                  <Clock className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                  <span>Mon–Fri 08:00–18:00</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/[0.06] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-[11px] text-[var(--text-tertiary)]">
              &copy; {new Date().getFullYear()} Lord Roofing and Grounds Works Ltd. All rights reserved.
            </p>
            <div className="flex items-center gap-2 flex-wrap justify-center">
              {["NFRC", "Checkatrade", "FMB", "TrustMark", "CERTASS"].map(badge => (
                <span key={badge} className="text-[9px] px-1.5 py-0.5 rounded bg-yellow-500/10 border border-yellow-500/15 text-yellow-600 font-medium">
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
