import { cn } from "@/lib/utils";
import type { HTMLAttributes, ReactNode } from "react";

type Variant = "neutral" | "success" | "warning" | "danger" | "info";

const variants: Record<Variant, string> = {
  neutral: "border-white/10 bg-white/5 text-slate-200",
  success: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  warning: "border-amber-400/20 bg-amber-400/10 text-amber-100",
  danger: "border-red-400/20 bg-red-400/10 text-red-100",
  info: "border-cyan-400/20 bg-cyan-400/10 text-cyan-100"
};

export function Badge({
  className,
  variant = "neutral",
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: Variant; children: ReactNode }) {
  return (
    <span
      className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium", variants[variant], className)}
      {...props}
    >
      {children}
    </span>
  );
}
