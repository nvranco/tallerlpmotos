import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md px-5 uppercase tracking-[0.06em] transition-[background-color,opacity,transform] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-5 [&_svg]:shrink-0";

const variants = {
  primary: "bg-accent text-white hover:bg-accent-hover",
  secondary: "bg-surface-2 text-fg hover:bg-white/15",
  light: "bg-white text-black hover:bg-white/85",
  outline: "border border-line text-fg hover:bg-white/8",
  ghost: "text-muted hover:text-fg hover:bg-white/8",
  destructive: "text-accent-text hover:bg-accent/15",
} as const;

/** Altura mínima 44px: objetivo táctil de Apple HIG. */
const sizes = {
  md: "min-h-11 text-sm",
  lg: "min-h-13 text-base w-full",
  icon: "size-11 px-0",
} as const;

export interface ButtonStyle {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

export const buttonClass = ({ variant = "primary", size = "md" }: ButtonStyle = {}) =>
  cn(base, variants[variant], sizes[size]);

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & ButtonStyle) {
  return (
    <button type={type} className={cn(buttonClass({ variant, size }), className)} {...props} />
  );
}
