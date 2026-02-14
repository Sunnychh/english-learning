"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import XPDisplay from "./XPDisplay";
import StreakBadge from "./StreakBadge";

const navItems = [
  { href: "/", label: "首页" },
  { href: "/wordlists", label: "词表" },
  { href: "/mistakes", label: "错题本" },
  { href: "/daily-review", label: "复习" },
  { href: "/settings", label: "设置" },
];

export default function NavBar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (session) {
      fetch("/api/user/profile")
        .then((r) => r.json())
        .then((d) => {
          setXp(d.xp ?? 0);
          setStreak(d.streakDays ?? 0);
        })
        .catch(() => {});
    }
  }, [session]);

  if (!session) return null;

  return (
    <nav className="hidden md:flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
      <Link href="/" className="text-xl font-bold text-[#58CC02]">
        英语学习
      </Link>
      <div className="flex items-center gap-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[#58CC02]/10 text-[#58CC02]"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
      <div className="flex items-center gap-4">
        <StreakBadge days={streak} />
        <XPDisplay xp={xp} />
        <span className="text-sm text-gray-500">
          {session.user?.name || session.user?.email}
        </span>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="rounded-lg px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100"
        >
          退出
        </button>
      </div>
    </nav>
  );
}
