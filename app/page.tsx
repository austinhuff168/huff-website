"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { projects } from "@/app/projects/data/projects";

const exploreItems = [
  {
    title: "Construction",
    kicker: "Build",
    text: "From preconstruction through completion, we bring experience, craftsmanship, and accountability to every project.",
    image: "/images/construction-01.JPG",
  },
  {
    title: "Design",
    kicker: "Create",
    text: "Thoughtful design supported by a collaborative approach to planning, design, and construction.",
    image: "/images/design-01.jpg",
    href: "/design",
  },
  {
    title: "Development Planning",
    kicker: "Plan",
    text: "Early site thinking, expansion studies, feasibility planning, and project strategy before drawings become commitments.",
    image: "/images/project-01.JPG",
    href: "/develop",
  },
  {
    title: "Concrete",
    kicker: "Perform",
    text: "In-house concrete capabilities that provide greater control over quality, coordination, and schedule.",
    image: "/images/concrete/concrete-01.jpg",
    href: "/concrete",
  },
  {
    title: "Steel",
    kicker: "Build",
    text: "Steel building expertise for commercial, industrial, manufacturing, and specialty projects.",
    image: "/images/steel/steel-01.jpg",
    href: "/steel",
  },
];

const markets = [
  "Commercial",
  "Healthcare",
  "Industrial",
  "Office",
  "Hospitality",
  "Community",
];

const constructionServices = [
  {
    number: "01",
    title: "Project Management",
    tagline: "Coordination from planning through completion.",
    description:
      "Our project management team coordinates the people, information, schedule, and details required to keep a project moving. From early planning through closeout, our project managers serve as a consistent point of contact while coordinating owners, design teams, subcontractors, suppliers, and field operations.",
    image: "/images/construction/project-management.jpg",
  },
  {
    number: "02",
    title: "Self-Performed Work",
    tagline: "More control where it matters.",
    description:
      "Our ability to self-perform key scopes of work gives Huff greater control over quality, manpower, coordination, and schedule. Experienced field teams working directly as part of the project allow us to respond quickly to changing conditions and keep critical work moving.",
    image: "/images/construction/self-performed.jpg",
  },
  {
    number: "03",
    title: "Construction Management",
    tagline: "Early involvement. Better-informed decisions.",
    description:
      "Construction management brings Huff into the process early, allowing our team to provide input on cost, schedule, constructability, procurement, and phasing as the project develops. Working alongside the owner and design team, we help establish a clear path from planning through construction.",
    image: "/images/construction/construction-management_1.jpg",
  },
  {
    number: "04",
    title: "General Contractor",
    tagline: "Experienced execution from bid to completion.",
    description:
      "As general contractor, Huff manages the construction process from award through closeout, coordinating subcontractors, suppliers, field operations, safety, schedule, and quality to deliver the work in accordance with the project documents.",
    image: "/images/construction/general-contracting_1.jpg",
  },
];

const customerReviews = [
  {
    quote:
      "I was very impressed and satisfied with Huff Construction and their performance on our school project.They effectively communicated with us throughout the entire project. It was a relief to know that when I went to them with a concern or question, they would take the time to ensure our district’s needs were met. I also appreciated their oversight of the project and their ability to work with all the different sub-contractors to help control the things that they could control. Construction projects are stressful and always have things that come up. I am glad that I had Huff Construction working with me through our project.",
    name: "Rob Lewis",
    company: "Superintendent / Northwestern Area School District",
  },
  {
    quote:
      "Huff Construction has been a trusted partner of Steven Lust Automotive for years. We've done so many projects its hard to keep track! Every time, they do a great job, on schedule and on budget.",
    name: "Steven Lust",
    company: "Owner / Steven Lust Automotive",
  },
  {
    quote:
      "The ADC has worked with Huff Construction on a number of larger commercial projects. Their team of project managers, supervisors, and their support teams are enthusiastic, professional, detailed, helpful, responsive, reliable and committed to excellence!",
    name: "Mike Bockorny",
    company: "Aberdeen Development Corporation",
  },
  {
    quote:
      "I can wholeheartedly endorse Huff Construction for any construction project, big or small. Their exceptional communication skills, promptness, reliability, and commitment to excellenece would make them an invaluable asset to any project",
    name: "Daniel Sievert",
    company: "Lutheran High Northeast, Norfolk",
  },
];

