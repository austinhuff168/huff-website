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

import Image from "next/image";

export default function Navbar({
  active = "construction",
  solid = false,
}: NavbarProps) {
  const logoText = solid ? "text-neutral-900" : "text-white";
  const secondaryText = solid ? "text-neutral-500" : "text-white/70";
  const divider = solid ? "bg-neutral-300" : "bg-white/30";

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

  return (
    <header
      className={`absolute top-0 left-0 z-50 w-full transition-all duration-300 ${
        solid ? "border-b border-neutral-200 bg-white shadow-sm" : ""
      }`}
    >
      <div className="mx-auto flex h-30 max-w-[1920px] items-center justify-between px-4 md:px-5">
       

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
      </div>
    </header>
  );
}