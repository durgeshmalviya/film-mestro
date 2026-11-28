"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import MuxPlayer from "@mux/mux-player-react";
import type { Variants } from "framer-motion";
import {
  BsArrowUpRight,
  BsCamera,
  BsInstagram,
  BsMegaphone,
} from "react-icons/bs";
import { GiClapperboard } from "react-icons/gi";
import { HiSparkles } from "react-icons/hi";
import { ArrowUpRight, Target, BarChart3, Layers, X, Cross } from "lucide-react";
import Navbar from "@/app/components/Nav";

// ============ IMAGEKIT RESOLVER ============
const imageCache = new Map<string, string>();
const CACHE_TTL = 4 * 60 * 1000;

async function getImageKitUrl(path: string): Promise<string> {
  if (
    path.startsWith("http") ||
    path.startsWith("/DSC") ||
    (!path.includes(".") && !path.startsWith("/"))
  ) {
    return path;
  }

  const cached = imageCache.get(path);
  if (cached) return cached;

  const storageKey = `ik_${path}`;
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const { url, ts } = JSON.parse(stored);
      if (Date.now() - ts < CACHE_TTL) {
        imageCache.set(path, url);
        return url;
      }
    }
  } catch {}

  try {
    const res = await fetch(`/api/imagekit?path=${encodeURIComponent(path)}`);
    if (!res.ok) throw new Error("ImageKit failed");
    const { url } = await res.json();

    imageCache.set(path, url);
    try {
      localStorage.setItem(storageKey, JSON.stringify({ url, ts: Date.now() }));
    } catch {}

    return url;
  } catch (err) {
    console.error("ImageKit resolve error:", path, err);
    return path;
  }
}

const brands = [
  { logo: "https://i.ibb.co/dwTb4sCt/Illyas.jpg", name: "LLYSAS’S" },
  { logo: "https://i.ibb.co/67RfHSnN/Untitled-300-x-300-px-e1740134537181.jpg", name: "" },
  { logo: "https://i.ibb.co/6RymwLKy/Ecoholics-horiz-white.png", name: "" },
  { logo: "https://i.ibb.co/C3dvmzQ8/Eventra-logo-1-01-removebg-preview.png", name: "" },
  { logo: "https://i.ibb.co/nMTJKKjx/hpcllogo.jpg", name: "" },
];

// ============ MUX SIGNED TOKEN ============
async function getSignedPlaybackToken(playbackId: string): Promise<string> {
  try {
    const res = await fetch("/api/mux-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playbackId }),
    });

    if (!res.ok) throw new Error("Failed to fetch token");
    const data = await res.json();
    return data.token;
  } catch (error) {
    console.error("Token fetch error:", error);
    return "";
  }
}

const HERO_PLAYBACK_ID = "pRZzQAumc00Je9vQ5OyLh2fuU9TUQNmFsf3xlA7GjfeE";
const SOCIAL_PLAYBACK_ID = "7z9suaRTJZA40001LNJU5LfB6K602xXXNSCFdivicNs1k8";

// ============ ANIMATION ============
const fadeUp: Variants = {
  initial: { opacity: 0, y: 28 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.85,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const stagger: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.15,
    },
  },
};

// ============ DATA ============
const services = [
  {
    icon: BsCamera,
    title: "Fashion Photography",
    desc: "High-end editorial, portfolio, and campaign imagery crafted for models, designers, and luxury brands.",
  },
  {
    icon: GiClapperboard,
    title: "Production Shoots",
    desc: "Full studio and location production — lighting, direction, styling coordination, and refined delivery.",
  },
  {
    icon: BsInstagram,
    title: "Social Media Handling",
    desc: "Curated visual content systems for Instagram, Reels, and brand presence that stay consistent and elevated.",
  },
  {
    icon: BsMegaphone,
    title: "Premium Ads & Campaigns",
    desc: "Scroll-stopping ad creatives and fashion films designed for paid media, lookbooks, and brand launches.",
  },
];

const pillars = [
  {
    label: "01",
    title: "Editorial Precision",
    text: "Clean direction, intentional framing, and color science that feels timeless on screen and in print.",
  },
  {
    label: "02",
    title: "Model & Talent Focus",
    text: "Portfolio development and on-set direction that helps talent look confident, current, and bookable.",
  },
  {
    label: "03",
    title: "Brand Storytelling",
    text: "Visual systems that carry a brand’s identity across campaigns, socials, and premium advertising.",
  },
];

