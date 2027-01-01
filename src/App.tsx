import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import UnfazedHome from "./components/unfazed/UnfazedHome";
import CollageFromConfig from "./components/collage/CollageFromConfig";

interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  role: string;
  description: string;
  image: string;
  link?: string;
  linkText?: string;
  isBlackAndWhite?: boolean;
  wordmark?: string;
}

const portfolioData: ProjectItem[] = [
  {
    id: "01",
    title: "COMVIEWMEDIA",
    subtitle: "Commercial Film & Visual Direction",
    role: "FOUNDED & DIRECTED BY GERDY ABELARD",
    description:
      "Motion picture directing, high-contrast cinema optics, and visual narrative systems for commercial and editorial productions.",
    image: "/images/ventures/comviewmedia-og.jpg",
    link: "https://comviewmedia.com",
    linkText: "VISIT COMVIEWMEDIA.COM →",
  },
  {
    id: "02",
    title: "OVERHAULTRAIN",
    subtitle: "Fitness Architecture & Performance Systems",
    role: "FOUNDED & ARCHITECTED BY GERDY ABELARD",
    description:
      "Physical training architecture, nutritional precision, and performance tracking systems engineered for daily execution and consistency.",
    image: "/images/ventures/overhaultrain-logo.png",
    link: "https://overhaultrain.com",
    linkText: "VISIT OVERHAULTRAIN.COM →",
  },
  {
    id: "03",
    title: "OPHIONOIR",
    subtitle: "Artisanal Agave & Luxury Vessel Design",
    role: "BRAND ARCHITECTURE & DEVELOPMENT",
    description:
      "Ultra-premium agave distillation study, luxury bottle geometry, tactile materials, and disciplined visual prestige.",
    image: "/images/ventures/ophionoir-image.jpg",
    link: "#",
    linkText: "PRIVATE DEVELOPMENT",
  },
  {
    id: "05",
    title: "ROCE DE LIBERTAD",
    subtitle: "Botanical Spirits & Cultural Origins",
    role: "BRAND ARCHITECTURE",
    description:
      "Heritage-driven botanical spirits, cultural storytelling, and origin-focused distillation identity.",
    image: "/images/ventures/roce-de-libertad.jpeg",
    wordmark: "✦  ROCE DE LIBERTAD",
    link: "https://rocedelibertad.com",
    linkText: "VISIT ROCE DE LIBERTAD.COM →",
  },
  {
    id: "06",
    title: "CINEMA OPTICS & RESEARCH",
    subtitle: "35mm Field Studies & Micro-Contrast",
    role: "RESEARCH & DIRECTION",
    description:
      "Field studies on vintage lens rendering, optical micro-contrast, 3D character, and cinema color palettes.",
    image: "/images/comviewmedia/11C1F314-7D4D-4397-B885-7322031B62A2.JPEG",
    link: "#",
    linkText: "VIEW FIELD NOTES",
  },
  {
    id: "07",
    title: "KEN THE PHOTOGRAPHER",
    subtitle: "Archival Museum & Photography Legacy",
    role: "DIGITAL ARCHIVE / WEBSITE DEVELOPMENT",
    description:
      "A digital archival museum preserving Kenneth Harris's photography, legacy, and more than five decades of cultural documentation.",
    image: "/images/ventures/ken-the-photographer-logo.webp",
    link: "https://kenthephotographer.com",
    linkText: "VISIT KENTHEPHOTOGRAPHER.COM →",
  },
];

