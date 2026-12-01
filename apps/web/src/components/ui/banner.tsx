import { CircleAlert, CircleCheck, Info, TriangleAlert, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  info: { box: "bg-surface-sunken text-fg border-border", icon: Info, iconClass: "text-fg-muted" },
  success: { box: "bg-success-soft text-fg border-success/25", icon: CircleCheck, iconClass: "text-success" },
  warning: { box: "bg-warning-soft text-fg border-warning/25", icon: TriangleAlert, iconClass: "text-warning" },
  danger: { box: "bg-danger-soft text-fg border-danger/30", icon: CircleAlert, iconClass: "text-danger" },
  offline: { box: "bg-surface-inverse text-fg-inverse border-transparent", icon: WifiOff, iconClass: "text-accent" },
} as const;

export interface BannerProps {
  tone?: keyof typeof tones;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
  /** "alert" interrupts screen readers — reserve it for errors the user must act on. */
  live?: "alert" | "status" | "off";
  id?: string;
}

export function Banner({ tone = "info", title, children, action, className, live, id }: BannerProps) {
  const t = tones[tone];
  const Icon = t.icon;
  const role = live === "off" ? undefined : (live ?? (tone === "danger" ? "alert" : "status"));
  return (
    <div id={id} role={role} className={cn("flex gap-3 rounded-lg border p-4", t.box, className)}>
      <Icon aria-hidden className={cn("mt-0.5 size-5 shrink-0", t.iconClass)} strokeWidth={2.25} />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-semibold leading-snug">{title}</p>}
        {children && <div className={cn("text-[15px] leading-relaxed", tone !== "offline" && "text-fg-muted", tone === "offline" && "opacity-85")}>{children}</div>}
        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  );
}
