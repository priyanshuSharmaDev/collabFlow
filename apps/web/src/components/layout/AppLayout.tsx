import { FileText, Home, Settings, Share2, Star, Trash2, Clock, LayoutTemplate } from "lucide-react";
import { NavLink, Outlet } from "react-router";

const nav = [
  { to: "/documents", label: "My Documents", icon: Home },
  { to: "/shared", label: "Shared With Me", icon: Share2 },
  { to: "/recent", label: "Recent", icon: Clock },
  { to: "/starred", label: "Starred", icon: Star },
  { to: "/trash", label: "Trash", icon: Trash2 },
  { to: "/templates", label: "Templates", icon: LayoutTemplate },
  { to: "/settings", label: "Settings", icon: Settings }
];

export function AppLayout() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-slate-950 text-white md:block">
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
          <FileText className="h-6 w-6 text-blue-300" />
          <span className="text-lg font-semibold">CollabFlow</span>
        </div>
        <nav className="space-y-1 p-3">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm ${isActive ? "bg-white/12 text-white" : "text-slate-300 hover:bg-white/8 hover:text-white"}`}>
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="md:pl-64">
        <Outlet />
      </main>
    </div>
  );
}
