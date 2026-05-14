import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary: "bg-cyan-400 text-slate-950 hover:bg-cyan-300 shadow-[0_10px_30px_rgba(34,211,238,0.22)]",
  secondary: "border border-white/10 bg-white/5 text-white hover:bg-white/10",
  ghost: "text-slate-200 hover:bg-white/5",
  danger: "bg-red-500/20 text-red-100 hover:bg-red-500/30 border border-red-400/20"
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
};

export function Button({ className, variant = "secondary", children, ...props }: Props) {
  return (
    <button
      type={props.type ?? "button"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
