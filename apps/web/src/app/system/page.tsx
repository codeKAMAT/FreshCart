import type { Metadata } from "next";
import { SystemShowcase } from "@/features/system/showcase";

export const metadata: Metadata = {
  title: "Design system",
  description: "FreshCart visual system: colour tokens (light & dark), type scale, spacing, and every button and input state.",
};

export default function SystemPage() {
  return <SystemShowcase />;
}
