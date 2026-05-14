import * as React from "react";
import { cn } from "../../lib/utils";

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>): React.JSX.Element {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-[#F2F3F5] border border-white/5",
        className,
      )}
      {...props}
    />
  );
}
