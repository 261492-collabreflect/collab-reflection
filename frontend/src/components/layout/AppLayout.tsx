import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/", label: "หน้าแรก", end: true },
  { to: "/admin", label: "แอดมิน", end: false },
];

export default function AppLayout() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-card">
        <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3">
          <span className="font-semibold text-primary">Collab Reflection</span>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                isActive
                  ? "font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
