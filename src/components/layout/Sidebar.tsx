import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  {
    path: "/",
    label: "Beranda",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M3 12L12 3L21 12" />
        <path d="M5 10V20H19V10" />
        <rect x="9" y="14" width="6" height="6" />
      </svg>
    ),
  },
  {
    path: "/marketplace",
    label: "Pasar",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    path: "/mint",
    label: "Mint",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8V16" />
        <path d="M8 12H16" />
      </svg>
    ),
  },
  {
    path: "/staking",
    label: "Staking",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M12 2L2 7L12 12L22 7L12 2Z" />
        <path d="M2 17L12 22L22 17" />
        <path d="M2 12L12 17L22 12" />
      </svg>
    ),
  },
  {
    path: "/community",
    label: "Komunitas",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="9" cy="7" r="4" />
        <path d="M3 21V17C3 15 5 13 9 13" />
        <circle cx="17" cy="10" r="3" />
        <path d="M14 21V18C14 16.5 15.5 15 17 15C18.5 15 21 16.5 21 18V21" />
      </svg>
    ),
  },
  {
    path: "/ai",
    label: "AI",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2V5" />
        <path d="M12 19V22" />
        <path d="M2 12H5" />
        <path d="M19 12H22" />
        <path d="M4.93 4.93L7.05 7.05" />
        <path d="M16.95 16.95L19.07 19.07" />
        <path d="M4.93 19.07L7.05 16.95" />
        <path d="M16.95 7.05L19.07 4.93" />
      </svg>
    ),
  },
  {
    path: "/dashboard",
    label: "Dashboard",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <rect x="3" y="3" width="18" height="18" />
        <path d="M3 9H21" />
        <path d="M9 21V9" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const { user, profile, signOut } = useAuth();

  return (
    <nav className="fixed left-0 top-0 h-full w-16 hover:w-52 bg-sidebar border-r border-border z-50 flex flex-col transition-all duration-0 group overflow-hidden">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-3 p-4 h-16 border-b border-border">
        <div className="w-8 h-8 min-w-[2rem] bg-primary flex items-center justify-center">
          <span className="font-display text-primary-foreground text-xs">T</span>
        </div>
        <span className="font-display text-sm text-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-0 whitespace-nowrap">
          TANAH NFT
        </span>
      </Link>

      {/* Nav Items */}
      <div className="flex-1 flex flex-col gap-1 p-2 mt-4">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onMouseEnter={() => setHoveredItem(item.path)}
              onMouseLeave={() => setHoveredItem(null)}
              className={`relative flex items-center gap-3 px-3 py-3 transition-colors duration-0 ${
                isActive
                  ? "text-primary bg-sidebar-accent"
                  : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-primary" />
              )}
              <div className="min-w-[1.5rem]">{item.icon}</div>
              <span className="font-display text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-0 whitespace-nowrap">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>

      {/* User/Auth section */}
      <div className="p-2 border-t border-border">
        {user ? (
          <>
            <Link to="/profile" className="flex items-center gap-3 px-3 py-3 text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-colors">
              <div className="w-6 h-6 min-w-[1.5rem] bg-primary flex items-center justify-center overflow-hidden">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="font-display text-[10px] text-primary-foreground">
                    {profile?.display_name?.[0]?.toUpperCase() || "?"}
                  </span>
                )}
              </div>
              <span className="font-body text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-0 whitespace-nowrap truncate">
                {profile?.display_name || "Profil"}
              </span>
            </Link>
            <button
              onClick={() => signOut()}
              className="flex items-center gap-3 px-3 py-2 text-muted-foreground hover:text-destructive w-full transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="min-w-[1.5rem]">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                <polyline points="16,17 21,12 16,7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span className="font-body text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-0 whitespace-nowrap">
                Keluar
              </span>
            </button>
          </>
        ) : (
          <Link to="/auth" className="flex items-center gap-3 px-3 py-3 text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-colors">
            <div className="w-6 h-6 min-w-[1.5rem] bg-accent flex items-center justify-center">
              <div className="w-2 h-2 bg-accent-foreground" />
            </div>
            <span className="font-body text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-0 whitespace-nowrap">
              Masuk
            </span>
          </Link>
        )}
      </div>
    </nav>
  );
}
