import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../App";
import {
  LayoutDashboard,
  FileText,
  Calendar,
  AlertTriangle,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Shield,
  FolderOpen
} from "lucide-react";

const Sidebar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: FileText, label: "Transactions", path: "/transactions" },
    { icon: FolderOpen, label: "Documents", path: "/documents" },
    { icon: Calendar, label: "Deadlines", path: "/deadlines" },
    { icon: AlertTriangle, label: "Risk Radar", path: "/risk-radar" },
    { icon: Users, label: "Stakeholders", path: "/stakeholders" },
    { icon: BarChart3, label: "Analytics", path: "/analytics" },
    { icon: Settings, label: "Settings", path: "/settings" },
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-obsidian border-r border-execution flex flex-col z-40">
      {/* Logo */}
      <div className="p-6 border-b border-execution">
        <NavLink to="/dashboard" className="flex items-center gap-3" data-testid="sidebar-logo">
          <Shield className="w-8 h-8 text-ingenuity" />
          <span className="font-heading font-bold text-lg tracking-tight">TC SENTINEL</span>
        </NavLink>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? "bg-ingenuity/10 text-ingenuity border-l-2 border-ingenuity"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`
            }
            data-testid={`sidebar-${item.label.toLowerCase().replace(" ", "-")}`}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-execution">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-execution flex items-center justify-center">
            {user?.picture ? (
              <img src={user.picture} alt={user.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              <span className="text-ingenuity font-bold">{user?.name?.charAt(0) || "U"}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{user?.name || "User"}</p>
            <p className="text-xs text-gray-500 truncate font-mono">{user?.role || "agent"}</p>
          </div>
        </div>
        
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
          data-testid="sidebar-logout"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
