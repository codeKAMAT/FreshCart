import { tokens } from "@freshcart/core";
import { ArrowDownRight, ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/logo";
import { AUDIT, ASSUMPTIONS, EDGE_CASES, METRICS, NOT_DONE, type Severity } from "@/features/case-study/content";
import { PhoneFrame, PrototypeQR, Reveal, SiteNav } from "@/features/case-study/client";
import { FlowComparison, Wireframes } from "@/features/case-study/visuals";
import { asset, cn } from "@/lib/cn";

const SEVERITY: Record<Severity, string> = {
  critical: "bg-[#FF6B4A] text-ink",
  high: "bg-lime text-ink",
  medium: "bg-white/15 text-paper",
};

function SectionLabel({ n, children, dark = true }: { n: string; children: ReactNode; dark?: boolean }) {
  return (
    <p className={cn("mb-6 flex items-center gap-3 text-sm font-semibold lowercase tracking-wide", dark ? "text-paper/60" : "text-ink/70")}>
      <span className={cn("tabular rounded-full px-2.5 py-1 text-xs font-bold", dark ? "bg-lime text-ink" : "bg-ink text-lime")}>{n}</span>
      {children}
    </p>
  );
}

function H2({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("font-display text-[clamp(40px,7vw,96px)] lowercase", className)}>{children}</h2>;
}

export default function CaseStudy() {
  return (
    <div className="bg-ink text-paper selection:bg-lime selection:text-ink">
      <a href="#audit" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-lime focus:px-4 focus:py-3 focus:font-bold focus:text-ink">
        Skip to the audit
      </a>

      <SiteNav>
        <Link href="/" className="flex items-center gap-2 rounded-full pe-2" aria-label="FreshCart case study home">
          <LogoMark className="size-9" />
          <span className="font-wide hidden text-[17px] font-extrabold lowercase sm:inline">freshcart</span>
        </Link>
        <div className="ms-auto hidden items-center gap-1 text-[15px] font-semibold md:flex">
          {[
            ["#audit", "audit"],
            ["#flow", "flow"],
            ["#system", "design"],
            ["#edge-cases", "edge cases"],
            ["#measure", "metrics"],
          ].map(([href, label]) => (
            <a key={href} href={href} className="rounded-full px-3 py-2 lowercase text-paper/75 transition-colors hover:bg-white/10 hover:text-paper">
              {label}
            </a>
          ))}
        </div>
        <Link
          href="/checkout/"
          className="ms-auto inline-flex min-h-11 items-center gap-1.5 rounded-full bg-lime px-5 text-[15px] font-bold lowercase text-ink transition-transform hover:scale-[1.03] md:ms-2"
        >
          open prototype <ArrowUpRight aria-hidden className="size-4" />
        </Link>
      </SiteNav>

      <main>
        {/* ---------------- HERO ---------------- */}
        <section className="relative overflow-hidden px-4 pb-20 pt-32 sm:px-6 lg:pt-40">
          <div aria-hidden className="pointer-events-none absolute -start-40 top-20 size-[520px] rounded-full bg-lime/10 blur-[120px]" />
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_auto]">
            <div>
              <Reveal>
                <p className="mb-6 text-sm font-semibold lowercase tracking-wide text-paper/60">
                  case study · aurelloai · sachin kamat · nov 2026
                </p>
                <h1 className="font-display text-[clamp(64px,12vw,168px)] lowercase">
                  <span className="text-lime">68%</span> left
                  <br />
                  before paying.
                </h1>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-8 max-w-xl text-lg leading-relaxed text-paper/75 sm:text-xl">
                  FreshCart&apos;s mobile checkout loses two in three shoppers. I audited it, redesigned it for{" "}
                  <strong className="text-paper">Sara</strong> — a working parent doing the weekly shop one-handed, between
                  interruptions — and built it. Guests now finish in <strong className="text-paper">3 steps</strong>; returning
                  shoppers in <strong className="text-paper">2 taps</strong>.
                </p>
                <div className="mt-10 flex flex-wrap gap-3">
                  <Link href="/checkout/" className="inline-flex min-h-14 items-center gap-2 rounded-full bg-lime px-7 text-lg font-bold lowercase text-ink transition-transform hover:scale-[1.03]">
                    try the prototype <ArrowUpRight aria-hidden className="size-5" />
                  </Link>
                  <a href="#audit" className="inline-flex min-h-14 items-center gap-2 rounded-full border border-white/25 px-7 text-lg font-bold lowercase transition-colors hover:bg-white/10">
                    read the audit <ArrowDownRight aria-hidden className="size-5" />
                  </a>
                </div>
              </Reveal>
              <Reveal delay={0.2}>
                <dl className="mt-14 grid max-w-xl grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4">
                  {[
                    ["6 → 3", "checkout steps"],
                    ["2 taps", "for returning"],
                    ["AED 0", "surprise fees"],
                    ["AA", "WCAG 2.1"],
                  ].map(([v, k]) => (
                    <div key={k}>
                      <dt className="sr-only">{k}</dt>
                      <dd className="font-wide tabular text-3xl font-extrabold text-paper">{v}</dd>
                      <dd className="text-sm lowercase text-paper/55">{k}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </div>
            <Reveal delay={0.15} className="hidden justify-self-center lg:block">
              <PhoneFrame title="Live FreshCart checkout prototype" />
              <p className="mt-4 text-center text-sm lowercase text-paper/50">live prototype — tap around</p>
            </Reveal>
          </div>
        </section>

        {/* ---------------- MARQUEE ---------------- */}
        <div className="overflow-hidden bg-lime py-5 text-ink" aria-hidden>
          <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-[clamp(28px,4vw,52px)] lowercase">
            {Array.from({ length: 2 }).map((_, k) => (
              <div key={k} className="flex gap-10">
                {["fees from the basket", "✦", "guest by default", "✦", "2 taps for sara", "✦", "held delivery slots", "✦", "arabic + rtl", "✦", "dark mode", "✦", "works offline", "✦", "wcag 2.1 aa", "✦"].map(
                  (w, i) => (
                    <span key={i}>{w}</span>
                  ),
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ---------------- 01 SARA ---------------- */}
        <section className="bg-paper px-4 py-24 text-ink sm:px-6 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionLabel n="01" dark={false}>who we&apos;re designing for</SectionLabel>
            <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
              <Reveal>
                <H2>meet sara, 34.</H2>
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/70">
                  A working parent ordering the weekly shop on her phone — often one-handed, often interrupted. She&apos;s ordered
                  before and wants it done in under two minutes. Most FreshCart customers are like her: repeat shoppers. So a
                  68% drop-off isn&apos;t a discovery problem. It&apos;s friction.
                </p>
                <div className="mt-8 flex flex-wrap gap-2">
                  {["one thumb", "interrupted", "repeat shopper", "< 2 minutes", "uae · ar/en"].map((c) => (
                    <span key={c} className="rounded-full border border-ink/15 px-4 py-2 text-[15px] font-semibold lowercase">
                      {c}
                    </span>
                  ))}
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mb-4 text-sm font-semibold lowercase text-ink/70">four principles that fell out of her day</p>
                <ol className="grid gap-3 sm:grid-cols-2">
                  {[
                    ["thumb-first", "One primary action per screen, 56px, at the bottom. 44px minimum for everything else."],
                    ["nothing new at the end", "Every cost and the delivery time are known before she taps Checkout."],
                    ["survive interruptions", "Progress and the chosen slot are kept; back always works."],
                    ["remember me", "Address, usual slot and card are reused. Checkout → Pay."],
                  ].map(([t, d], i) => (
                    <li key={t} className="rounded-3xl bg-white p-6 ring-1 ring-ink/5">
                      <span className="tabular text-sm font-bold text-ink/60">0{i + 1}</span>
                      <p className="mt-2 font-wide text-xl font-extrabold lowercase">{t}</p>
                      <p className="mt-2 text-[15px] leading-relaxed text-ink/65">{d}</p>
                    </li>
                  ))}
                </ol>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------------- 02 AUDIT ---------------- */}
        <section id="audit" className="scroll-mt-20 px-4 py-24 sm:px-6 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionLabel n="02">ux audit — ranked by impact on sara finishing her order</SectionLabel>
            <Reveal>
              <H2>
                eleven reasons
                <br />
                <span className="text-lime">people leave.</span>
              </H2>
              <p className="mt-6 max-w-2xl text-lg text-paper/70">
                Ranked by <em>how many shoppers hit it × how close to paying it hurts</em>. The top three — fees, the sign-up
                wall and slots — map straight onto the support tickets.
              </p>
            </Reveal>

            <ol className="mt-14 space-y-3">
              {AUDIT.map((item) => (
                <Reveal as="li" key={item.rank}>
                    <details className="group rounded-3xl border border-white/10 bg-white/[0.03] transition-colors open:bg-white/[0.06] hover:border-white/25">
                      <summary className="flex cursor-pointer list-none items-start gap-4 p-5 sm:items-center sm:p-6 [&::-webkit-details-marker]:hidden">
                        <span className="tabular font-display text-4xl text-paper/45 sm:text-5xl">{String(item.rank).padStart(2, "0")}</span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide", SEVERITY[item.severity])}>
                              {item.severity}
                            </span>
                            <span className="text-sm lowercase text-paper/50">{item.where}</span>
                          </span>
                          <span className="mt-1.5 block text-lg font-bold leading-snug sm:text-xl">{item.title}</span>
                        </span>
                        <span aria-hidden className="mt-2 inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-xl transition-transform group-open:rotate-45 sm:mt-0">
                          +
                        </span>
                      </summary>
                      <div className="grid gap-6 px-5 pb-6 sm:px-6 md:grid-cols-3 md:ps-[92px]">
                        <div>
                          <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-paper/60">why it hurts</p>
                          <p className="text-[15px] leading-relaxed text-paper/80">{item.impact}</p>
                        </div>
                        <div>
                          <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-paper/60">principle broken</p>
                          <ul className="space-y-1.5">
                            {item.principles.map((p) => (
                              <li key={p} className="text-[15px] text-paper/80">
                                {p}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-lime">what i changed</p>
                          <p className="text-[15px] leading-relaxed text-paper/90">{item.fix}</p>
                          {item.demo && (
                            <Link href={`/checkout/${item.demo}`} className="mt-3 inline-flex min-h-11 items-center gap-1 font-bold lowercase text-lime underline-offset-4 hover:underline">
                              see it live <ArrowUpRight aria-hidden className="size-4" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </details>
                </Reveal>
              ))}
            </ol>

            <div className="mt-20">
              <p className="mb-6 text-sm font-semibold lowercase text-paper/60">assumptions i&apos;m making — and how i&apos;d test them</p>
              <div className="grid gap-4 md:grid-cols-3">
                {ASSUMPTIONS.map((a, i) => (
                  <Reveal key={a.title} delay={i * 0.08}>
                    <article className="h-full rounded-3xl bg-forest-2 p-6 ring-1 ring-white/5">
                      <p className="tabular text-sm font-bold text-lime">A{i + 1}</p>
                      <h3 className="mt-2 text-lg font-bold leading-snug">{a.title}</h3>
                      <p className="mt-2 text-[15px] text-paper/60">{a.why}</p>
                      <p className="mt-4 text-xs font-bold uppercase tracking-[0.14em] text-paper/60">how to test</p>
                      <p className="mt-1 text-[15px] leading-relaxed text-paper/85">{a.test}</p>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- 03 FLOW ---------------- */}
        <section id="flow" className="scroll-mt-20 bg-forest px-4 py-24 sm:px-6 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionLabel n="03">the new flow</SectionLabel>
            <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
              <Reveal>
                <H2>
                  three steps.
                  <br />
                  <span className="text-lime">or two taps.</span>
                </H2>
                <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-paper/75">
                  <p>
                    <strong className="text-paper">Why three, not one long page?</strong> On a phone a single page becomes a
                    wall of fields that&apos;s hard to resume after an interruption. Three steps match how people think about
                    a delivery — <em>where, when, how to pay</em> — each fits in about one thumb-scroll, and progress is visible.
                  </p>
                  <p>
                    <strong className="text-paper">Why not five?</strong> Every step is another load and another decision. Sign-up
                    is gone (moved after payment, optional), and the slot no longer needs its own error loop.
                  </p>
                  <p>
                    <strong className="text-paper">Why two taps for Sara?</strong> We already know her address, her usual slot
                    and her card, so they collapse into one review screen — every item still visible and one tap from
                    &ldquo;Change&rdquo;.
                  </p>
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <FlowComparison />
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------------- 04 WIREFRAMES ---------------- */}
        <section className="bg-paper px-4 py-24 text-ink sm:px-6 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionLabel n="04" dark={false}>low-fi wireframes</SectionLabel>
            <Reveal>
              <H2>sketch first.</H2>
              <p className="mb-12 mt-6 max-w-2xl text-lg text-ink/70">
                Structure before style: where the thumb goes, what&apos;s always visible (the total), and one primary action per
                screen. Scroll sideways →
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <Wireframes />
            </Reveal>
          </div>
        </section>

        {/* ---------------- 05 SYSTEM ---------------- */}
        <section id="system" className="scroll-mt-20 px-4 py-24 sm:px-6 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionLabel n="05">visual system</SectionLabel>
            <div className="grid gap-12 lg:grid-cols-2">
              <Reveal>
                <H2>
                  calm checkout,
                  <br />
                  <span className="text-lime">loud brand.</span>
                </H2>
                <p className="mt-6 text-lg leading-relaxed text-paper/75">
                  Borrowed in spirit from the founder&apos;s favourite site: a deep forest-ink base, one electric lime, and Mona
                  Sans (the same open-source family) stretched wide for display. Inside the checkout it goes quiet — the energy
                  lives in the CTA, the success moment and this page.
                </p>
                <ul className="mt-6 space-y-2 text-[15px] text-paper/80">
                  {[
                    "One tokens file feeds web CSS variables and React Native styles",
                    "Lime is only ever a fill, never text on light — every pair passes AA",
                    "Contrast is unit-tested: CI fails if a token pair drops below 4.5:1",
                    "Dark mode and RTL are token swaps, not separate stylesheets",
                  ].map((x) => (
                    <li key={x} className="flex gap-2">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" />
                      {x}
                    </li>
                  ))}
                </ul>
                <Link href="/system/" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-6 font-bold lowercase hover:bg-white/10">
                  full design system — tokens, type, states <ArrowUpRight aria-hidden className="size-4" />
                </Link>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    ["ink", tokens.palette.ink, "text-paper ring-1 ring-white/15"],
                    ["forest", tokens.palette.forest800, "text-paper"],
                    ["lime", tokens.palette.lime400, "text-ink"],
                    ["paper", tokens.palette.paper, "text-ink"],
                    ["sage", tokens.palette.sage200, "text-ink"],
                    ["tangerine", tokens.palette.tangerine, "text-ink"],
                  ].map(([name, hex, cls]) => (
                    <div key={name} className={cn("flex aspect-square flex-col justify-end rounded-3xl p-4", cls)} style={{ background: hex }}>
                      <p className="font-bold lowercase">{name}</p>
                      <p className="tabular text-xs font-medium">{hex}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10">
                  <p className="font-display text-5xl lowercase">Aa — مرحبا</p>
                  <p className="mt-2 text-sm text-paper/60">Mona Sans (wdth 75–125) · IBM Plex Sans Arabic · 12 / 14 / 16 / 18 / 20 / 24 / 30 / 40 / 56</p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------------- 06 EDGE CASES ---------------- */}
        <section id="edge-cases" className="scroll-mt-20 bg-paper px-4 py-24 text-ink sm:px-6 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionLabel n="06" dark={false}>edge cases — every one is live</SectionLabel>
            <Reveal>
              <H2>when things go wrong.</H2>
              <p className="mb-12 mt-6 max-w-2xl text-lg text-ink/70">
                Each card opens the prototype already in that state. The demo panel (flask icon) flips them on the fly and shows
                the analytics events each one fires.
              </p>
            </Reveal>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {EDGE_CASES.map((e, i) => (
                <Reveal as="li" key={e.title} delay={(i % 3) * 0.06}>
                    <Link
                      href={`/checkout/${e.demo}`}
                      className="group relative flex h-full min-h-[240px] flex-col justify-between overflow-hidden rounded-[28px] bg-white p-6 ring-1 ring-ink/5 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_-30px_rgb(17_19_15/0.45)]"
                    >
                      <span className="relative block size-20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={asset(`/img/${e.image}.png`)} alt="" width={80} height={80} className="absolute inset-0 transition-[opacity,transform] duration-300 group-hover:scale-75 group-hover:opacity-0" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={asset(`/img/${e.hover}.png`)} alt="" width={80} height={80} className="absolute inset-0 scale-125 opacity-0 transition-[opacity,transform] duration-300 group-hover:scale-100 group-hover:opacity-100" />
                      </span>
                      <span>
                        <span className="block font-wide text-2xl font-extrabold lowercase">{e.title}</span>
                        <span className="mt-1 block text-[15px] text-ink/65">{e.body}</span>
                        <span className="mt-4 inline-flex items-center gap-1 font-bold lowercase">
                          try it <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </span>
                      </span>
                    </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------------- 07 QUALITY ---------------- */}
        <section className="px-4 py-24 sm:px-6 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionLabel n="07">accessibility & build quality</SectionLabel>
            <div className="grid gap-12 lg:grid-cols-2">
              <Reveal>
                <H2>
                  built for
                  <br />
                  <span className="text-lime">every hand.</span>
                </H2>
                <dl className="mt-10 grid grid-cols-2 gap-6">
                  {[
                    ["0", "axe violations across 20 automated states"],
                    ["68", "unit tests on pricing, slots, validation, contrast"],
                    ["44px", "minimum touch target (56px primary)"],
                    ["2", "languages, both directions"],
                  ].map(([v, k]) => (
                    <div key={k}>
                      <dt className="sr-only">{k}</dt>
                      <dd className="font-display text-6xl text-lime">{v}</dd>
                      <dd className="mt-2 text-[15px] text-paper/65">{k}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
              <Reveal delay={0.1}>
                <ul className="divide-y divide-white/10 rounded-3xl bg-white/[0.03] px-6 ring-1 ring-white/10">
                  {[
                    ["Keyboard & screen reader", "Focus moves to each step's heading; errors focus the first problem and announce the count; live regions for quantity, slot holds and payment."],
                    ["Right keyboard, right autofill", "autocomplete + inputmode on every field (name, email, tel, address-line1, cc-number, cc-exp, cc-csc)."],
                    ["Never colour alone", "Errors pair icon + text; full slots are struck through and dashed, not just grey."],
                    ["Reduced motion", "Step slides, marquee and confetti turn off; meaning never depends on animation."],
                    ["Interrupted & offline", "State persists (never card data); a service worker caches the app; offline is explained, not an error."],
                    ["Back button safe", "Each step is a history entry; paying replaces history so 'back' can't double-charge."],
                  ].map(([t, d]) => (
                    <li key={t} className="py-5">
                      <p className="font-bold">{t}</p>
                      <p className="mt-1 text-[15px] leading-relaxed text-paper/65">{d}</p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------------- 08 MEASURE ---------------- */}
        <section id="measure" className="scroll-mt-20 bg-forest px-4 py-24 sm:px-6 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionLabel n="08">how we&apos;ll know it worked</SectionLabel>
            <Reveal>
              <H2>measure, don&apos;t guess.</H2>
              <p className="mb-12 mt-6 max-w-2xl text-lg text-paper/70">
                Ship behind a 50/50 flag for two weeks. Every metric below maps to a typed event the prototype already emits — open
                the demo panel to watch them fire.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="overflow-x-auto rounded-3xl ring-1 ring-white/10" tabIndex={0} role="region" aria-label="Success metrics table (scrolls sideways)">
                <table className="w-full min-w-[640px] text-start text-[15px]">
                  <caption className="sr-only">Success metrics, events and targets</caption>
                  <thead className="bg-white/[0.05] text-xs uppercase tracking-[0.14em] text-paper/55">
                    <tr>
                      <th scope="col" className="px-5 py-4 text-start font-bold">Metric</th>
                      <th scope="col" className="px-5 py-4 text-start font-bold">Event(s)</th>
                      <th scope="col" className="px-5 py-4 text-start font-bold">Target</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {METRICS.map(([m, e, t]) => (
                      <tr key={m}>
                        <th scope="row" className="px-5 py-4 text-start font-semibold">{m}</th>
                        <td className="px-5 py-4 font-mono text-[13px] text-lime/90">{e}</td>
                        <td className="px-5 py-4 text-paper/80">{t}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mt-8 max-w-3xl text-[15px] leading-relaxed text-paper/65">
                <strong className="text-paper">Qualitative check:</strong> a 5-person moderated test with repeat grocery shoppers —
                the moderator interrupts each one mid-payment, asks them to switch apps, then return. We watch for whether they
                pick up where they left off, and score each task with a Single Ease Question.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ---------------- 09 NOT DONE ---------------- */}
        <section className="bg-paper px-4 py-24 text-ink sm:px-6 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionLabel n="09" dark={false}>what i chose not to do</SectionLabel>
            <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
              <Reveal>
                <H2>
                  saying no
                  <br />
                  is design too.
                </H2>
              </Reveal>
              <Reveal delay={0.1}>
                <ul className="divide-y divide-ink/10">
                  {NOT_DONE.map(([t, d]) => (
                    <li key={t} className="grid gap-1 py-5 sm:grid-cols-[220px_1fr] sm:gap-6">
                      <p className="font-bold">{t}</p>
                      <p className="text-[15px] leading-relaxed text-ink/65">{d}</p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------------- 10 ON YOUR PHONE ---------------- */}
        <section id="phone" className="scroll-mt-20 bg-forest px-4 py-24 sm:px-6 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionLabel n="10">on your phone</SectionLabel>
            <Reveal>
              <H2>
                put it in
                <br />
                <span className="text-lime">your pocket.</span>
              </H2>
              <p className="mb-12 mt-6 max-w-2xl text-lg text-paper/70">
                It was designed for one thumb, so try it with one. The same flow ships three ways: the web app, an installable
                PWA for iPhone, and a React Native app for Android. All three share one core package for pricing, slots,
                validation, copy and tokens.
              </p>
            </Reveal>
            <div className="grid gap-4 md:grid-cols-3">
              <Reveal>
                <div className="flex h-full flex-col items-center justify-center rounded-[28px] bg-white/[0.04] p-6 ring-1 ring-white/10">
                  <PrototypeQR />
                  <p className="mt-4 font-bold lowercase">scan to open the prototype</p>
                </div>
              </Reveal>
              <Reveal delay={0.06}>
                <div className="h-full rounded-[28px] bg-white/[0.04] p-6 ring-1 ring-white/10">
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-lime">iPhone · PWA</p>
                  <p className="mt-3 font-wide text-2xl font-extrabold lowercase">add to home screen</p>
                  <ol className="mt-4 list-decimal space-y-2 ps-5 text-[15px] text-paper/80">
                    <li>Open the prototype in Safari</li>
                    <li>Tap Share, then &ldquo;Add to Home Screen&rdquo;</li>
                    <li>It launches full-screen, remembers your basket, and opens offline</li>
                  </ol>
                </div>
              </Reveal>
              <Reveal delay={0.12}>
                <div className="flex h-full flex-col rounded-[28px] bg-lime p-6 text-ink">
                  <p className="text-sm font-bold uppercase tracking-[0.14em]">Android · React Native</p>
                  <p className="mt-3 font-wide text-2xl font-extrabold lowercase">native app (apk)</p>
                  <p className="mt-3 flex-1 text-[15px] text-ink/75">
                    Expo SDK 58 with haptics, back-gesture navigation, Google Pay placement, and Arabic RTL. You may need to
                    allow installs from your browser.
                  </p>
                  <a
                    href={asset("/downloads/freshcart.apk")}
                    download
                    className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full bg-ink px-6 font-bold lowercase text-lime transition-transform hover:scale-[1.03]"
                  >
                    download apk <ArrowDownRight aria-hidden className="size-4" />
                  </a>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------------- FOOTER ---------------- */}
        <footer className="relative overflow-hidden px-4 pb-12 pt-24 sm:px-6 lg:pt-32">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <p className="font-display text-[clamp(72px,16vw,220px)] lowercase text-lime">let&apos;s talk.</p>
            </Reveal>
            <div className="mt-12 flex flex-col gap-8 border-t border-white/10 pt-8 sm:flex-row sm:items-end sm:justify-between">
              <nav aria-label="Deliverables" className="flex flex-wrap gap-2">
                {[
                  ["/checkout/", "prototype"],
                  ["/system/", "design system"],
                  ["#audit", "ux audit"],
                  ["#measure", "analytics plan"],
                ].map(([href, label]) => (
                  <Link key={href} href={href} className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 font-semibold lowercase hover:bg-white/10">
                    {label}
                  </Link>
                ))}
              </nav>
              <p className="text-sm lowercase text-paper/50">
                freshcart is fictional · built by sachin kamat for aurelloai · next.js 16, react 19, tailwind 4, radix, motion
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
