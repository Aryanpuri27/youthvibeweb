import { useState } from "react";
import { Link, useNavigate, Outlet, useLocation } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import { ADMIN_NAV_ITEMS } from "../../constants";

const AdminLayout = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Get current page from path
  const getCurrentPage = () => {
    const path =
      location.pathname.replace("/admin", "").replace("/", "") || "dashboard";
    return path;
  };

  return (
    <div className="min-h-screen bg-main-bg flex">
      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 bg-dark-brown transition-all duration-300 flex flex-col ${
          isSidebarCollapsed ? "w-20" : "w-64"
        } ${isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        {/* Logo */}
        <div className="p-4 border-b border-milk/10">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/images/yv.png"
              alt="YouthVibe"
              className="h-10 shrink-0"
            />
            {!isSidebarCollapsed && (
              <div className="flex flex-col">
                <span className="text-milk font-bold uppercase tracking-tight leading-none">
                  YouthVibe
                </span>
                <span className="text-milk/50 text-xs uppercase">Admin</span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {ADMIN_NAV_ITEMS.map((item) => {
            const isActive =
              getCurrentPage() === item.id ||
              (item.id === "dashboard" && getCurrentPage() === "");
            const linkPath =
              item.id === "dashboard" ? "/admin" : `/admin/${item.id}`;
            return (
              <Link
                key={item.id}
                to={linkPath}
                onClick={() => setIsMobileSidebarOpen(false)}
                className={`w-full flex items-center gap-3 px-4 py-3 transition-all duration-200 ${
                  isActive
                    ? "bg-light-brown/20 text-milk border-r-4 border-light-brown"
                    : "text-milk/60 hover:bg-milk/5 hover:text-milk"
                }`}
              >
                <span className="text-xl shrink-0">{item.icon}</span>
                {!isSidebarCollapsed && (
                  <span className="font-medium text-sm">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-milk/10">
          <div
            className={`flex items-center gap-3 ${isSidebarCollapsed ? "justify-center" : ""}`}
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-light-brown to-mid-brown flex items-center justify-center text-white font-bold shrink-0">
              {user?.name?.charAt(0) || "A"}
            </div>
            {!isSidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-milk font-medium text-sm truncate">
                  {user?.name || "Admin"}
                </p>
                <p className="text-milk/50 text-xs truncate">
                  {user?.role || "Organizer"}
                </p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className={`mt-3 w-full py-2 bg-red/20 text-red font-bold text-xs uppercase rounded-lg hover:bg-red/30 transition-colors ${
              isSidebarCollapsed ? "px-2" : "px-4"
            }`}
          >
            {isSidebarCollapsed ? "🚪" : "Logout"}
          </button>
        </div>

        {/* Collapse Button */}
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-light-brown rounded-full items-center justify-center text-white text-xs shadow-lg hover:bg-mid-brown transition-colors"
        >
          {isSidebarCollapsed ? "→" : "←"}
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="bg-main-bg/95 backdrop-blur-md border-b border-milk/10 px-4 lg:px-8 py-4 sticky top-0 z-30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="lg:hidden w-10 h-10 rounded-lg bg-milk/10 flex items-center justify-center text-milk"
              >
                ☰
              </button>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-milk uppercase tracking-tight">
                  {ADMIN_NAV_ITEMS.find((item) => item.id === getCurrentPage())
                    ?.label || "Dashboard"}
                </h1>
                <p className="text-milk/50 text-sm">
                  Manage YouthVibe 2026 registrations
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Quick Actions */}
              <button className="hidden md:flex items-center gap-2 px-4 py-2 bg-milk/10 text-milk rounded-lg hover:bg-milk/20 transition-colors">
                <span>🔔</span>
                <span className="w-2 h-2 bg-red rounded-full animate-pulse"></span>
              </button>
              <Link
                to="/"
                className="hidden md:flex items-center gap-2 px-4 py-2 bg-light-brown text-white font-bold text-sm uppercase rounded-lg hover:bg-mid-brown transition-colors"
              >
                <span>🌐</span>
                View Site
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
