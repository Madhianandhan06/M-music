"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, LayoutDashboard, Menu, Music2, Search } from "lucide-react";

export default function AppTopbar({ onOpenMenu }: { onOpenMenu?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAdmin = pathname === "/admin";

  return (
    <header className="fixed inset-x-0 top-0 z-[55] h-16 border-b border-white/[0.06] bg-[#090909]/90 backdrop-blur-xl lg:left-[248px]">
      <div className="flex h-full items-center justify-between gap-3 px-4 md:px-8 lg:px-10">
        <div className="flex min-w-0 items-center gap-2">
          {onOpenMenu && (
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={onOpenMenu}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-white/[0.035] text-zinc-300 hover:bg-white/[0.07] hover:text-white lg:hidden"
            >
              <Menu size={17} />
            </button>
          )}
          <Link href="/" className="mr-2 flex min-w-0 items-center gap-2 lg:hidden">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-black">
              <Music2 size={16} />
            </span>
            <span className="truncate font-semibold">M Music</span>
          </Link>
          <button
            type="button"
            aria-label="Go back"
            onClick={() => router.back()}
            className="hidden h-8 w-8 place-items-center rounded-full bg-black/50 text-zinc-400 hover:text-white lg:grid"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="Go forward"
            onClick={() => router.forward()}
            className="hidden h-8 w-8 place-items-center rounded-full bg-black/50 text-zinc-400 hover:text-white lg:grid"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/search"
            aria-label="Search"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.08] bg-white/[0.035] text-zinc-400 hover:bg-white/[0.07] hover:text-white lg:hidden"
          >
            <Search size={16} />
          </Link>
          <Link
            href={isAdmin ? "/" : "/admin"}
            className="flex h-9 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.035] px-3 text-xs font-semibold text-zinc-300 hover:bg-white/[0.07] hover:text-white"
          >
            <LayoutDashboard size={15} />
            <span>{isAdmin ? "Music app" : "Admin"}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
