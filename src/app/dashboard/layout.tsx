"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, FolderKanban, FileText, Bell, Gift, User, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard",               label: "Overview",      icon: LayoutDashboard, exact: true },
  { href: "/dashboard/projects",      label: "Projects",      icon: FolderKanban },
  { href: "/dashboard/invoices",      label: "Invoices",      icon: FileText },
  { href: "/dashboard/referrals",     label: "Referrals",     icon: Gift },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/profile",       label: "Profile",       icon: User },
];

export default function ClientDashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    try { await fetch("/api/portal/logout", { method: "POST" }); } catch { /* ignore */ }
    router.push("/portal/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-white">
      <aside className="lg:fixed lg:inset-y-0 lg:left-0 lg:w-60 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#07070f] flex lg:flex-col">
        <Link href="/" className="flex items-center gap-2.5 px-4 lg:px-5 h-14 lg:h-16 lg:border-b border-white/10 shrink-0">
          <Image src="/images/logo-mark.svg" alt="The Web Start" width={32} height={32} />
          <span className="hidden lg:flex flex-col leading-tight">
            <span className="font-display font-bold text-white">The Web Start</span>
            <span className="text-xs text-gray-400">Client Portal</span>
          </span>
        </Link>
        <nav className="flex lg:flex-col gap-1 p-2 lg:p-3 overflow-x-auto flex-1 min-w-0">
          {NAV.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm whitespace-nowrap transition-colors",
                  active ? "bg-purple-500/15 text-white" : "text-gray-400 hover:text-white hover:bg-white/5"
                )}>
                <Icon className="w-4 h-4" /> {label}
              </Link>
            );
          })}
        </nav>
        <button onClick={logout}
          className="flex items-center gap-2.5 px-4 lg:px-5 lg:h-14 text-sm text-gray-400 hover:text-red-400 lg:border-t border-white/10 transition-colors">
          <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Logout</span>
        </button>
      </aside>
      <main className="lg:pl-60 bg-white text-gray-900 min-h-screen">{children}</main>
    </div>
  );
}