const adCapabilities = [
  {
    icon: Target,
    title: "Meta Ads (Facebook & Instagram)",
    desc: "Full-funnel campaign setup, creative testing, audience building, and ongoing optimization for fashion and lifestyle brands.",
  },
  {
    icon: BarChart3,
    title: "Google Ads & Performance",
    desc: "Search, Performance Max, and YouTube campaigns structured for awareness, traffic, and conversion with clean creative alignment.",
  },
  {
    icon: Layers,
    title: "Creative + Account Handling",
    desc: "Ad creatives, copy variants, landing consistency, pixel/events hygiene, and monthly reporting — handled end to end.",
  },
];

const introImagePaths = [
  "/editorial/maestrofilms-12.jpg",
  "/editorial/maestrofilms-1.JPG",
];

const stripImagePaths = [
  "/editorial/MF_08998.jpg",
  "/editorial/MF_09874.jpg",
  "/editorial/Copy of 19.jpg",
  "/editorial/DSC05310.JPG",
];

export default function AdvancedWorkPage() {
  const [tokenMap, setTokenMap] = useState<Record<string, string>>({});
  const [introImages, setIntroImages] = useState<string[]>(introImagePaths);
  const [stripImages, setStripImages] = useState<string[]>(stripImagePaths);
  const [showOfferModal, setShowOfferModal] = useState(true); // Instant show

  useEffect(() => {
    let cancelled = false;

    async function resolveImages() {
      const [resolvedIntro, resolvedStrip] = await Promise.all([
        Promise.all(introImagePaths.map((p) => getImageKitUrl(p))),
        Promise.all(stripImagePaths.map((p) => getImageKitUrl(p))),
      ]);

      if (!cancelled) {
        setIntroImages(resolvedIntro);
        setStripImages(resolvedStrip);
      }
    }

    resolveImages();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const loadTokens = async () => {
      const ids = [HERO_PLAYBACK_ID, SOCIAL_PLAYBACK_ID];
      const tokens: Record<string, string> = {};

      await Promise.all(
        ids.map(async (id) => {
          tokens[id] = await getSignedPlaybackToken(id);
        })
      );

      setTokenMap(tokens);
    };

    loadTokens();
  }, []);

  const heroToken = tokenMap[HERO_PLAYBACK_ID];
  const socialToken = tokenMap[SOCIAL_PLAYBACK_ID];

  return (
    <>
      {/* ===================== OFFER MODAL ===================== */}
      <AnimatePresence>
        {showOfferModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-lg bg-[#0c0c0c] border border-[#c9a86c]/30 rounded-sm overflow-hidden shadow-2xl"
            >
              {/* Close Button */}
              <button
                onClick={() => setShowOfferModal(false)}
                className="absolute top-3 right-3 z-20 p-1.5 rounded-full bg-black/50 text-white/80 hover:text-white hover:bg-black/70 transition-colors"
                aria-label="Close offer"
              >
                <Cross className="w-4 h-4 rotate-45 cursor-pointer" />
              </button>

              {/* Offer Image */}
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src="https://i.ibb.co/4ZMRX44b/one.png"
                  alt="High-Fashion Calendar 2027 Offer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0c] via-transparent to-transparent" />
              </div>

              {/* Content */}
              <div className="p-6 md:p-7">
                <p className="text-[11px] tracking-[0.28em] uppercase text-[#c9a86c] mb-2">
                  Maestro Films · 2027
                </p>

                <h3 className="text-2xl md:text-[1.7rem] font-light text-[#f5f1ed] leading-tight mb-3">
                  High-Fashion Calendar 2027
                </h3>

                <p className="text-[14px] text-[#c9c4bb] font-light leading-relaxed mb-6">
                  Exclusive brand collaboration packages for Fashion, Beauty & Jewellery brands.
                  Stunning photography + short films + year-round visibility.
                </p>

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* CALL BUTTON */}
                  <a
                    href="tel:+9175818 00555" // ← Change to your real number
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-[#c9a86c] text-white px-5 py-3.5 text-[12px] tracking-[0.15em] uppercase font-semibold hover:bg-[#e0c48a] transition-colors"
                  >
                    Call Now
                  </a>

                  {/* CONTACT BUTTON */}
                  <Link
                    href="/contact"
                    onClick={() => setShowOfferModal(false)}
                    className="flex-1 inline-flex items-center justify-center border border-[#c9a86c]/50 text-[#c9a86c] px-5 py-3.5 text-[12px] tracking-[0.15em] uppercase hover:bg-[#c9a86c]/10 transition-colors"
                  >
                    Contact
                  </Link>
                </div>

                {/* Know More - PDF */}
                <div className="mt-5 pt-4 border-t border-white/10 text-center">
                  <a
                    href="https://go.fliplink.me/view/CDD52E80-BB4D-45FF-9383-B309A72BC979?utm_campaign=Drip+101&utm_content=notifications&utm_medium=MyLeadFox&utm_source=Drip&utm_term=SaaS"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12px] text-[#c9a86c]/80 hover:text-[#c9a86c] transition-colors"
                  >
                    Know More (View Proposal PDF)
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================== PAGE CONTENT ===================== */}
      <motion.div
        variants={stagger}
        initial="initial"
        animate="animate"
        className="min-h-screen bg-[#f5f1ed] text-[#1a1a1a] font-body selection:bg-[#c9a86c]/25 selection:text-[#1a1a1a]"
      >
        {/* HERO */}
        <section className="relative min-h-[88vh] flex items-end overflow-hidden bg-[#0a0a0a]">
          <div className="absolute inset-0">
            {heroToken ? (
              <MuxPlayer
                playbackId={HERO_PLAYBACK_ID}
                streamType="live"
                autoPlay
                muted
                loop
                playsInline
                maxResolution="2160p"
                preferPlayback="mse"
                tokens={{ playback: heroToken }}
                style={{
                  "--controls": "none",
                  "--media-object-fit": "cover",
                  "--media-object-position": "center",
                }}
                className="absolute inset-0 w-full h-full"
              />
            ) : (
              <div className="absolute inset-0 bg-[#0a0a0a]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/25" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,rgba(201,168,108,0.12),transparent_55%)]" />
          </div>

          <div className="relative z-10 max-w-[1400px] mx-auto w-full px-5 md:px-10 pb-16 md:pb-24 pt-32">
            <motion.div variants={fadeUp}>
              <div className="flex items-center gap-3 mb-5">
                <span className="h-px w-8 bg-[#c9a86c]/70" />
                <p className="text-[11px] tracking-[0.32em] uppercase text-[#c9a86c] font-light">
                  Maestro Films · Advanced Work
                </p>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-light text-[#f5f1ed] leading-[0.95] mb-6 max-w-4xl">
                Fashion photography
                <span className="block italic text-[#c9a86c] mt-2">
                  beyond the frame
                </span>
              </h1>

              <div className="mb-8 space-y-1.5">
                <p className="text-[11px] md:text-[12px] tracking-[0.28em] uppercase text-[#c9a86c]/90 font-medium">
                  Exclusively for the Fashion Industry
                </p>
                <p className="text-[13px] md:text-sm tracking-[0.18em] uppercase text-[#e8e2d9]/85 font-light">
                  Fashion • Beauty • Jewellery
                </p>
                <p className="text-[12px] tracking-[0.35em] uppercase text-[#c9a86c] font-medium">
                  Nothing Else.
                </p>
              </div>

              <p className="max-w-xl text-[#e8e2d9]/90 text-base md:text-lg leading-relaxed font-light mb-10">
                High-end editorial shoots, social media systems, premium ad
                creatives, and full production — designed for models, agencies, and
                luxury brands.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-3 bg-[#c9a86c] text-black px-8 py-4 text-[12px] tracking-[0.2em] uppercase font-medium transition-all duration-500 hover:bg-[#e0c48a] hover:shadow-[0_0_40px_rgba(201,168,108,0.35)]"
                >
                  Book a Session
                  <BsArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/work-studio"
                  className="inline-flex items-center justify-center border border-white/25 text-[#c9a86c] px-8 py-4 text-[12px] tracking-[0.2em] uppercase backdrop-blur-sm hover:bg-white/10 hover:border-[#c9a86c]/50 transition-all duration-400"
                >
                  View Studio Work
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* INTRO */}
        <section className="py-20 md:py-28 px-5 md:px-10 bg-[#f5f1ed]">
          <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
            <motion.div variants={fadeUp} className="lg:col-span-5">
              <p className="text-[11px] tracking-[0.32em] uppercase text-[#c9a86c] mb-4 font-light">
                The Studio Approach
              </p>
              <h2 className="text-3xl md:text-4xl lg:text-[2.6rem] font-light text-[#1a1a1a] leading-[1.15] mb-6">
                Built for fashion.
                <br />
                <span className="italic text-[#a68b6a]">Directed for impact.</span>
              </h2>

              <div className="mb-6 space-y-1">
                <p className="text-[11px] tracking-[0.25em] uppercase text-[#c9a86c] font-medium">
                  Exclusively for the Fashion Industry
                </p>
                <p className="text-[12px] tracking-[0.18em] uppercase text-[#5a5a5a] font-light">
                  Fashion • Beauty • Jewellery — Nothing Else.
                </p>
              </div>

              <p className="text-[#3a3a3a] text-[15px] md:text-base leading-relaxed font-light max-w-md mb-6">
                From first concept to final delivery, every shoot is treated like an
                editorial commission — precise lighting, considered posing, and
                imagery that holds attention across campaigns and social platforms.
              </p>
              <p className="text-[#3a3a3a] text-[15px] md:text-base leading-relaxed font-light max-w-md">
                We work with models, stylists, and brands who want visuals that feel
                Paris-level refined and commercially ready.
              </p>
            </motion.div>

            <motion.div variants={fadeUp} className="lg:col-span-7">
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                {introImages.map((src, i) => (
                  <div
                    key={i}
                    className={`relative aspect-[3/4] overflow-hidden rounded-sm group ${
                      i === 1 ? "mt-8 md:mt-12" : ""
                    }`}
                  >
                    <img
                      src={src}
                      alt={i === 0 ? "Fashion editorial photography" : "Model portfolio shoot"}
                      className="w-full h-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                      loading="lazy"
                      onContextMenu={(e) => e.preventDefault()}
                      onDragStart={(e) => e.preventDefault()}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* SERVICES */}
        <section className="py-6 md:py-8 px-5 md:px-10 bg-[#f0ebe4]">
          <div className="max-w-[1400px] mx-auto">
            <motion.div variants={fadeUp} className="mb-14 md:mb-16 max-w-2xl">
              <p className="text-[11px] tracking-[0.32em] uppercase text-[#c9a86c] mb-4 font-light">
                Core Capabilities
              </p>
              <h2 className="text-3xl md:text-4xl lg:text-[2.5rem] font-light text-[#1a1a1a] leading-tight">
                Photography. Production.
                <span className="block italic text-[#a68b6a]">
                  Social. Premium ads.
                </span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
              {services.map((item) => (
                <motion.div
                  key={item.title}
                  variants={fadeUp}
                  className="group relative p-6 md:p-7 border border-[#e0d6c8] rounded-sm bg-[#f5f1ed] hover:border-[#c9a86c]/45 hover:shadow-[0_12px_40px_rgba(201,168,108,0.08)] transition-all duration-500"
                >
                  <item.icon className="w-5 h-5 text-[#c9a86c] mb-5 opacity-90" />
                  <h3 className="text-[15px] md:text-base font-medium text-[#1a1a1a] tracking-wide mb-3">
                    {item.title}
                  </h3>
                  <p className="text-[13px] md:text-[14px] text-[#5a5a5a] leading-relaxed font-light">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* BRANDS MARQUEE */}
        <div className="relative w-full overflow-hidden py-8 bg-[#f0ebe4]">
          <motion.div
            className="flex gap-12"
            animate={{ x: ["0%", "-100%"] }}
            transition={{
              repeat: Infinity,
              repeatType: "loop",
              duration: 20,
              ease: "linear",
            }}
          >
            {[...brands, ...brands].map((item, i) => (
              <div key={i} className="flex items-center gap-3 min-w-max">
                <img
                  src={item.logo}
                  alt={item.name || "Brand logo"}
                  className="h-12 w-auto object-contain"
                />
                {item.name && (
                  <span className="text-white text-lg font-semibold whitespace-nowrap">
                    {item.name}
                  </span>
                )}
              </div>
            ))}
          </motion.div>
        </div>

        {/* SOCIAL + MOTION */}
        <section className="py-10 md:py-5 px-5 md:px-10 bg-[#f5f1ed]">
          <div className="max-w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div variants={fadeUp} className="order-2 lg:order-1">
              <div className="relative aspect-video overflow-hidden rounded-sm group">
                {socialToken ? (
                  <MuxPlayer
                    playbackId={SOCIAL_PLAYBACK_ID}
                    streamType="live"
                    maxResolution="720p"
                    muted
                    loop
                    autoPlay
                    playsInline
                    tokens={{ playback: socialToken }}
                    className="absolute inset-0 w-full h-full transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    style={{
                      "--controls": "none",
                      "--media-object-fit": "cover",
                      "--media-object-position": "top center",
                      transform: "translateZ(0)",
                      willChange: "transform",
                      backfaceVisibility: "hidden",
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 bg-gray-900 animate-pulse" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6">
                  <p className="text-[10px] tracking-[0.28em] uppercase text-white/70 mb-1">
                    Motion Content
                  </p>
                  <p className="text-white text-lg font-light">
                    Reels · Ads · Campaign Films
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div variants={fadeUp} className="order-1 lg:order-2">
              <p className="text-[11px] tracking-[0.32em] uppercase text-[#c9a86c] mb-4 font-light">
                Social Media Handling
              </p>
              <h2 className="text-3xl md:text-4xl font-light text-[#1a1a1a] leading-[1.15] mb-6">
                Content that performs
                <span className="block italic text-[#a68b6a]">
                  and still looks editorial.
                </span>
              </h2>
              <p className="text-[#3a3a3a] text-[15px] leading-relaxed font-light mb-5 max-w-md">
                We build fashion-first social systems for organic growth and paid
                amplification — consistent in tone, sharp in execution, ready for
                Meta and Google.
              </p>
              <ul className="space-y-3 mb-10">
                {[
                  "Instagram & Reels visual systems",
                  "Model and brand content calendars",
                  "Launch and campaign ad creatives",
                  "Vertical + horizontal delivery formats",
                ].map((line) => (
                  <li
                    key={line}
                    className="flex items-center gap-3 text-[14px] text-[#3a3a3a] font-light"
                  >
                    <HiSparkles className="w-3.5 h-3.5 text-[#c9a86c] shrink-0" />
                    {line}
                  </li>
                ))}
              </ul>
              <Link
                href="/#contact"
                className="inline-flex items-center gap-2 text-[12px] tracking-[0.2em] uppercase text-[#a68b6a] border-b border-[#c9a86c]/40 pb-1 hover:border-[#c9a86c] hover:text-[#1a1a1a] transition-all duration-400"
              >
                Discuss a campaign
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          </div>
        </section>

        {/* PREMIUM ADS */}
        <section className="py-20 md:py-28 px-5 md:px-10 bg-[#f0ebe4]">
          <div className="max-w-[1400px] mx-auto">
            <motion.div variants={fadeUp} className="mb-14 md:mb-16 max-w-2xl">
              <p className="text-[11px] tracking-[0.32em] uppercase text-[#c9a86c] mb-4 font-light">
                Paid Media & Ads Handling
              </p>
              <h2 className="text-3xl md:text-4xl lg:text-[2.5rem] font-light text-[#1a1a1a] leading-tight">
                Meta. Google.
                <span className="block italic text-[#a68b6a]">
                  Premium campaign management.
                </span>
              </h2>
              <p className="mt-5 text-[#3a3a3a] text-[15px] leading-relaxed font-light max-w-xl">
                From creative production to account handling — we run fashion and
                lifestyle campaigns that look elevated and perform with clarity.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 mb-14">
              {adCapabilities.map((item) => (
                <motion.div
                  key={item.title}
                  variants={fadeUp}
                  className="p-6 md:p-8 border border-[#e0d6c8] rounded-sm bg-[#f5f1ed] hover:border-[#c9a86c]/40 transition-all duration-500"
                >
                  <item.icon className="w-5 h-5 text-[#c9a86c] mb-5" strokeWidth={1.5} />
                  <h3 className="text-[15px] md:text-base font-medium text-[#1a1a1a] tracking-wide mb-3">
                    {item.title}
                  </h3>
                  <p className="text-[13px] md:text-[14px] text-[#5a5a5a] leading-relaxed font-light">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>

            <motion.div
              variants={fadeUp}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5"
            >
              {[
                { label: "Creative Testing", text: "Static · Carousel · Reels · UGC-style" },
                { label: "Audience Systems", text: "Lookalikes · Retargeting · Interest stacks" },
                { label: "Tracking Hygiene", text: "Pixels · Events · Conversion clarity" },
                { label: "Reporting", text: "Clear monthly insights & next actions" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="px-5 py-4 border border-[#e0d6c8]/80 rounded-sm bg-[#f5f1ed]/80"
                >
                  <p className="text-[11px] tracking-[0.2em] uppercase text-[#c9a86c] mb-1.5">
                    {item.label}
                  </p>
                  <p className="text-[13px] text-[#3a3a3a] font-light leading-snug">
                    {item.text}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* PILLARS */}
        <section className="py-16 md:py-24 px-5 md:px-10 bg-[#f5f1ed]">
          <div className="max-w-[1400px] mx-auto">
            <motion.div variants={fadeUp} className="text-center mb-14 md:mb-16">
              <p className="text-[11px] tracking-[0.32em] uppercase text-[#c9a86c] mb-4 font-light">
                How we work
              </p>
              <h2 className="text-3xl md:text-4xl font-light text-[#1a1a1a]">
                Three principles. One standard.
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
              {pillars.map((p) => (
                <motion.div
                  key={p.label}
                  variants={fadeUp}
                  className="text-center md:text-left"
                >
                  <p className="text-[12px] tracking-[0.25em] text-[#c9a86c] mb-4 font-light">
                    {p.label}
                  </p>
                  <h3 className="text-xl md:text-2xl font-light text-[#1a1a1a] mb-4">
                    {p.title}
                  </h3>
                  <p className="text-[14px] md:text-[15px] text-[#5a5a5a] leading-relaxed font-light max-w-sm md:max-w-none mx-auto md:mx-0">
                    {p.text}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* IMAGE STRIP */}
        <section className="py-5 md:py-6 px-5 md:px-10 bg-[#f0ebe4]">
          <div className="max-w-[1400px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {stripImages.map((src, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="relative aspect-[3/4] overflow-hidden rounded-sm group"
              >
                <img
                  src={src}
                  alt="Maestro Films fashion work"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                  loading="lazy"
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="relative py-5 md:py-7 px-5 md:px-10 overflow-hidden">
          <div className="absolute inset-0">
            {heroToken ? (
              <MuxPlayer
                playbackId={HERO_PLAYBACK_ID}
                streamType="on-demand"
                autoPlay
                muted
                loop
                playsInline
                maxResolution="720p"
                tokens={{ playback: heroToken }}
                style={{
                  "--controls": "none",
                  "--media-object-fit": "cover",
                }}
                className="absolute inset-0 w-full h-full"
              />
            ) : (
              <div className="absolute inset-0 bg-black" />
            )}
            <div className="absolute inset-0 bg-black/25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(246, 218, 35, 0.96)_70%)]" />
          </div>

          <div className="relative z-10 max-w-[1400px] mx-auto text-center">
            <motion.div variants={fadeUp}>
              <p className="text-[11px] tracking-[0.32em] uppercase text-[#c9a86c]/90 mb-5 font-light">
                Next Step
              </p>
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-light text-white mb-6 leading-tight">
                Ready to elevate
                <span className="block italic text-[#c9a86c] mt-2">
                  your visual identity?
                </span>
              </h2>

              <div className="mb-8 space-y-1.5">
                <p className="text-[11px] tracking-[0.28em] uppercase text-[#c9a86c]/90 font-medium">
                  Exclusively for the Fashion Industry
                </p>
                <p className="text-[13px] tracking-[0.18em] uppercase text-[#e8e2d9]/80 font-light">
                  Fashion • Beauty • Jewellery
                </p>
                <p className="text-[12px] tracking-[0.35em] uppercase text-[#c9a86c] font-medium">
                  Nothing Else.
                </p>
              </div>

              <p className="text-[#e8e2d9]/90 mb-12 max-w-lg mx-auto text-base font-light">
                Fashion shoots, social systems, Meta & Google ads, and full
                production — tell us the brief.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-3 bg-[#c9a86c] text-black px-10 py-4 text-[12px] tracking-[0.2em] uppercase font-medium transition-all duration-500 hover:bg-[#e0c48a] hover:shadow-[0_0_50px_rgba(201,168,108,0.35)]"
                >
                  Start a Project
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/work-studio/#reels"
                  className="inline-flex items-center justify-center border border-white/25 text-[#c9a86c] px-10 py-4 text-[12px] tracking-[0.2em] uppercase hover:bg-white/10 hover:border-[#c9a86c]/50 transition-all duration-400"
                >
                  Watch Reels
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </motion.div>
    </>
  );
}
