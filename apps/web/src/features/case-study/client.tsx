"use client";

import { MotionConfig, motion } from "motion/react";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { renderSVG } from "uqr";
import { asset, cn } from "@/lib/cn";

/** Fade-and-rise on scroll. Transforms are dropped for reduced-motion users. */
export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** Render as a list item so it can sit directly inside <ol>/<ul>. */
  as?: "div" | "li";
}) {
  const Tag = as === "li" ? motion.li : motion.div;
  return (
    <MotionConfig reducedMotion="user">
      <Tag
        className={className}
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {children}
      </Tag>
    </MotionConfig>
  );
}

/** The live prototype inside a phone shell — the deck *is* the product. */
export function PhoneFrame({ src = "/checkout/", scale = 0.78, className, title }: { src?: string; scale?: number; className?: string; title: string }) {
  const [loaded, setLoaded] = useState(false);
  const w = 390;
  const h = 844;
  return (
    <div className={cn("relative", className)} style={{ width: w * scale + 20, height: h * scale + 20 }}>
      <div
        className="absolute inset-0 rounded-[48px] bg-black p-[10px] shadow-[0_40px_120px_-30px_rgb(212_255_58/0.35),0_30px_60px_-30px_rgb(0_0_0/0.8)] ring-1 ring-white/10"
      >
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[38px] bg-paper">
          {/* Fake status bar so the island never covers the app's header */}
          <div aria-hidden className="flex shrink-0 items-center justify-between px-7 text-[12px] font-bold text-ink" style={{ height: 44 * scale }}>
            <span className="tabular">9:41</span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-4 rounded-[3px] border border-ink/70" />
            </span>
          </div>
          <div className="relative flex-1 overflow-hidden">
            {!loaded && <div className="skeleton absolute inset-0" />}
            <iframe
              src={asset(src)}
              title={title}
              onLoad={() => setLoaded(true)}
              loading="lazy"
              className="origin-top-left border-0 rtl:origin-top-right"
              style={{ width: w, height: h - 44, transform: `scale(${scale})` }}
            />
          </div>
        </div>
      </div>
      <div aria-hidden className="absolute left-1/2 top-[18px] h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
    </div>
  );
}

const noopSubscribe = () => () => {};

/** QR for the live prototype, built from wherever the site is deployed. */
export function PrototypeQR({ path = "/checkout/" }: { path?: string }) {
  const origin = useSyncExternalStore(noopSubscribe, () => window.location.origin, () => "");
  const url = origin ? `${origin}${asset(path)}` : "";
  const svg = useMemo(
    () => (url ? renderSVG(url, { ecc: "M", border: 2, blackColor: "#11130F", whiteColor: "#F6F6EF" }) : ""),
    [url],
  );
  return (
    <figure className="flex flex-col items-center gap-3">
      <div
        role="img"
        aria-label={url ? `QR code linking to ${url}` : "QR code loading"}
        className="size-48 overflow-hidden rounded-3xl bg-paper p-2 [&_svg]:size-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <figcaption className="max-w-[16rem] break-all text-center text-sm text-paper/70">{url || " "}</figcaption>
    </figure>
  );
}

/** Floating nav that gains a backdrop once you scroll past the hero. */
export function SiteNav({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className="pt-safe fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      <nav
        aria-label="Case study"
        className={cn(
          "mx-auto flex h-14 max-w-6xl items-center gap-2 rounded-full ps-2 pe-2 text-paper transition-[background-color,box-shadow,backdrop-filter] duration-300",
          scrolled ? "bg-ink/85 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl" : "bg-transparent",
        )}
      >
        {children}
      </nav>
    </header>
  );
}
