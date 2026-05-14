"use client";

import type { ReactElement } from "react";
import { Search, Bell, ChevronDown, Menu } from "lucide-react";

interface TopBarProps {
  toggleMobileMenu?: () => void;
}

export function TopBar({ toggleMobileMenu }: TopBarProps): ReactElement {
  return (
    <header className="sticky top-0 z-50 flex shrink-0 items-center justify-between bg-[#0E0F11]/60 px-4 py-3 md:px-6 md:py-4 backdrop-blur-md border-b border-white/5">
      <div className="flex w-full max-w-xs items-center gap-3">
        <button 
          className="block md:hidden text-[#8B8D98] hover:text-[#F2F3F5]"
          onClick={toggleMobileMenu}
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B8D98]" />
        <input
          id="topbar-search"
          type="search"
          placeholder="Cari metrik, kolom, atau grup…"
          className="h-7 w-full rounded-md bg-[#161719] border border-white/5 pl-8 pr-3 text-xs text-[#F2F3F5] outline-none transition placeholder:text-[#8B8D98] focus:border-[#6CCFF6] focus:ring-1 focus:ring-[#6CCFF6]/40"
        />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Notifikasi"
          className="relative flex h-7 w-7 items-center justify-center rounded-md text-[#8B8D98] transition hover:bg-white/5 hover:text-[#F2F3F5]"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#6CCFF6]" />
        </button>
        <button
          type="button"
          aria-label="Menu profil"
          className="flex items-center gap-2 rounded-md px-2 py-1 transition hover:bg-white/5"
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#1E1F24] border border-white/5 text-[10px] font-bold text-[#F2F3F5]">
            V
          </div>
          <span className="hidden text-xs font-medium text-[#F2F3F5] sm:block">Vura User</span>
          <ChevronDown className="h-3.5 w-3.5 text-[#8B8D98]" />
        </button>
      </div>
    </header>
  );
}
