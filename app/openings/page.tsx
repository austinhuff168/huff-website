
import Navbar from "@/components/Navbar";

const openings = [
  {
    title: "Foreman",
    location: "Aberdeen, SD",
    type: "Full-Time",
    description:
      "Lead field crews, coordinate daily activities, maintain jobsite quality, and help deliver commercial construction projects safely and efficiently.",
  },
  {
    title: "Superintendent",
    location: "Sioux Falls, SD",
    type: "Full-Time",
    description:
      "Manage day-to-day jobsite operations, coordinate subcontractors, maintain schedules, and ensure projects are completed to Huff standards.",
  },
  {
    title: "Project Engineer",
    location: "Norfolk, NE",
    type: "Full-Time",
    description:
      "Support project managers and superintendents through project documentation, scheduling, coordination, and communication from preconstruction through closeout.",
  },
];

const benefits = [
  {
    heading: "Attractive Compensation Packages",
    text: "We offer competitive wages tailored to your experience and expertise, ensuring that your contributions are duly recognized and rewarded.",
  },
  {
    heading: "Performance Incentives",
    text: "In addition to your base compensation, our employees enjoy performance-based bonuses, providing an extra layer of appreciation for exceptional dedication and achievements.",
  },
  {
    heading: "Comprehensive Health and Wellness",
    text: "Your well-being matters to us. We provide comprehensive health, dental, and vision benefits to ensure you and your family have the support you need to thrive.",
  },
  {
    heading: "Financial Security",
    text: "Plan for your future with confidence through our 401(k) program, featuring a company match. We are committed to helping you build a solid financial foundation for long-term success.",
  },
  {
    heading: "Balanced Work-Life Harmony",
    text: "Enjoy a fulfilling personal life with paid holidays and vacation time. We recognize the importance of rest and rejuvenation, and we encourage you to take the time you need to recharge.",
  },
  {
    heading: "Collaborative Team Culture",
    text: "Join a workplace that values and fosters teamwork. Our environment is geared towards collaboration, where your unique skills contribute to a collective success, creating a positive and supportive atmosphere.",
  },
  {
    heading: "Professional Development Opportunities",
    text: "Invest in your growth with access to continuous learning and development programs, workshops, and opportunities to enhance your skills.",
  },
  {
    heading: "Community Involvement and Social Responsibility",
    text: "Be a part of a company that values giving back. Participate in community outreach and social responsibility initiatives, contributing to positive change beyond the workplace.",
  },
  {
    heading: "Employee Appreciation Events",
    text: "We go the extra mile to express our gratitude through various appreciation events. From small tokens of appreciation to a grand Christmas party with gifts, we ensure you feel valued.",
  },
  {
    heading: "Leadership Retreats",
    text: "Experience a unique blend of professional growth and team camaraderie through our exclusive Leadership Retreats. Engage in team-building activities that foster strong bonds and return with a renewed sense of purpose. Join us on these memorable journeys, combining business discussion with fun and relaxation.",
  },
];

function DropdownIcon() {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-neutral-300 text-2xl font-light text-[#8b0f16] transition-colors group-open:border-[#8b0f16] group-open:bg-[#8b0f16] group-open:text-white">
      <span className="group-open:hidden">+</span>
      <span className="hidden group-open:block">−</span>
    </span>
  );
}

