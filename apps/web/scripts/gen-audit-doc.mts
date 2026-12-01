/** Generates docs/ux-audit.md from the case-study content (single source). */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ASSUMPTIONS, AUDIT, NOT_DONE } from "../src/features/case-study/content.ts";

const md = [
  "# UX audit — FreshCart mobile checkout",
  "",
  "_Generated from `apps/web/src/features/case-study/content.ts` (the same content the case-study page renders)._",
  "",
  "**Persona:** Sara, 34 — working parent, weekly shop on her phone, often one-handed and interrupted, repeat customer, wants it done in under two minutes.",
  "",
  "**Ranking method:** how many shoppers hit the problem × how close to paying it hurts. The top three line up with the support-ticket themes (slots, surprise fees, form errors).",
  "",
  ...AUDIT.flatMap((a) => [
    `## ${a.rank}. ${a.title}`,
    "",
    `**Where:** ${a.where} · **Severity:** ${a.severity}`,
    "",
    `**Why it hurts:** ${a.impact}`,
    "",
    `**Principles broken:** ${a.principles.join("; ")}`,
    "",
    `**What I changed:** ${a.fix}`,
    "",
    a.demo ? `**See it:** \`/checkout/${a.demo}\`\n` : "",
  ]),
  "## Assumptions and how I'd test them",
  "",
  ...ASSUMPTIONS.flatMap((a, i) => [`### A${i + 1}. ${a.title}`, "", a.why, "", `**Test:** ${a.test}`, ""]),
  "## What I chose not to do",
  "",
  "| Not done | Why |",
  "|---|---|",
  ...NOT_DONE.map(([t, d]) => `| ${t} | ${d} |`),
  "",
].join("\n");

const out = fileURLToPath(new URL("../../../docs/ux-audit.md", import.meta.url));
writeFileSync(out, md);
console.log("audit →", out);
