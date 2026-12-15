"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import AppTopbar from "./AppTopbar";
import MobileNavigation from "./MobileNavigation";
import MusicPlayer from "./MusicPlayer";
import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <>
      <Sidebar open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <AppTopbar onOpenMenu={() => setMobileMenuOpen(true)} />
      <MobileNavigation />
      <main className="relative isolate min-h-dvh min-w-0 overflow-x-hidden pt-16 pb-[144px] md:pb-[156px] lg:ml-[248px] lg:pb-[104px]">
        {children}
      </main>
      <MusicPlayer />
    </>
  );
}
