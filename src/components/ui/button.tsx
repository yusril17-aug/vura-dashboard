import * as React from "react";
import { cn } from "../../lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:border-[#6CCFF6] focus-visible:ring-1 focus-visible:ring-[#6CCFF6]/50 disabled:pointer-events-none disabled:opacity-50",
          variant === "default" && "bg-[#6CCFF6] text-[#050505] hover:bg-[#6CCFF6]/90",
          variant === "outline" && "border border-white/5 bg-transparent text-[#F2F3F5] hover:bg-white/5",
          variant === "ghost"   && "text-[#8B8D98] hover:bg-white/5 hover:text-[#F2F3F5]",
          className,
        )}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