export default function OpeningsPage() {
  return (
    <main className="bg-white text-neutral-950">
      <Navbar active="openings" solid />

      {/* PAGE INTRO */}
      <section className="px-6 pb-20 pt-40 md:px-10">
        <div className="mx-auto max-w-[1500px]">
          <p className="text-sm font-medium uppercase tracking-[0.4em] text-[#8b0f16]">
            Openings
          </p>

          <div className="mt-8 grid gap-12 border-b border-neutral-200 pb-16 md:grid-cols-[0.9fr_1.1fr] md:items-end">
            <h1 className="text-6xl font-light leading-[0.95] tracking-[-0.06em] md:text-8xl">
              Build your career with Huff.
            </h1>

            <p className="max-w-2xl text-xl leading-9 text-neutral-600">
              We are looking for talented people who take pride in their work,
              lead with integrity, and want to help deliver quality construction
              projects throughout the region.
            </p>
          </div>
        </div>
      </section>

      {/* CURRENT OPPORTUNITIES */}
      <section className="px-6 pb-20 md:px-10">
        <div className="mx-auto max-w-[1500px]">
          <p className="mb-8 text-sm font-medium uppercase tracking-[0.35em] text-[#8b0f16]">
            Current Opportunities
          </p>

          <div className="border-t border-neutral-200">
            {openings.map((job) => (
              <div
                key={job.title}
                className="grid gap-8 border-b border-neutral-200 py-10 md:grid-cols-[0.8fr_1.2fr_0.4fr]"
              >
                <div>
                  <h2 className="text-4xl font-light tracking-[-0.05em]">
                    {job.title}
                  </h2>

                  <p className="mt-3 text-neutral-500">
                    {job.location}
                  </p>
                </div>

                <p className="max-w-3xl text-lg leading-8 text-neutral-600">
                  {job.description}
                </p>

                <div className="flex items-start justify-start md:justify-end">
                  <span className="rounded-full border border-neutral-300 px-5 py-3 text-xs font-medium uppercase tracking-[0.2em] text-neutral-600">
                    {job.type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS & EMPLOYMENT INFORMATION */}
      <section className="px-6 pb-28 md:px-10">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-12">
            <p className="text-sm font-medium uppercase tracking-[0.35em] text-[#8b0f16]">
              Working at Huff
            </p>

            <h2 className="mt-5 text-4xl font-light tracking-[-0.05em] md:text-5xl">
              More than just a job.
            </h2>
          </div>

          <div className="border-t border-neutral-200">
            {/* OUR BENEFITS */}
            <details className="group border-b border-neutral-200">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-8 [&::-webkit-details-marker]:hidden">
                <h3 className="text-2xl font-medium tracking-[-0.025em] md:text-3xl">
                  Our Benefits
                </h3>
                <DropdownIcon />
              </summary>

              <div className="pb-10">
                <ul className="grid gap-4 md:grid-cols-2">
                  {benefits.map((item) => (
                    <li
                      key={item.heading}
                      className="relative border border-neutral-200 bg-neutral-50 px-7 py-8 transition-colors duration-300 hover:border-neutral-300 hover:bg-white"
                    >
                      <div className="mb-6 h-[3px] w-10 bg-[#8b0f16]" />

                      <h4 className="mb-4 text-lg font-medium leading-7 text-neutral-950">
                        {item.heading}
                      </h4>

                      <p className="text-base font-light leading-8 text-neutral-600">
                        {item.text}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </details>

            {/* EQUAL OPPORTUNITY EMPLOYER */}
            <details className="group border-b border-neutral-200">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-8 [&::-webkit-details-marker]:hidden">
                <h3 className="text-2xl font-medium tracking-[-0.025em] md:text-3xl">
                  Equal Opportunity Employer
                </h3>
                <DropdownIcon />
              </summary>

              <div className="max-w-5xl pb-10">
                <p className="text-base font-light leading-8 text-neutral-600">
                  Huff Construction, Inc. is committed to providing equal
                  employment opportunities to all qualified applicants and
                  employees. Employment decisions are made without regard to
                  race, color, religion, sex, national origin, age, disability,
                  or any other status protected by applicable law.
                </p>
              </div>
            </details>

            {/* DRUG-FREE ENVIRONMENT */}
            <details className="group border-b border-neutral-200">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-8 [&::-webkit-details-marker]:hidden">
                <h3 className="text-2xl font-medium tracking-[-0.025em] md:text-3xl">
                  Drug-Free Environment
                </h3>
                <DropdownIcon />
              </summary>

              <div className="max-w-5xl pb-10">
                <p className="text-base font-light leading-8 text-neutral-600">
                  Huff Construction, Inc. is committed to maintaining a safe,
                  healthy, and productive workplace. We support a drug-free
                  working environment and expect employees to comply with
                  applicable company policies and workplace safety requirements.
                </p>
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* CAREERS CONTACT */}
      <section className="bg-neutral-100 px-6 py-32 md:px-10">
        <div className="mx-auto max-w-[1200px] text-center">
          <p className="text-sm font-medium uppercase tracking-[0.35em] text-[#8b0f16]">
            Careers at Huff
          </p>

          <h2 className="mt-6 text-5xl font-light leading-[1.05] tracking-[-0.05em] md:text-7xl">
            Interested in joining our team?
          </h2>

          <p className="mx-auto mt-8 max-w-3xl text-xl leading-9 text-neutral-600">
            We are always interested in speaking with talented people who
            share our commitment to quality, integrity, and teamwork.
          </p>

          <div className="mt-16">
            <a
              href="mailto:hr@huffconstructioninc.com"
              className="inline-block border-b-2 border-[#8b0f16] pb-2 text-2xl font-light tracking-[-0.02em] text-neutral-900 transition hover:text-[#8b0f16]"
            >
              hr@huffconstructioninc.com
            </a>

            <p className="mt-6 text-sm font-medium uppercase tracking-[0.22em] text-neutral-500">
              Email your resume and a brief introduction
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
