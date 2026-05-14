"use client";

import type { ReactElement } from "react";
import { LayoutDashboard, BarChart3, Settings, X } from "lucide-react";
import Image from "next/image";
import { cn } from "../../lib/utils";

const NAV = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: BarChart3, label: "Analytics", active: false },
  { icon: Settings, label: "Settings", active: false },
] as const;

interface SidebarProps {
  isMobileMenuOpen?: boolean;
  setIsMobileMenuOpen?: (val: boolean) => void;
}

export function Sidebar({ isMobileMenuOpen, setIsMobileMenuOpen }: SidebarProps): ReactElement {
  return (
    <aside 
      className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 flex-col items-center bg-[#0E0F11] border-r border-white/5 py-6 lg:items-start lg:px-5 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:w-16 lg:w-60 md:flex",
        isMobileMenuOpen ? "translate-x-0 flex" : "-translate-x-full hidden md:flex"
      )}
    >
      {/* Tombol Close (Hanya Mobile) */}
      <button 
        className="absolute right-4 top-6 block text-[#8B8D98] hover:text-[#F2F3F5] md:hidden"
        onClick={() => setIsMobileMenuOpen?.(false)}
      >
        <X className="h-5 w-5" />
      </button>
      {/* Logo */}
      <div className="mb-10 flex items-center gap-3 px-1">
        <div className="flex shrink-0 items-center justify-center">
          <Image src="/logo.png" alt="Vura Logo" width={32} height={32} className="h-8 w-auto object-contain" priority />
        </div>
        <span className="block md:hidden lg:block text-[16px] font-bold tracking-widest text-[#F2F3F5]">VURA</span>
      </div>

      {/* Nav */}
      <nav className="flex w-full flex-col gap-1">
        {NAV.map(({ icon: Icon, label, active }) => (
          <button
            key={label}
            type="button"
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex h-9 w-full items-center gap-3 rounded-md px-3 text-sm font-medium",
              "transition-all duration-150 active:scale-[0.97] active:bg-white/10 active:text-[#F2F3F5]",
              active
                ? "bg-[#6CCFF6]/10 text-[#6CCFF6]"
                : "text-[#8B8D98] hover:bg-white/5 hover:text-[#F2F3F5]",
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 shrink-0 transition-colors",
                active ? "text-[#6CCFF6]" : "text-[#8B8D98] group-hover:text-[#F2F3F5]",
              )}
            />
            <span className="block md:hidden lg:block">{label}</span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-auto block md:hidden lg:block w-full">
        <div className="rounded-lg bg-white/5 p-3 border border-white/5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B8D98]">
            Privacy‑First
          </p>
          <p className="mt-0.5 text-xs text-[#8B8D98]/70">All processing is local.</p>
        </div>
      </div>
    </aside>
  );
}
