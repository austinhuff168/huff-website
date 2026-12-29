
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navigation = [
  { name: "Overview", href: "", icon: "▦" },
  { name: "Opportunities", href: "/opportunities", icon: "◎" },
  
  { name: "Markets & Offices", href: "/markets", icon: "⌖" },

 
  { name: "Intelligence", href: "/intelligence", icon: "✳" },
  { name: "Pursuit History", href: "/history", icon: "▣" },

  { name: "Growth", href: "/growth", icon: "↗" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle navigation"
        aria-expanded={mobileOpen}
        className="fixed left-4 top-4 z-50 rounded-md bg-[#191919] p-3 text-white lg:hidden"
      >
        {mobileOpen ? "✕" : "☰"}
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-40 flex h-dvh w-[270px] flex-col overflow-y-auto bg-[#191919] text-white transition-transform lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-white/10 px-7 pb-7 pt-12 lg:pt-9">
          <p className="text-[10px] font-semibold tracking-[0.3em] text-neutral-400">
            HUFF CONSTRUCTION
          </p>

          <Link
            href="/forward100"
            onClick={() => setMobileOpen(false)}
            className="mt-3 block text-[30px] font-bold tracking-tight"
          >
            FORWARD
            <span className="text-[#c47b90]">100</span>
          </Link>

          <p className="mt-2 text-xs text-neutral-400">
            Strategic Growth Initiative
          </p>
        </div>

        <div className="px-5 py-6">
          <p className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-neutral-500">
            ANNUAL WORKSPACE
          </p>

          <div className="flex items-center justify-between rounded-md border border-white/10 bg-white/5 px-4 py-3">
            <span className="text-sm font-semibold">2027</span>
            <span className="text-[10px] uppercase tracking-wider text-[#c47b90]">
              Active year
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          <p className="mb-4 px-4 text-[10px] font-semibold tracking-[0.2em] text-neutral-500">
            WORKSPACE
          </p>

          {navigation.map((item) => {
            const href = `/forward100${item.href}`;

            const active =
              item.href === ""
                ? pathname === href
                : pathname === href ||
                  pathname.startsWith(`${href}/`);

            return (
              <Link
                key={item.name}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-4 rounded-md border-l-[3px] px-4 py-3 text-[13px] transition-colors ${
                  active
                    ? "border-[#c47b90] bg-white/10 font-semibold text-white"
                    : "border-transparent text-neutral-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="w-5 text-center text-lg">
                  {item.icon}
                </span>
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 border-t border-white/10 p-6">
          <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">
            Revenue objective
          </p>

          <p className="mt-2 text-3xl font-semibold">
            $100<span className="text-[#c47b90]">M</span>
          </p>

          <p className="mt-5 text-xs text-neutral-500">
            Leadership Workspace · Prototype
          </p>
        </div>
      </aside>
    </>
  );
}
