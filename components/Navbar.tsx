"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type NavbarProps = {
  active?:
    | "construction"
    | "design"
    | "develop"
    | "projects"
    | "locations"
    | "about"
    | "leadership"
    | "openings"
    | "contact";
  solid?: boolean;
};

export default function Navbar({
  active = "construction",
  solid = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const logoText = solid ? "text-neutral-900" : "text-white";

  const inactiveText = solid
    ? "text-neutral-500 hover:text-neutral-900"
    : "text-white/70 hover:text-white";

  const activeText = solid ? "text-neutral-900" : "text-white";

  const contactClass = solid
    ? "rounded-full border border-neutral-300 px-6 py-3 text-neutral-900 transition hover:border-[#8b0f16] hover:bg-[#8b0f16] hover:text-white"
    : "rounded-full border border-white/50 px-6 py-3 text-white transition hover:border-[#8b0f16] hover:bg-[#8b0f16]";

  const navLinkClass = (
    item: NonNullable<NavbarProps["active"]>
  ) =>
    active === item
      ? `border-b border-[#8b0f16] pb-2 ${activeText}`
      : `pb-2 transition ${inactiveText}`;

  const teamActive =
    active === "about" ||
    active === "leadership" ||
    active === "openings";

  const mobileLinkClass =
    "block py-3 text-[14px] font-semibold uppercase tracking-[0.15em] text-white transition hover:text-[#8b0f16]";

  const mobileSubLinkClass =
    "block py-2 pl-5 text-[12px] font-medium uppercase tracking-[0.12em] text-white/60 transition hover:text-white";

  const closeMobile = () => setMobileOpen(false);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileOpen]);

  return (
    <header
      className={`absolute top-0 left-0 z-50 w-full transition-all duration-300 ${
        solid ? "border-b border-neutral-200 bg-white shadow-sm" : ""
      }`}
    >
      <div className="mx-auto flex h-30 max-w-[1920px] items-center justify-between px-4 md:px-5">

        {/* HEADER LOGO */}
        <a href="/" className="flex items-center">
          <Image
            id="huff-header-logo"
            src="/images/logo.png"
            alt="Huff Construction"
            width={220}
            height={70}
            priority
            className="h-auto w-[120px] md:w-[150px]"
          />
        </a>

        {/* DESKTOP NAVIGATION */}
        <nav
          className={`hidden items-center gap-9 text-[11px] font-bold uppercase tracking-[0.22em] md:flex ${logoText}`}
        >
          {/* CONSTRUCTION DROPDOWN */}
          <div className="group relative">
            <a
              href="/"
              className={`block ${navLinkClass("construction")}`}
            >
              Construction
            </a>

            <div className="invisible absolute left-0 top-full z-50 translate-y-1 pt-1 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
              <div className="min-w-[180px] bg-transparent">
                <a
                  href="/concrete"
                  className="block py-2 text-[12px] font-extrabold text-white transition hover:text-[#8b0f16]"
                >
                  Concrete
                </a>

                <a
                  href="/steel"
                  className="block py-2 text-[12px] font-extrabold text-white transition hover:text-[#8b0f16]"
                >
                  Steel
                </a>
              </div>
            </div>
          </div>

          <a href="/design" className={navLinkClass("design")}>
            Architecture
          </a>

          <a href="/develop" className={navLinkClass("develop")}>
            Develop
          </a>

          <a href="/projects" className={navLinkClass("projects")}>
            Projects
          </a>

          {/* OUR TEAM DROPDOWN */}
          <div className="group relative">
            <a
              href="/about"
              className={`block ${
                teamActive
                  ? `border-b border-[#8b0f16] pb-2 ${activeText}`
                  : `pb-2 transition ${inactiveText}`
              }`}
            >
              Our Team
            </a>

            <div className="invisible absolute left-0 top-full z-50 translate-y-1 pt-1 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
              <div className="min-w-[180px] bg-transparent">
                <a
                  href="/about"
                  className="block py-2 text-[12px] font-extrabold text-white transition hover:text-[#8b0f16]"
                >
                  About Huff
                </a>

                <a
                  href="/leadership"
                  className="block py-2 text-[12px] font-extrabold text-white transition hover:text-[#8b0f16]"
                >
                  Leadership
                </a>

                <a
                  href="/locations"
                  className="block py-2 text-[12px] font-extrabold text-white transition hover:text-[#8b0f16]"
                >
                  Locations
                </a>

                <a
                  href="/openings"
                  className="block py-2 text-[12px] font-extrabold text-white transition hover:text-[#8b0f16]"
                >
                  Openings
                </a>
              </div>
            </div>
          </div>

          <a href="/contact" className={contactClass}>
            Contact
          </a>
        </nav>

        {/* MOBILE HAMBURGER BUTTON */}
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen(!mobileOpen)}
          className={`relative z-[70] flex h-12 w-12 flex-col items-center justify-center gap-[6px] md:hidden ${
            mobileOpen ? "text-white" : logoText
          }`}
        >
          <span
            className={`h-[2px] w-7 bg-current transition-all duration-300 ${
              mobileOpen ? "translate-y-[8px] rotate-45" : ""
            }`}
          />

          <span
            className={`h-[2px] w-7 bg-current transition-all duration-300 ${
              mobileOpen ? "opacity-0" : "opacity-100"
            }`}
          />

          <span
            className={`h-[2px] w-7 bg-current transition-all duration-300 ${
              mobileOpen ? "-translate-y-[8px] -rotate-45" : ""
            }`}
          />
        </button>
      </div>

      {/* MOBILE BACKGROUND OVERLAY */}
      <div
        aria-hidden="true"
        onClick={closeMobile}
        className={`fixed inset-0 z-[55] bg-black/60 backdrop-blur-sm transition-all duration-300 md:hidden ${
          mobileOpen
            ? "visible opacity-100"
            : "invisible pointer-events-none opacity-0"
        }`}
      />

      {/* MOBILE SLIDE-OUT NAVIGATION */}
      <aside
        id="mobile-navigation"
        aria-label="Mobile navigation"
        inert={!mobileOpen}
        className={`fixed top-0 right-0 z-[60] h-dvh w-[85%] max-w-[380px] overflow-y-auto border-l border-white/10 bg-[#080808] px-8 pt-28 pb-10 shadow-2xl transition-transform duration-500 ease-in-out md:hidden ${
          mobileOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <nav aria-label="Mobile menu">

          {/* CONSTRUCTION */}
          <div className="border-b border-white/10 pb-4">
            <a
              href="/"
              onClick={closeMobile}
              className={mobileLinkClass}
            >
              Construction
            </a>

            <a
              href="/concrete"
              onClick={closeMobile}
              className={mobileSubLinkClass}
            >
              Concrete
            </a>

            <a
              href="/steel"
              onClick={closeMobile}
              className={mobileSubLinkClass}
            >
              Steel
            </a>
          </div>

          {/* ARCHITECTURE */}
          <div className="border-b border-white/10 py-2">
            <a
              href="/design"
              onClick={closeMobile}
              className={mobileLinkClass}
            >
              Architecture
            </a>
          </div>

          {/* DEVELOP */}
          <div className="border-b border-white/10 py-2">
            <a
              href="/develop"
              onClick={closeMobile}
              className={mobileLinkClass}
            >
              Develop
            </a>
          </div>

          {/* PROJECTS */}
          <div className="border-b border-white/10 py-2">
            <a
              href="/projects"
              onClick={closeMobile}
              className={mobileLinkClass}
            >
              Projects
            </a>
          </div>

          {/* OUR TEAM */}
          <div className="border-b border-white/10 py-4">
            <a
              href="/about"
              onClick={closeMobile}
              className={mobileLinkClass}
            >
              Our Team
            </a>

            <a
              href="/about"
              onClick={closeMobile}
              className={mobileSubLinkClass}
            >
              About Huff
            </a>

            <a
              href="/leadership"
              onClick={closeMobile}
              className={mobileSubLinkClass}
            >
              Leadership
            </a>

            <a
              href="/locations"
              onClick={closeMobile}
              className={mobileSubLinkClass}
            >
              Locations
            </a>

            <a
              href="/openings"
              onClick={closeMobile}
              className={mobileSubLinkClass}
            >
              Openings
            </a>
          </div>

          {/* CONTACT */}
          <a
            href="/contact"
            onClick={closeMobile}
            className="mt-8 block rounded-full border border-[#8b0f16] px-6 py-4 text-center text-[12px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#8b0f16]"
          >
            Contact
          </a>
        </nav>
      </aside>
    </header>
  );
}