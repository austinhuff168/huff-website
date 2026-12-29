
import type { Metadata } from "next";
import Sidebar from "./components/Sidebar";

export const metadata: Metadata = {
  title: "Forward100 | Huff Construction",
  description: "Huff Construction Strategic Growth Initiative",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Forward100Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f4f5f7] text-[#20242b]">
      <Sidebar />

      <div className="min-h-screen lg:ml-[270px]">
        <header className="flex h-[76px] items-center justify-between border-b border-neutral-200 bg-white pl-20 pr-6 lg:px-9">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
              Forward100
            </p>
            <p className="mt-1 text-sm font-medium">
              Leadership Workspace
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-xs text-neutral-500 sm:block">
              2027 Workspace
            </span>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#792b40] text-xs font-semibold text-white">
              HC
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1800px] p-5 md:p-8 lg:p-10">
          {children}
        </main>

        <footer className="flex flex-wrap justify-between gap-3 border-t border-neutral-200 px-8 py-5 text-[11px] text-neutral-400">
          <span>HUFF CONSTRUCTION / FORWARD100</span>
          <span>Identify. Pursue. Grow.</span>
        </footer>
      </div>
    </div>
  );
}