export default function Home() {
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  try {
    if (sessionStorage.getItem("huff-intro-seen")) return;
    sessionStorage.setItem("huff-intro-seen", "1");
  } catch {}

  setShowIntro(true);
}, []);

  const selectedProjectSlugs = [
    "dacotah-bank-headquarters",
    "sioux-falls-career-tech-addition",
    "Norfolk-Middle-School",
    "Britton-Hecla-Community-Center",
    "Montgomerys",
    "Runnings",
    "Refuge-Retreats",
    "Dakota-Pet-Care",
  ];

  const selectedProjects = selectedProjectSlugs
    .map((slug) => projects.find((project) => project.slug === slug))
    .filter((project) => project !== undefined);

  const [projectIndex, setProjectIndex] = useState(0);
  const [animateProjects, setAnimateProjects] = useState(true);

  useEffect(() => {
    if (selectedProjects.length !== 8) return;
    const timer = window.setInterval(() => {
      setAnimateProjects(true);
      setProjectIndex((current) => current + 1);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [selectedProjects.length]);

  // The first four cards are repeated at the end for a seamless loop.
  const carouselProjects = [
    ...selectedProjects,
    ...selectedProjects.slice(0, 4),
  ];

  const [reviewIndex, setReviewIndex] = useState(0);

const nextReview = () => {
  setReviewIndex(
    (current) => (current + 1) % customerReviews.length
  );
};

const previousReview = () => {
  setReviewIndex(
    (current) =>
      (current - 1 + customerReviews.length) %
      customerReviews.length
  );
};

const moveIntroToHeader = (element: HTMLDivElement) => {
  const target = document.getElementById("huff-header-logo");

  if (!target) {
    setShowIntro(false);
    return;
  }

  const start = element.getBoundingClientRect();
  const end = target.getBoundingClientRect();

  const scale = (end.height * 0.95) / start.height;

  const targetX = end.left + end.width * 0.10;
  const targetY = end.top + end.height * 0.5;

  const moveX = targetX - (start.left + start.width / 2);
  const moveY = targetY - (start.top + start.height / 2);

  const animation = element.animate(
    [
      {
        transform: "translate(0px, 0px) scale(1)",
        opacity: 1,
      },
      {
        transform: `translate(${moveX}px, ${moveY}px) scale(${scale})`,
        opacity: 1,
        offset: 0.85,
      },
      {
        transform: `translate(${moveX}px, ${moveY}px) scale(${scale})`,
        opacity: 0,
      },
    ],
    {
      duration: 1200,
      easing: "cubic-bezier(0.65, 0, 0.25, 1)",
      fill: "forwards",
    }
  );

  animation.onfinish = () => setShowIntro(false);
};

const currentReview = customerReviews[reviewIndex];
  return (
    <main className="min-h-screen bg-white text-neutral-950">

 
{/* CINEMATIC HOME INTRO */}
{showIntro && (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
  >
    {/* BACKGROUND */}
    <div
      className="absolute inset-0"
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.4)",
        backdropFilter: "blur(8px)",
        animation: "huffBackgroundReveal 5200ms linear forwards",
      }}
    />

    {/* LOGO */}
    <div
      className="relative h-[98vh] w-screen"
      style={{
        transformOrigin: "center center",
      }}
    >
      <Image
        src="/images/H Logo 2.png"
        alt=""
        fill
        priority
        unoptimized
        sizes="100vw"
        className="object-contain"
        style={{
          maskImage:
            "linear-gradient(225deg, black 45%, transparent 55%)",
          maskSize: "300% 300%",
          maskRepeat: "no-repeat",
          WebkitMaskImage:
            "linear-gradient(225deg, black 45%, transparent 55%)",
          WebkitMaskSize: "300% 300%",
          WebkitMaskRepeat: "no-repeat",
          animation: "huffLogoReveal 4000ms linear forwards",
        }}
        onAnimationEnd={(e) => {
          if (e.animationName === "huffLogoReveal") {
            const logo = e.currentTarget.parentElement;

            if (logo instanceof HTMLDivElement) {
              moveIntroToHeader(logo);
            }
          }
        }}
      />
    </div>

    <style>{`
      @keyframes huffLogoReveal {
        0% {
          mask-position: 0% 100%;
          -webkit-mask-position: 0% 100%;
        }

        75%, 100% {
          mask-position: 100% 0%;
          -webkit-mask-position: 100% 0%;
        }
      }

      @keyframes huffBackgroundReveal {
        0%, 76.923% {
          background-color: rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(8px);
        }

        100% {
          background-color: rgba(0, 0, 0, 0);
          backdrop-filter: blur(0px);
        }
      }
    `}</style>
  </div>
)}

    

      <Navbar active="construction" />

      {/* HERO */}
      <section className="relative flex min-h-screen items-center overflow-hidden">
        <video
          className="absolute inset-0 h-full w-full scale-105 object-cover"
          autoPlay
          muted
          loop
          playsInline
        >
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>

        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-[1500px] px-6 pt-28 md:px-10">
          <div className="max-w-5xl">
            <h1 className="text-6xl font-black uppercase leading-[0.9] tracking-[-0.05em] text-white md:text-8xl lg:text-[7.0rem]">
              Building Beyond Buildings.
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-white/85 md:text-xl">
              Bringing construction, design thinking, development planning,
              concrete, and steel together for owners who need clarity before
              they build.
            </p>

            <div className="mt-12 flex flex-wrap gap-4">
              <Link
                href="/projects"
                className="rounded-full bg-[#8b0f16] px-8 py-4 text-xs font-bold uppercase tracking-[0.22em] text-white transition hover:bg-white hover:text-[#8b0f16]"
              >
                View Projects
              </Link>

              <Link
                href="/design"
                className="rounded-full border border-white/60 px-8 py-4 text-xs font-bold uppercase tracking-[0.22em] text-white transition hover:border-white hover:bg-white hover:text-neutral-950"
              >
                Explore Design
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MISSION */}
      <section className="bg-white px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto grid max-w-[1500px] gap-16 md:grid-cols-[0.9fr_1.1fr] md:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#8b0f16]">
              Our Mission
            </p>

            <h2 className="mt-6 max-w-3xl text-5xl font-semibold leading-[1.05] tracking-[-0.045em] md:text-6xl">
              Deliver the Highest Quality Product on Time &amp; Budget
            </h2>
          </div>

          <div>
            <p className="mb-8 text-sm font-bold uppercase tracking-[0.25em] text-[#8b0f16]">
              Huff Construction strives to
            </p>

            <div className="space-y-5">
              {[
                "Provide full-service construction",
                "Remain locally and independently owned and operated",
                "Bring time-tested expertise to every project",
                "Make quality and safety top priorities",
                "Deliver excellence in design solutions",
              ].map((item) => (
                <div key={item} className="flex items-start gap-4">
                  <span className="mt-1 text-xl font-bold text-[#8b0f16]">
                    ✓
                  </span>

                  <p className="text-lg leading-7 text-neutral-600">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* EXPLORE SERVICES */}
      <section className="bg-[#111111] text-white">
        <div className="grid min-h-[620px] grid-cols-1 md:grid-cols-12">
          {exploreItems.map((item, index) => {
            const isConstruction = index === 0;

            const className = `group relative flex min-h-[430px] overflow-hidden border-white/20 p-8 transition duration-500 md:min-h-[620px] md:border-l ${
              isConstruction
                ? "bg-white text-neutral-950 md:border-l-0"
                : "hover:bg-white hover:text-neutral-950"
            } ${index < 2 ? "md:col-span-3" : "md:col-span-2"}`;

            const content = (
              <>
                <div
                  className={`absolute inset-0 bg-cover bg-center transition-all duration-500 ${
                    isConstruction
                      ? "opacity-95"
                      : "opacity-50 group-hover:scale-105 group-hover:opacity-95"
                  }`}
                  style={{ backgroundImage: `url(${item.image})` }}
                />

                {!isConstruction && (
                  <div className="absolute inset-0 bg-gradient-to-t from-[#8b0f16]/70 via-[#8b0f16]/20 to-transparent opacity-0 transition duration-500 group-hover:opacity-50" />
                )}

                <div className="relative z-10 flex h-full w-full flex-col justify-between">
                  <div>
                    <p
                      className={`mb-6 text-xs font-bold uppercase tracking-[0.35em] transition ${
                        isConstruction
                          ? "text-[#8b0f16]"
                          : "text-white/45 group-hover:text-[#8b0f16]"
                      }`}
                    >
                      {item.kicker}
                    </p>

                    <h3 className="text-3xl font-semibold tracking-[-0.03em] md:text-4xl">
                      {item.title}
                    </h3>
                  </div>

                  <div>
                    <p
                      className={`mb-10 max-w-sm text-base leading-7 ${
                        isConstruction
                          ? "text-neutral-100"
                          : "translate-y-4 text-white/85 opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:text-neutral-100 group-hover:opacity-100"
                      }`}
                    >
                      {item.text}
                    </p>

                    {!isConstruction && (
                      <span className="inline-block text-4xl transition duration-300 group-hover:translate-x-2">
                        →
                      </span>
                    )}
                  </div>
                </div>
              </>
            );

            if (isConstruction) {
              return (
                <div key={item.title} className={className}>
                  {content}
                </div>
              );
            }

            return (
              <Link
                key={item.title}
                href={item.href ?? "/"}
                className={className}
              >
                {content}
              </Link>
            );
          })}
        </div>
      </section>

      {/* SELECTED PROJECTS — CONTINUOUS 8-PROJECT CAROUSEL */}
      <section className="overflow-hidden bg-black px-4 py-28 text-white md:px-6 md:py-36">
        <div className="mx-auto max-w-[1800px]">
          <div className="flex items-end justify-between gap-10">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.35em] text-[#b21b24]">
                Selected Work
              </p>

              <h2 className="mt-5 text-5xl font-light tracking-[-0.05em] md:text-7xl">
                BUILT WITH PURPOSE.
              </h2>
            </div>

            <Link
              href="/projects"
              className="hidden border-b border-white/60 pb-1 text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:border-[#b21b24] hover:text-[#b21b24] md:block"
            >
              View All Projects
            </Link>
          </div>

          <div className="mt-16 overflow-hidden">
            <div
              className={`flex [--per-view:1] sm:[--per-view:2] lg:[--per-view:4] ${
                animateProjects
                  ? "transition-transform duration-[1500ms] ease-in-out"
                  : "transition-none"
              }`}
              style={{
                transform: `translateX(calc(-${projectIndex} * 100% / var(--per-view)))`,
              }}
              onTransitionEnd={(event) => {
                if (event.target !== event.currentTarget) return;
                if (projectIndex >= 8) {
                  setAnimateProjects(false);
                  setProjectIndex(0);
                }
              }}
            >
              {carouselProjects.map((project, index) => (
                <Link
                  key={`${project.slug}-${index}`}
                  href={`/projects/${project.slug}`}
                  className="group block w-full shrink-0 px-2 sm:w-1/2 lg:w-1/4"
                >
                  <div className="relative h-[340px] overflow-hidden bg-neutral-900 md:h-[400px]">
                    <Image
                      src={project.images[0]}
                      alt={project.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover brightness-[0.55] saturate-[0.7] transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:brightness-100 group-hover:saturate-100"
                    />
                    <div className="absolute inset-0 bg-black/15 transition duration-500 group-hover:bg-black/0" />
                    <div className="absolute bottom-6 left-6 translate-y-3 text-xs font-bold uppercase tracking-[0.22em] text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      View Project
                    </div>
                    <div className="absolute bottom-0 right-0 flex h-16 w-16 translate-y-full items-center justify-center bg-[#8b0f16] text-2xl text-white transition-all duration-300 group-hover:translate-y-0">
                      ↗
                    </div>
                  </div>
                  <div className="pt-6">
                    {project.market && (
                      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#b21b24]">
                        {project.market}
                      </p>
                    )}
                    <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.025em] text-white transition-colors duration-300 group-hover:text-[#b21b24] md:text-3xl">
                      {project.name}
                    </h3>
                    {project.location && (
                      <p className="mt-3 text-sm text-white/45">{project.location}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-10 text-center md:hidden">
            <Link
              href="/projects"
              className="border-b border-white/60 pb-1 text-xs font-bold uppercase tracking-[0.2em] text-white"
            >
              View All Projects
            </Link>
          </div>
        </div>
      </section>



{/* CONSTRUCTION SERVICES */}
<section className="bg-white px-5 pt-20 pb-4 md:px-12 md:pt-24 md:pb-6">
  <div className="w-full">

    {/* SECTION INTRO */}
    <div className="mb-14 max-w-4xl md:mb-16">
      <p className="text-sm font-bold uppercase tracking-[0.35em] text-[#8b0f16]">
        Construction Services
      </p>

      <h2 className="mt-5 text-5xl font-light leading-[1.05] tracking-[-0.05em] md:text-7xl">
        Built around the needs of the project.
      </h2>

      <p className="mt-7 max-w-2xl text-lg leading-8 text-neutral-600">
        Every project requires a different approach. Our construction
        services allow us to adapt our involvement, resources, and
        expertise to the needs of each owner and project.
      </p>
    </div>

    {/* SERVICES */}
    <div>
      {constructionServices.map((service, index) => {
        const imageLeft = index % 2 === 0;
        const isLast = index === constructionServices.length - 1;

        return (
          <div
            key={service.title}
            className={`grid items-center gap-8 border-t border-neutral-200 lg:grid-cols-2 lg:gap-14 ${
              isLast
                ? "pt-12 pb-3 lg:pt-14 lg:pb-4"
                : "py-12 lg:py-14"
            }`}
          >
            {/* SERVICE IMAGE */}
            <div
              className={`group relative aspect-[16/10] w-full overflow-hidden bg-neutral-100 lg:max-w-[650px] ${
                imageLeft
                  ? "lg:order-1"
                  : "lg:order-2 lg:ml-auto"
              }`}
            >
              <Image
                src={service.image}
                alt={service.title}
                fill
                sizes="(max-width: 1024px) 100vw, 650px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
              />

              <div className="absolute bottom-0 left-0 flex h-14 w-16 items-center justify-center bg-[#8b0f16] text-sm font-bold tracking-[0.2em] text-white">
                {service.number}
              </div>
            </div>

            {/* SERVICE CONTENT */}
            <div
              className={`max-w-xl ${
                imageLeft
                  ? "lg:order-2"
                  : "lg:order-1 lg:ml-auto"
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#8b0f16]">
                {service.number}
              </p>

              <h3 className="mt-4 text-4xl font-light tracking-[-0.045em] md:text-5xl">
                {service.title}
              </h3>

              <p className="mt-4 text-xl font-medium leading-8 text-neutral-800">
                {service.tagline}
              </p>

              <p className="mt-4 text-base leading-7 text-neutral-600 md:text-lg md:leading-8">
                {service.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  </div>
</section>


{/* CUSTOMER REVIEWS */}
<section className="bg-neutral-100 px-5 pt-10 pb-24 text-neutral-950 md:px-12 md:pt-12 md:pb-32">
  <div className="w-full">

    {/* SHORT RED DIVIDER */}
    <div className="mb-12 h-[3px] w-20 bg-[#8b0f16]" />

    <div className="grid gap-12 lg:grid-cols-[0.38fr_1fr] lg:gap-20">

      {/* LEFT COLUMN */}
      <div>
        <p className="text-2xl font-bold uppercase tracking-[0.15em] text-[#b21b24] md:text-3xl">
          What Our Clients Say
        </p>

        {/* IMAGE */}
        <div className="relative mt-10 aspect-[4/3] w-full max-w-[420px] overflow-hidden bg-neutral-100">
          <Image
            src="/images/construction/project-management.jpg"
            alt="Huff Construction project"
            fill
            sizes="(max-width: 1024px) 100vw, 420px"
            className="object-cover transition-transform duration-700 ease-out hover:scale-[1.025]"
          />
        </div>
      </div>

      {/* RIGHT COLUMN - REVIEW */}
      <div>
        <span className="block text-7xl font-light leading-none text-[#8b0f16]">
          “
        </span>

        <blockquote className="-mt-3 max-w-4xl text-xl font-light leading-[1.6] tracking-[-0.02em] text-neutral-700 md:text-2xl lg:text-3xl">
          {currentReview.quote}
        </blockquote>

        {/* CLIENT INFORMATION */}
        <div className="mt-8 border-t border-neutral-200 pt-5">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-neutral-950">
            {currentReview.name}
          </p>

          <p className="mt-2 text-sm text-neutral-500">
            {currentReview.company}
          </p>
        </div>

        {/* NEXT REVIEW */}
        <div className="mt-10 flex items-center justify-end gap-8">

          <p className="text-xs font-bold tracking-[0.2em] text-neutral-400">
            {String(reviewIndex + 1).padStart(2, "0")}
            {" / "}
            {String(customerReviews.length).padStart(2, "0")}
          </p>

          <button
            type="button"
            onClick={nextReview}
            aria-label="Next review"
            className="group flex h-20 w-24 items-center justify-center border border-neutral-300 text-5xl text-neutral-950 transition-all duration-300 hover:border-[#8b0f16] hover:bg-[#8b0f16] hover:text-white"
          >
            <span className="transition-transform duration-300 group-hover:translate-x-2">
              →
            </span>
          </button>

        </div>
      </div>

    </div>
  </div>
</section>


{/* CTA */}
<section className="bg-[#111111] px-6 py-15 text-center text-white md:px-10">
  <h2 className="mx-auto max-w-5xl text-5xl font-light leading-[1.08] tracking-[-0.05em] md:text-7xl">
    Let&apos;s build what&apos;s next.
  </h2>

  <div className="mx-auto mt-14 flex max-w-6xl flex-wrap justify-center gap-5">
    <Link
      href="/contact"
      className="rounded-full border border-white/70 px-8 py-4 text-sm font-bold text-white transition hover:border-[#8b0f16] hover:bg-[#8b0f16]"
    >
      Start a Project
    </Link>

    <Link
      href="/design"
      className="rounded-full border border-white/70 px-8 py-4 text-sm font-bold text-white transition hover:border-[#8b0f16] hover:bg-[#8b0f16]"
    >
      Explore Design
    </Link>

    <Link
      href="/develop"
      className="rounded-full border border-white/70 px-8 py-4 text-sm font-bold text-white transition hover:border-[#8b0f16] hover:bg-[#8b0f16]"
    >
      Development Planning
    </Link>

    <Link
      href="/projects"
      className="rounded-full border border-white/70 px-8 py-4 text-sm font-bold text-white transition hover:border-[#8b0f16] hover:bg-[#8b0f16]"
    >
      View Projects
    </Link>

    <Link
      href="/contact"
      className="rounded-full border border-white/70 px-8 py-4 text-sm font-bold text-white transition hover:border-[#8b0f16] hover:bg-[#8b0f16]"
    >
      Contact Huff
    </Link>
  </div>




{/* SOCIAL MEDIA */}
<div className="mt-14 flex flex-col items-center gap-5">
  <p className="text-xs font-light uppercase tracking-[0.3em] text-white/50">
    Follow Our Work
  </p>

  <div className="flex items-center justify-center gap-4">

    {/* INSTAGRAM */}
    <a
      href="YOUR_INSTAGRAM_URL"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Huff Construction Instagram"
      className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-white transition-all duration-300 hover:-translate-y-1 hover:border-[#8b0f16] hover:bg-[#8b0f16]"
    >
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="18" cy="6" r="1" fill="currentColor" stroke="none" />
      </svg>
    </a>

    {/* FACEBOOK */}
    <a
      href="https://www.facebook.com/huffconstructioninc/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Huff Construction Facebook"
      className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-white transition-all duration-300 hover:-translate-y-1 hover:border-[#8b0f16] hover:bg-[#8b0f16]"
    >
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99A10 10 0 0 0 22 12Z" />
      </svg>
    </a>

    {/* LINKEDIN */}
    <a
      href="https://www.linkedin.com/company/huff-construction-inc"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Huff Construction LinkedIn"
      className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-white transition-all duration-300 hover:-translate-y-1 hover:border-[#8b0f16] hover:bg-[#8b0f16]"
    >
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.75H4.98V9.2h2.95v9.55ZM6.45 7.9a1.71 1.71 0 1 1 0-3.42 1.71 1.71 0 0 1 0 3.42Zm12.3 10.85H15.8V14.1c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46v4.73H9.51V9.2h2.83v1.3h.04c.39-.75 1.36-1.55 2.79-1.55 2.98 0 3.58 1.96 3.58 4.5v5.3Z" />
      </svg>
    </a>

  </div>
</div>

</section>
</main>
);
}
