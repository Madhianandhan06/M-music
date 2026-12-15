"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Album, Compass, Heart, History, Home, Library, Music2, Plus, Search, Settings2, Users, X } from "lucide-react";

const primaryLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/library", label: "Your Library", icon: Library },
  { href: "/create", label: "Create", icon: Plus },
];

const secondaryLinks = [
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/albums", label: "Albums", icon: Album },
  { href: "/artists", label: "Artists", icon: Users },
  { href: "/favorites", label: "Favorites", icon: Heart },
  { href: "/recent", label: "Recently Played", icon: History },
];

function SidebarContent({ pathname, onClose }: { pathname: string; onClose?: () => void }) {
  return (
    <>
      <div className="mb-4 flex shrink-0 items-center justify-between px-3">
        <Link href="/" onClick={onClose} className="flex items-center gap-3 text-[19px] font-bold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-black shadow-[0_0_24px_rgba(30,215,96,.18)]">
            <Music2 size={18} />
          </span>
          M Music
        </Link>
        {onClose && (
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full text-zinc-400 hover:bg-white/[0.06] hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">Main</p>
      <nav className="space-y-0.5">
        {primaryLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            className={`group flex items-center gap-3 rounded-md px-3 py-[7px] text-[13px] font-medium transition ${
              pathname === href ? "bg-[#242426] text-white" : "text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200"
            }`}
          >
            <Icon size={17} strokeWidth={pathname === href ? 2.4 : 2} className={pathname === href ? "text-accent" : "group-hover:text-zinc-200"} />
            {label}
          </Link>
        ))}
      </nav>

      <p className="mb-1 mt-3.5 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">Explore</p>
      <nav className="space-y-0.5">
        {secondaryLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            className={`group flex items-center gap-3 rounded-md px-3 py-[7px] text-[13px] font-medium transition ${
              pathname === href ? "bg-[#242426] text-white" : "text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200"
            }`}
          >
            <Icon size={17} strokeWidth={pathname === href ? 2.4 : 2} className={pathname === href ? "text-accent" : "group-hover:text-zinc-200"} />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto shrink-0 pt-3">
        <div className="rounded-lg border border-white/[0.06] bg-[#151517] p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
            <Settings2 size={15} className="shrink-0 text-accent" />
            Your workspace
          </div>
          <p className="mt-1.5 text-[11px] leading-4 text-zinc-500">Private cloud library</p>
          <Link
            href="/admin"
            onClick={onClose}
            className="mt-2.5 flex items-center justify-between text-xs font-semibold text-zinc-300 hover:text-accent"
          >
            Admin dashboard <span>→</span>
          </Link>
        </div>
      </div>
    </>
  );
}

export default function Sidebar({
  open = false,
  onClose,
}: {
  open?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  return (
    <>
      <aside className="fixed bottom-[84px] left-0 top-0 z-40 hidden w-[248px] flex-col overflow-y-auto border-r border-white/[0.06] bg-[#0b0b0c] px-3 py-3 lg:flex">
        <SidebarContent pathname={pathname} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="fixed inset-y-0 left-0 z-[75] flex w-[264px] max-w-[82vw] flex-col overflow-y-auto border-r border-white/[0.08] bg-[#0b0b0c] px-3 py-4 shadow-2xl">
            <SidebarContent pathname={pathname} onClose={onClose} />
          </aside>
        </div>
      )}
    </>
  );
}
