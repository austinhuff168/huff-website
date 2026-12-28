import Navbar from "@/components/Navbar";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { developments, getDevelopment } from "../data/developments";

export function generateStaticParams() {
  return developments.map((development) => ({
    slug: development.slug,
  }));
}

export default async function DevelopmentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const development = getDevelopment(slug);

  if (!development) {
    notFound();
  }

  return (
    <main className="bg-white text-neutral-950">
      <Navbar active="develop" />

      {/* HERO */}
      <section className="relative flex min-h-[760px] items-end overflow-hidden bg-neutral-900">
        <Image
          src={development.hero}
          alt={development.title}
          fill
          priority
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-[1500px] px-6 pb-20 md:px-10">
          <p className="text-sm font-bold uppercase tracking-[0.35em] text-[#d12730]">
            {development.eyebrow || "Current Development"}
          </p>

          <h1 className="mt-6 max-w-5xl text-6xl font-light leading-[0.95] tracking-[-0.055em] text-white md:text-8xl">
            {development.title}
          </h1>

          <p className="mt-7 text-sm font-bold uppercase tracking-[0.22em] text-white/70">
            {development.location} · {development.type}
          </p>
        </div>
      </section>

      {/* INTRO */}
      <section className="px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto grid max-w-[1500px] gap-16 md:grid-cols-[1.2fr_0.8fr]">
          <div>
            {development.headline && (
              <h2 className="max-w-4xl text-5xl font-light leading-[1.03] tracking-[-0.045em] md:text-6xl">
                {development.headline}
              </h2>
            )}

            <p className="mt-8 max-w-3xl text-lg leading-8 text-neutral-600">
              {development.summary}
            </p>

            {development.overview &&
              development.overview.length > 0 && (
                <div className="mt-12 border-t border-neutral-200">
                  {development.overview.map((item) => (
                    <div
                      key={item}
                      className="border-b border-neutral-200 py-5 text-lg"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              )}
          </div>

          {/* PROJECT INFORMATION */}
          <div className="border-t border-neutral-300">
            <InfoRow label="Status" value={development.status} />
            <InfoRow label="Location" value={development.location} />
            <InfoRow label="Type" value={development.type} />

            {development.acreage && (
              <InfoRow label="Site" value={development.acreage} />
            )}

            {development.totalSize && (
              <InfoRow label="Size" value={development.totalSize} />
            )}

            {development.availability && (
              <InfoRow
                label="Availability"
                value={development.availability}
              />
            )}
          </div>
        </div>
      </section>

      {/* BUILDINGS */}
      {development.buildings &&
        development.buildings.length > 0 && (
          <section className="bg-neutral-100 px-6 py-24 md:px-10 md:py-32">
            <div className="mx-auto max-w-[1500px]">
              <p className="text-sm font-bold uppercase tracking-[0.35em] text-[#8b0f16]">
                Development Opportunities
              </p>

              <h2 className="mt-6 max-w-4xl text-5xl font-light tracking-[-0.045em] md:text-6xl">
                Available space.
              </h2>

              <div className="mt-14 grid gap-6 md:grid-cols-2">
                {development.buildings.map((building) => (
                  <div
                    key={building.name}
                    className="bg-white p-8 md:p-10"
                  >
                    {building.image && (
                      <div className="relative mb-8 aspect-[16/10] overflow-hidden bg-neutral-200">
                        <Image
                          src={building.image}
                          alt={building.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}

                    <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#8b0f16]">
                      {building.status}
                    </p>

                    <h3 className="mt-4 text-3xl font-light">
                      {building.name}
                    </h3>

                    <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm text-neutral-500">
                      {building.size && <span>{building.size}</span>}
                      {building.use && <span>{building.use}</span>}
                    </div>

                    {building.description && (
                      <p className="mt-6 max-w-xl leading-7 text-neutral-600">
                        {building.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

      {/* PLANS + IMAGES */}
      {development.images.length > 0 && (
        <section className="px-6 py-24 md:px-10 md:py-32">
          <div className="mx-auto max-w-[1500px]">
            <p className="text-sm font-bold uppercase tracking-[0.35em] text-[#8b0f16]">
              Explore the Development
            </p>

            <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <h2 className="max-w-4xl text-5xl font-light tracking-[-0.045em] md:text-6xl">
                Plans + imagery.
              </h2>

              <p className="text-sm text-neutral-500">
                Select an image to view larger.
              </p>
            </div>

            <div className="mt-14 grid gap-x-6 gap-y-12 md:grid-cols-2">
              {development.images.map((image, index) => (
                <a
                  key={`${image.src}-${index}`}
                  href={image.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
                    <Image
                      src={image.src}
                      alt={image.title}
                      fill
                      className="object-cover transition duration-700 group-hover:scale-[1.02]"
                    />

                    <div className="absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/10" />

                    <div className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl shadow-lg opacity-0 transition duration-300 group-hover:opacity-100">
                      +
                    </div>
                  </div>

                  <div className="mt-5 flex items-start justify-between gap-6">
                    <div>
                      {image.category && (
                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#8b0f16]">
                          {image.category}
                        </p>
                      )}

                      <h3 className="mt-2 text-2xl font-light">
                        {image.title}
                      </h3>

                      {image.description && (
                        <p className="mt-3 max-w-xl leading-7 text-neutral-500">
                          {image.description}
                        </p>
                      )}
                    </div>

                    <span className="mt-1 text-xl transition group-hover:translate-x-1">
                      ↗
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

         {/* BACK */}
      <section className="px-6 py-10 md:px-10">
        <div className="mx-auto max-w-[1500px]">
          <Link
            href="/develop"
            className="text-xs font-bold uppercase tracking-[0.22em] transition hover:text-[#8b0f16]"
          >
            ← Development Planning
          </Link>
        </div>
      </section>
    </main>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="grid grid-cols-[0.7fr_1.3fr] gap-6 border-b border-neutral-300 py-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400">
        {label}
      </p>

      <p className="text-right text-base">{value}</p>
    </div>
  );
}