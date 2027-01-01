// app/forward100/intelligence/page.tsx
// Prepared for future intelligence research. This page performs no searches,
// database queries, OpenAI requests, or scheduled tasks.

type IntelligenceSource = {
  title: string;
  url: string;
};

type MarketSignal = {
  id: string;
  title: string;
  market: string;
  summary: string;
  sources: IntelligenceSource[];
};

type StrategicRecommendation = {
  id: string;
  title: string;
  description: string;
};

type IntelligenceSnapshot = {
  generatedAt: string;
  briefing: string;
  signals: MarketSignal[];
  recommendations: StrategicRecommendation[];
};

// Future integration point: replace this function with an authenticated,
// organization-scoped read of a saved intelligence report. Research must run
// separately; never trigger a paid research request when the page is opened.
function loadIntelligenceSnapshot(): IntelligenceSnapshot | null {
  return null;
}

function formatReportDate(value: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Chicago",
  }).format(date);
}

function safeSourceUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (
      (url.protocol === "https:" || url.protocol === "http:") &&
      !url.username &&
      !url.password
    ) return url.href;
  } catch {
    // An invalid source URL is never rendered as a link.
  }

  return null;
}

export default function IntelligencePage() {
  const report = loadIntelligenceSnapshot();

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 md:text-4xl">
            Intelligence
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-500">
            Emerging markets, development activity and strategic opportunities.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-neutral-200 bg-white px-4 py-2 text-xs text-neutral-500">
          <span className={
            report
              ? "h-2 w-2 rounded-full bg-[#792b40]"
              : "h-2 w-2 rounded-full bg-neutral-400"
          } />
          {report ? "Latest saved briefing" : "Research not enabled"}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl bg-[#191919] p-7 text-white md:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h2 className="text-lg font-semibold tracking-tight">
            Executive Briefing
          </h2>
          {report && (
            <p className="text-xs text-neutral-400">
              {formatReportDate(report.generatedAt)}
            </p>
          )}
        </div>

        {report ? (
          <p className="mt-6 max-w-4xl whitespace-pre-line text-sm leading-relaxed text-neutral-300">
            {report.briefing}
          </p>
        ) : (
          <div className="py-10">
            <p className="text-lg font-medium text-neutral-200">
              No briefing available
            </p>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">
              Intelligence research is not active. Saved briefings will appear here when it is connected.
            </p>
          </div>
        )}
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <div className="border-b border-neutral-100 p-6">
            <h2 className="text-lg font-semibold text-neutral-900">
              Market Signals
            </h2>
          </div>

          {report?.signals.length ? (
            <div className="divide-y divide-neutral-100">
              {report.signals.map((signal) => (
                <article key={signal.id} className="p-6">
                  <p className="text-xs font-semibold text-[#792b40]">
                    {signal.market}
                  </p>
                  <h3 className="mt-2 text-base font-semibold text-neutral-900">
                    {signal.title}
                  </h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-600">
                    {signal.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                    {signal.sources.map((source, index) => {
                      const href = safeSourceUrl(source.url);
                      return href ? (
                        <a
                          key={href + index}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-[#792b40] underline underline-offset-2"
                        >
                          {source.title}
                        </a>
                      ) : null;
                    })}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="px-6 py-12 text-center text-sm text-neutral-500">
              No market signals recorded.
            </p>
          )}
        </section>

        <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <div className="border-b border-neutral-100 p-6">
            <h2 className="text-lg font-semibold text-neutral-900">
              Strategic Recommendations
            </h2>
          </div>

          {report?.recommendations.length ? (
            <div className="divide-y divide-neutral-100">
              {report.recommendations.map((recommendation) => (
                <article key={recommendation.id} className="p-6">
                  <h3 className="text-base font-semibold text-neutral-900">
                    {recommendation.title}
                  </h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-600">
                    {recommendation.description}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="px-6 py-12 text-center text-sm text-neutral-500">
              No recommendations available.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}