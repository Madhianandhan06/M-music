"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Library, Plus, Search, House } from "lucide-react";

const primaryLinks = [
  { href: "/", label: "Home", icon: House },
  { href: "/search", label: "Search", icon: Search },
  { href: "/library", label: "Library", icon: Library },
  { href: "/create", label: "Create", icon: Plus },
];

export default function MobileNavigation() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 grid h-14 grid-cols-4 items-center border-t border-white/[0.07] bg-[#0b0b0c]/95 px-2 backdrop-blur-xl lg:hidden">
      {primaryLinks.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-1 rounded-md py-1 text-[10px] font-medium ${active ? "text-accent" : "text-zinc-500"}`}
          >
            <Icon size={18} fill={active && href === "/" ? "currentColor" : "none"} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