/* Persistent header — rendered on every page, every link performs real navigation */
function Header() {
  const location = useLocation();

  const goHome = () => {
    if (location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <header className="fixed top-0 left-0 w-full z-1000 pointer-events-none box-border px-6 md:px-10 py-5 md:py-6 flex flex-row justify-between items-center gap-4 bg-black">
      <Link
        to="/"
        onClick={goHome}
        className="pointer-events-auto font-title-signature text-sm sm:text-base md:text-lg uppercase tracking-[0.25em] font-semibold text-white cursor-pointer select-none text-left hover:text-white/75 transition-colors focus:outline-none"
        aria-label="Return home"
      >
        GERDY ABELARD
      </Link>

      <nav
        className="pointer-events-auto flex items-center gap-1 sm:gap-3 font-title-signature text-[10px] sm:text-xs tracking-[0.15em] uppercase text-white/70 select-none overflow-x-auto max-w-[62vw] sm:max-w-none flex-nowrap"
        aria-label="Main navigation"
      >
        <Link
          to="/work"
          className="hover:text-white cursor-pointer transition-colors focus:outline-none"
        >
          WORK
        </Link>

        <span className="text-white/30 font-light" aria-hidden="true">
          |
        </span>

        <a
          href="https://comviewmedia.com/art-world"
          className="hover:text-white cursor-pointer transition-colors focus:outline-none"
        >
          ART WORLD
        </a>

        <span className="text-white/30 font-light" aria-hidden="true">
          |
        </span>

        <Link
          to="/ventures"
          className="hover:text-white cursor-pointer transition-colors focus:outline-none"
        >
          VENTURES
        </Link>

        <span className="text-white/30 font-light" aria-hidden="true">
          |
        </span>

        <Link
          to="/about"
          className="hover:text-white cursor-pointer transition-colors focus:outline-none"
        >
          ABOUT
        </Link>

        <span className="text-white/30 font-light" aria-hidden="true">
          |
        </span>

        <Link
          to="/contact"
          className="text-white hover:text-[#8b1e1e] cursor-pointer transition-colors uppercase ml-1 focus:outline-none"
        >
          Contact
        </Link>
      </nav>
    </header>
  );
}

/* About — its own page at /about */
function AboutPage() {
  return (
    <>
    <CollageFromConfig page="about" variant="hero" />
    <div className="relative w-full min-h-screen">
      {/* Portrait — large environmental layer emerging from the black background */}
      <div
        className="hidden md:block absolute inset-y-0 right-0 w-[48%] max-w-220 overflow-hidden pointer-events-none select-none"
        aria-hidden="true"
      >
        <img
          src="/images/gerdy-about-portrait.png"
          alt="Gerdy Abelard reclining in a brown suit and turtleneck"
          className="w-full h-full object-contain object-right grayscale contrast-95 brightness-95"
        />
        {/* Wide soft fade — left edge blends into black */}
        <div
          className="absolute inset-y-0 left-0 w-[42%] bg-linear-to-r from-black via-black/75 to-transparent"
          aria-hidden="true"
        />
        {/* Soft fade — top edge */}
        <div
          className="absolute inset-x-0 top-0 h-[10%] bg-linear-to-b from-black to-transparent"
          aria-hidden="true"
        />
        {/* Soft fade — bottom edge */}
        <div
          className="absolute inset-x-0 bottom-0 h-[10%] bg-linear-to-t from-black to-transparent"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 w-full md:w-[54%] md:max-w-155 px-6 sm:px-10 md:pl-16 lg:pl-24 md:pr-6 pt-32 pb-20 md:pt-36 md:pb-24 text-left">
        <p className="font-title-signature text-[0.85rem] tracking-[0.2em] uppercase text-[#8b1e1e] mb-2">
          About
        </p>

        <h2 className="font-title-signature text-[clamp(1.8rem,3.5vw,2.5rem)] tracking-widest uppercase text-white mb-8">
          Gerdy Abelard
        </h2>

        <div className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.95rem] leading-[1.8] text-[#b0b0b0] font-light space-y-5">
          <p>
            Gerdy Abelard is a director, photographer, and aesthetic director whose work moves between cinema, photography, design, technology, and culture.
          </p>
          <p>
            He builds visual worlds for people, brands, and ideas—developing not only the image, but the atmosphere, narrative, and underlying system that make it resonate. His practice spans commercial and editorial photography, film and motion, campaign development, creative direction, digital experiences, and independent ventures.
          </p>
          <p>
            Working across disciplines gives Gerdy a wider creative vocabulary: the precision of photography, the emotional rhythm of film, the structure of design, and the long-term thinking of product building. The result is work that is visually distinct, strategically coherent, and made to live beyond a single format.
          </p>
          <p>
            Based in Los Angeles, with an active practice in New York and internationally.
          </p>
        </div>

        {/* Portrait — mobile only, inline below the text */}
        <img
          src="/images/gerdy-about-portrait.png"
          alt="Gerdy Abelard portrait"
          className="md:hidden mt-10 w-full h-auto object-contain grayscale contrast-95 brightness-95"
        />
      </div>
    </div>
    </>
  );
}

/* Contact — its own page at /contact */
function ContactPage() {
  return (
    <>
    <CollageFromConfig page="contact" variant="hero" />
    <div className="w-full min-h-screen flex flex-col justify-center items-center px-6 pt-32 pb-20 md:pt-24 text-center">
      <div className="max-w-2xl w-full flex flex-col items-center gap-8 text-white font-['GFS_Didot',serif]">
        <div>
          <p className="text-sm uppercase tracking-widest text-white/50 mb-2 font-normal">
            (e) Direct Inquiries
          </p>

          <a
            href="mailto:contact@gerdyabelard.com"
            className="text-2xl sm:text-3xl md:text-4xl text-white hover:text-[#8b1e1e] transition-colors lowercase tracking-normal"
          >
            contact@gerdyabelard.com
          </a>
        </div>

        <div className="w-12 h-px bg-white/20 my-2" aria-hidden="true" />

        <div>
          <p className="text-xs sm:text-sm uppercase tracking-[0.15em] text-white/60 mb-2">
            COMMERCIAL & DIRECTING
          </p>

          <p className="text-base sm:text-lg text-white/90">
            COMVIEWMEDIA STUDIO
          </p>

          <a
            href="mailto:studio@comviewmedia.com"
            className="text-sm sm:text-base text-white/70 hover:text-white transition-colors lowercase italic"
          >
            studio@comviewmedia.com
          </a>
        </div>

        <div>
          <p className="text-xs sm:text-sm uppercase tracking-[0.15em] text-white/60 mb-2">
            VENTURE ARCHITECTURE & PARTNERSHIPS:
          </p>

          <a
            href="mailto:contact@gerdyabelard.com"
            className="text-sm sm:text-base text-white/70 hover:text-white transition-colors lowercase italic"
          >
            contact@gerdyabelard.com
          </a>
        </div>
      </div>
    </div>
    </>
  );
}

function WorkPage() {
  return (
    <>
    <CollageFromConfig page="work" variant="hero" />
    <main className="min-h-screen bg-black px-5 pb-24 pt-32 sm:px-8 md:px-12 lg:px-20">
      <div className="mx-auto max-w-[1500px]">
        <h1 className="mb-12 font-title-signature text-[clamp(2rem,5vw,4.5rem)] uppercase tracking-[0.12em] text-white sm:mb-16">
          SELECTED WORK
        </h1>
        <div className="border-t border-white/20 font-title-signature uppercase tracking-[0.15em] text-white">
          <a href="https://comviewmedia.com/motion" className="group grid gap-6 border-b border-white/20 py-8 focus-visible:outline focus-visible:outline-1 focus-visible:outline-white md:grid-cols-[minmax(12rem,0.45fr)_minmax(0,1fr)] md:gap-10 md:py-12">
            <span className="flex items-start justify-between text-xl group-hover:text-white/65 sm:text-2xl">
              MOTION <span aria-hidden="true">→</span>
            </span>
            <img
              src="/images/work-motion.jpg"
              alt="Masked performer in a cinematic outdoor scene"
              loading="lazy"
              className="aspect-video w-full object-cover"
            />
          </a>
          <a href="https://comviewmedia.com/stills" className="group grid gap-6 border-b border-white/20 py-8 focus-visible:outline focus-visible:outline-1 focus-visible:outline-white md:grid-cols-[minmax(12rem,0.45fr)_minmax(0,1fr)] md:gap-10 md:py-12">
            <span className="flex items-start justify-between text-xl group-hover:text-white/65 sm:text-2xl">
              STILLS <span aria-hidden="true">→</span>
            </span>
            <img
              src="/images/work-stills.jpeg"
              alt="Editorial portrait of a man seated in a burgundy classic car"
              loading="lazy"
              className="w-full max-w-[30rem] justify-self-end object-contain"
            />
          </a>
        </div>
      </div>
    </main>
    </>
  );
}

function FilmPage() {
  const filmEntries = [
    {
      title: "COMVIEWMEDIA",
      subtitle: "Commercial film / visual direction",
      image: "/images/comviewmedia/8FEF212A-77FA-4B76-9B1F-BD3BE330A743.JPEG",
    },
    {
      title: "CINEMA OPTICS & RESEARCH",
      subtitle: "35mm field studies / micro-contrast",
      image: "/images/comviewmedia/3F93AE2E-9D14-434B-996D-AA69150AB018.JPEG",
    },
  ];

  return (
    <main className="min-h-screen bg-black px-5 pb-24 pt-32 sm:px-8 md:px-12 lg:px-20">
      <div className="mx-auto max-w-[1500px]">
        <header className="mb-12 max-w-2xl sm:mb-16">
          <p className="mb-3 font-title-signature text-[10px] uppercase tracking-[0.28em] text-white/45">
            Direction / moving image
          </p>
          <h1 className="font-title-signature text-[clamp(2rem,5vw,4.5rem)] uppercase tracking-[0.12em] text-white">
            Film
          </h1>
        </header>
        <div className="grid gap-2 md:grid-cols-2">
          {filmEntries.map((entry) => (
            <figure key={entry.title} className="group relative aspect-[16/10] overflow-hidden bg-[#111113]">
              <img
                src={entry.image}
                alt={entry.title}
                className="h-full w-full object-cover grayscale contrast-110 brightness-85 transition duration-700 group-hover:scale-[1.025] group-hover:brightness-100"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-5 pt-20">
                <h2 className="font-title-signature text-lg uppercase tracking-[0.12em] text-white sm:text-xl">
                  {entry.title}
                </h2>
                <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-white/55">
                  {entry.subtitle}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </main>
  );
}

function VenturesPage() {
  return (
    <>
    <CollageFromConfig page="ventures" variant="hero" />
    <main className="min-h-screen bg-black px-5 pb-24 pt-32 sm:px-8 md:px-12 lg:px-20">
      <div className="mx-auto max-w-[1400px]">
        <header className="mb-14 border-b border-white/12 pb-7 sm:mb-20">
          <p className="mb-3 font-title-signature text-[10px] uppercase tracking-[0.28em] text-white/40">
            Builds / systems / worlds
          </p>
          <h1 className="font-title-signature text-[clamp(2rem,5vw,4.5rem)] uppercase tracking-[0.12em] text-white">
            Ventures
          </h1>
        </header>

        <section
          aria-label="Gerdy Abelard ventures"
          className="grid grid-cols-1 gap-x-12 gap-y-16 md:grid-cols-2 lg:gap-x-16 lg:gap-y-20"
        >
          {portfolioData.map((item) => {
            const visual =
              item.wordmark && item.id !== "07" ? (
                <div className="max-w-[90%] text-center font-title-signature text-[clamp(1.45rem,3vw,2.5rem)] uppercase tracking-[0.16em] text-white">
                  {item.wordmark}
                </div>
              ) : (
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className={
                    item.id === "07"
                      ? "max-h-[120px] w-auto max-w-[88%] object-contain"
                      : item.id === "06"
                        ? "max-h-[175px] w-auto max-w-[78%] object-contain grayscale"
                        : "max-h-[150px] w-auto max-w-[76%] object-contain"
                  }
                />
              );

            const card = (
              <>
                <div className="flex min-h-[245px] items-center justify-center bg-[#050505] px-8 py-10 sm:min-h-[270px]">
                  {visual}
                </div>

                <div className="border-t border-white/12 pt-5">
                  <p className="mb-2 text-[9px] uppercase tracking-[0.22em] text-white/35">
                    {item.role}
                  </p>
                  <h2 className="font-title-signature text-[clamp(1.35rem,2.2vw,2rem)] uppercase tracking-[0.1em] text-white">
                    {item.title}
                  </h2>
                  <p className="mt-2 max-w-xl text-[10px] uppercase leading-relaxed tracking-[0.12em] text-white/45">
                    {item.subtitle}
                  </p>
                </div>
              </>
            );

            return item.link && item.link !== "#" ? (
              <a
                key={item.id}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group block focus-visible:outline focus-visible:outline-1 focus-visible:outline-white"
                aria-label={`Visit ${item.title}`}
              >
                {card}
              </a>
            ) : (
              <article key={item.id}>{card}</article>
            );
          })}
        </section>
      </div>
    </main>
    </>
  );
}

const archiveData = [
  ["367A1A36-DBEA-4479-A208-4733243D3885.JPEG", "01", "Portrait / Study"],
  ["3F93AE2E-9D14-434B-996D-AA69150AB018.JPEG", "02", "Portrait / Study"],
  ["4B9CC685-E658-4686-9C80-F1C8A1F8F34B.JPEG", "03", "Portrait / Study"],
  ["5B2D6299-114F-4212-ABDA-0FD0D1AFF831.JPEG", "04", "Portrait / Study"],
  ["792E844E-6A6A-470F-8348-DB6A06BA552D.JPEG", "05", "Portrait / Study"],
  ["9175A487-405C-443F-8C0B-3B9CBF023507.JPEG", "06", "Portrait / Study"],
  ["A4132CDF-1A6E-4FFF-B92A-273F0F5C56D0.JPEG", "07", "Portrait / Study"],
  ["E71D62CE-25D4-4437-9915-85F2DE7F1DAC.JPEG", "08", "Portrait / Study"],
] as const;

function ArchiveTile({
  image,
  index,
  label,
  className,
}: {
  image: string;
  index: string;
  label: string;
  className: string;
}) {
  return (
    <figure className={`group relative overflow-hidden bg-[#111113] ${className}`}>
      <img
        src={`/images/comviewmedia/${image}`}
        alt={`Comviewmedia archive image ${index}`}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover grayscale contrast-110 brightness-90 transition-transform duration-700 ease-out group-hover:scale-[1.035] group-hover:brightness-100"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-70" />
      <figcaption className="absolute bottom-0 left-0 right-0 flex items-center justify-between p-4 text-[10px] uppercase tracking-[0.2em] text-white/70 sm:p-5">
        <span>{label}</span>
        <span className="text-white/40">{index}</span>
      </figcaption>
    </figure>
  );
}

function ArchivePage() {
  return (
    <main className="w-full min-h-screen bg-[#000000] px-5 pb-24 pt-32 sm:px-8 md:px-12 lg:px-20">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-12 flex items-end justify-between gap-6 border-b border-white/15 pb-5 sm:mb-16">
          <div>
            <p className="mb-3 font-title-signature text-[10px] uppercase tracking-[0.28em] text-white/45">
              Visual archive
            </p>
            <h1 className="font-title-signature text-[clamp(2rem,5vw,4.5rem)] uppercase tracking-[0.12em] text-white">
              Art World
            </h1>
          </div>
          <p className="hidden max-w-[180px] text-right text-[10px] uppercase leading-[1.7] tracking-[0.18em] text-white/45 sm:block">
            Fifteen frames
            <br />
            One visual language
          </p>
        </div>

        <section aria-label="Comviewmedia visual archive" className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-12">
          {archiveData.map(([image, index, label], itemIndex) => (
            <ArchiveTile
              key={image}
              image={image}
              index={index}
              label={label}
              className={
                itemIndex === 0 || itemIndex === 7
                  ? "aspect-[4/5] sm:col-span-2 lg:col-span-5 lg:row-span-2"
                  : itemIndex === 1 || itemIndex === 8 || itemIndex === 13
                    ? "aspect-[4/5] lg:col-span-3"
                    : itemIndex === 4 || itemIndex === 10 || itemIndex === 14
                      ? "aspect-[5/4] lg:col-span-4"
                      : "aspect-[4/5] lg:col-span-3"
              }
            />
          ))}
        </section>
      </div>
    </main>
  );
}

export default function App() {
  const location = useLocation();
  const [entered, setEntered] = useState(false);

  // Reset scroll position on every real page navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  // Lock page scroll until the intro gate is triggered, then refresh ScrollTrigger.
  useEffect(() => {
    if (!entered) {
      const prevBodyOverflow = document.body.style.overflow;
      const prevHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevBodyOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
      };
    }

    const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 450);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [entered]);

  const enterSite = () => {
    setEntered(true);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // Allow Enter or Space anywhere to dismiss the intro gate.
  useEffect(() => {
    if (entered) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setEntered(true);
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [entered]);

  return (
    <div className="min-h-screen bg-[#000000] text-[#f0f0f0] font-['Plus_Jakarta_Sans',sans-serif] selection:bg-[#8b1e1e] selection:text-white relative overflow-x-clip">
      {/* 35mm Subtle Film Grain */}
      <div
        className="fixed inset-0 pointer-events-none z-50 opacity-[0.035]"
        aria-hidden="true"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Pure Black Editorial Intro Screen — runs first on every fresh visit */}
      <button
        type="button"
        onClick={enterSite}
        aria-label="Enter Gerdy Abelard portfolio"
        aria-hidden={entered}
        tabIndex={entered ? -1 : 0}
        className={`fixed inset-0 z-[1100] w-full h-full bg-[#000000] flex justify-center items-center focus:outline-none transition-all duration-1000 ease-out motion-reduce:transition-none motion-reduce:duration-0 ${
          entered
            ? "opacity-0 scale-110 pointer-events-none"
            : "opacity-100 scale-100 cursor-pointer"
        }`}
      >
        <span className="flex flex-col items-center justify-center gap-8 px-4 hover:opacity-80 transition-opacity duration-700 motion-reduce:transition-none">
          <span className="wordmark-wrapper">
            <span className="word-gerdy">GERDY</span>
            <span className="word-abelard">ABELARD</span>
          </span>
          <span className="font-title-signature text-[11px] sm:text-xs tracking-[0.35em] uppercase text-white/65">
            ENTER
          </span>
        </span>
      </button>

      {/* Main Exhibition Experience — header persists across every route */}
      <div
        className={`transition-opacity duration-1000 motion-reduce:transition-none motion-reduce:duration-0 ${
          entered ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {location.pathname !== "/" && <Header />}

        <Routes>
          <Route path="/" element={<UnfazedHome />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/film" element={<FilmPage />} />
          <Route path="/ventures" element={<VenturesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/archive" element={<ArchivePage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </div>
    </div>
  );
}
