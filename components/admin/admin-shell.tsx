"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, Files, Image, LayoutDashboard, LogOut, Settings, MessageSquare, BarChart2 } from "lucide-react";
import type { ReactNode } from "react";

const navItems = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/pages", label: "Pages", icon: Files },
  { href: "/admin/gallery", label: "Gallery", icon: Image },
  { href: "/admin/forms", label: "Form submissions", icon: MessageSquare },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart2 },
  { href: "/admin/settings", label: "Site settings", icon: Settings },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin");
    router.refresh();
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/admin/dashboard">
          <span className="brand__mark">BPI</span>
          <span>
            <strong>Studio</strong>
            <small>Control room</small>
          </span>
        </Link>

        <nav className="admin-nav" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link className={active ? "active" : ""} href={item.href} key={item.href}>
                <Icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar__actions">
          <Link href="/" target="_blank">
            <ExternalLink size={15} />
            View live site
          </Link>
          <button type="button" onClick={logout}>
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="status-dot" />
            <span>Studio control room</span>
          </div>
          <span>Changes save when you press save · Images publish instantly after upload</span>
        </header>
        <div className="admin-content">{children}</div>
      </section>
    </div>
  );
}
