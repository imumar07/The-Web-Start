"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { m, AnimatePresence } from "framer-motion";
import { GradientText } from "@/components/ui/GradientText";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, FolderKanban, FileText, Bell, Gift, User, LogOut, Menu, X, ChevronRight, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { PORTAL_FEATURES } from "@/lib/portal-features";

const NAV = [
  { href: "/dashboard",               label: "Overview",      icon: LayoutDashboard, exact: true },
  { href: "/dashboard/projects",      label: "Projects",      icon: FolderKanban },
  { href: "/dashboard/requests",      label: "Requests",      icon: Send },
  { href: "/dashboard/invoices",      label: "Invoices",      icon: FileText },
  { href: "/dashboard/referrals",     label: "Referrals",     icon: Gift },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell, footer: true },
  { href: "/dashboard/profile",       label: "Profile",       icon: User, footer: true },
].filter(n =>
  (PORTAL_FEATURES.invoices || n.href !== "/dashboard/invoices") &&
  (PORTAL_FEATURES.requests || n.href !== "/dashboard/requests"));

export default function ClientDashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const logout = async () => {
    try { await fetch("/api/portal/logout", { method: "POST" }); } catch { /* ignore */ }
    router.push("/portal/login");
    router.refresh();
  };

  const drawerLink = ({ href, label, icon: Icon, exact }: (typeof NAV)[number]) => {
    const active = exact ? pathname === href : pathname.startsWith(href);
    return (
      <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
          active ? "text-white bg-purple-500/20 border border-purple-500/30" : "text-gray-500 hover:text-white hover:bg-white/5"
        )}>
        <Icon className={cn("w-4 h-4 flex-shrink-0", active && "text-purple-400")} />
        <span>{label}</span>
        {active && <ChevronRight className="w-3 h-3 ml-auto text-purple-400" />}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Phones and tablets: same menu pattern as the admin panel (top bar and slide-in drawer) */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 h-14 bg-[#08081a] border-b border-white/[0.06]">
        <Link href="/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-2">
          <Image src="/images/logo-mark.svg" alt="The Web Start" width={28} height={28} />
          <span className="font-display font-bold text-sm text-white">The Web <GradientText>Start</GradientText></span>
        </Link>
        <button onClick={() => setOpen(v => !v)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
          className="text-gray-400 hover:text-white p-2 -mr-2">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <m.div className="fixed inset-0 z-30 bg-black/60 lg:hidden"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)} />
            <m.div className="fixed left-0 top-14 bottom-0 z-40 w-64 flex flex-col bg-[#08081a] border-r border-white/[0.06] lg:hidden"
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}>
              <div className="flex items-center gap-3 px-4 py-5 border-b border-white/[0.06]">
                <Image src="/images/logo-mark.svg" alt="" width={32} height={32} />
                <span className="flex flex-col leading-tight">
                  <span className="font-display font-bold text-sm text-white">The Web <GradientText>Start</GradientText></span>
                  <span className="text-xs text-gray-400">Client Portal</span>
                </span>
              </div>
              <nav aria-label="Main" className="flex-1 overflow-y-auto overscroll-contain py-4 px-2 space-y-0.5">
                {NAV.filter(n => !n.footer).map(drawerLink)}
              </nav>
              <div className="border-t border-white/[0.06] p-3 space-y-1">
                {NAV.filter(n => n.footer).map(drawerLink)}
                <button onClick={logout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-500 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200">
                  <LogOut className="w-4 h-4 flex-shrink-0" /> <span>Sign Out</span>
                </button>
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>

      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-60 border-r border-white/10 bg-[#07070f]">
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
      <main className="lg:pl-60 pt-14 lg:pt-0 bg-white text-gray-900 min-h-screen">{children}</main>
    </div>
  );
}
