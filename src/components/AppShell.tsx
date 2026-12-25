import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { usePomodoroTicker } from "../lib/usePomodoroTicker";
import Sidebar from "./Sidebar";

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);
  usePomodoroTicker();

  // On a phone the sidebar covers the page, so close it once a page is picked.
  const { key } = useLocation();
  useEffect(() => {
    if (window.innerWidth < 768) setSidebarOpen(false);
  }, [key]);

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-[52px] shrink-0 items-center gap-3 bg-header px-4">
        <button
          type="button"
          onClick={() => setSidebarOpen((o) => !o)}
          aria-label="Toggle sidebar"
          className="flex items-center justify-center text-white pointer-coarse:-ml-2"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <path d="M10 4v16" />
          </svg>
        </button>
        <span className="text-[28px] font-bold leading-none text-white">Houra</span>
      </header>
      <div className="relative flex min-h-0 flex-1">
        {sidebarOpen && (
          <>
            <div
              data-testid="sidebar-backdrop"
              aria-hidden="true"
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 z-20 bg-black/30 md:hidden"
            />
            <div className="absolute inset-y-0 left-0 z-30 flex overflow-y-auto shadow-xl md:static md:z-auto md:shadow-none">
              <Sidebar />
            </div>
          </>
        )}
        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
