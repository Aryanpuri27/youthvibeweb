import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import useAuthStore from "../store/authStore";

const NAV_LINKS = [
  { path: "/", label: "Home" },
  { path: "/#events", label: "Events" },
  { path: "/#about", label: "About" },
  { path: "/manager/register", label: "Register" },
  { path: "/manager/dashboard", label: "Dashboard" },
];

const NavBar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  // GSAP animations
  useGSAP(() => {
    gsap.fromTo(
      ".nav-container",
      { y: -100, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, delay: 4.5, ease: "power3.out" },
    );
  }, []);

  // Mobile menu animation
  useGSAP(() => {
    if (isMobileMenuOpen) {
      gsap.to(".mobile-overlay", {
        opacity: 1,
        duration: 0.3,
        ease: "power2.out",
      });
      gsap.to(".mobile-menu-panel", {
        x: 0,
        duration: 0.4,
        ease: "power3.out",
      });
      gsap.fromTo(
        ".mobile-menu-item",
        { x: 30, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          stagger: 0.08,
          duration: 0.4,
          delay: 0.2,
          ease: "power2.out",
        },
      );
    } else {
      gsap.to(".mobile-overlay", {
        opacity: 0,
        duration: 0.3,
        ease: "power2.in",
      });
      gsap.to(".mobile-menu-panel", {
        x: "100%",
        duration: 0.3,
        ease: "power3.in",
      });
    }
  }, [isMobileMenuOpen]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleNavClick = (path) => {
    if (path.includes("#")) {
      const sectionId = path.split("#")[1];
      if (location.pathname === "/") {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      } else {
        navigate("/");
        setTimeout(() => {
          const element = document.getElementById(sectionId);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }, 500);
      }
    }
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    if (path.includes("#")) return false;
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <nav
        className={`nav-container fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled ? "py-2" : "py-4"
        }`}
      >
        {/* Background with blur */}
        <div
          className={`absolute inset-0 transition-all duration-500 ${
            isScrolled
              ? "bg-[#0a0a0a]/90 backdrop-blur-xl"
              : "bg-gradient-to-b from-black/50 to-transparent"
          }`}
        />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-3 group z-10"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <img
                src="/images/yv.png"
                alt="YouthVibe"
                className={`transition-all duration-300 group-hover:scale-105 ${
                  isScrolled ? "h-9" : "h-11"
                }`}
              />
            </Link>

            {/* Desktop Navigation - Center */}
            <div className="hidden lg:flex items-center">
              <div className="flex items-center bg-white/5 backdrop-blur-sm rounded-full px-2 py-1.5 border border-white/10">
                {NAV_LINKS.map((link) => (
                  <div key={link.path}>
                    {link.path.includes("#") ? (
                      <button
                        onClick={() => handleNavClick(link.path)}
                        className="relative px-5 py-2 text-[13px] font-semibold uppercase tracking-wider transition-all duration-300 text-white/70 hover:text-white rounded-full hover:bg-white/10"
                      >
                        {link.label}
                      </button>
                    ) : (
                      <Link
                        to={link.path}
                        className={`relative px-5 py-2 text-[13px] font-semibold uppercase tracking-wider transition-all duration-300 rounded-full ${
                          isActive(link.path)
                            ? "text-[#0a0a0a] bg-white"
                            : "text-white/70 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        {link.label}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Auth Section - Right */}
            <div className="hidden lg:flex items-center gap-3 z-10">
              {isAuthenticated ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full border border-white/10">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#e3a458] to-[#b8763a] flex items-center justify-center text-white text-sm font-bold shadow-lg">
                      {user?.email?.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-white/90 text-sm font-medium max-w-[100px] truncate">
                      {user?.email?.split("@")[0]}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2.5 bg-[#dc2626]/20 text-[#ef4444] font-semibold text-xs uppercase tracking-wider rounded-full hover:bg-[#dc2626]/30 transition-all duration-300 border border-[#dc2626]/30"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="group relative px-6 py-2.5 bg-gradient-to-r from-[#e3a458] to-[#b8763a] text-white font-semibold text-sm uppercase tracking-wider rounded-full overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-[#e3a458]/25"
                >
                  <span className="relative z-10">Login</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-[#b8763a] to-[#e3a458] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </Link>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden relative z-10 w-10 h-10 flex flex-col items-center justify-center gap-1.5"
              aria-label="Toggle menu"
            >
              <span
                className={`block w-6 h-[2px] bg-white transition-all duration-300 origin-center ${
                  isMobileMenuOpen ? "rotate-45 translate-y-[7px]" : ""
                }`}
              />
              <span
                className={`block w-6 h-[2px] bg-white transition-all duration-300 ${
                  isMobileMenuOpen ? "opacity-0 scale-0" : ""
                }`}
              />
              <span
                className={`block w-6 h-[2px] bg-white transition-all duration-300 origin-center ${
                  isMobileMenuOpen ? "-rotate-45 -translate-y-[7px]" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`mobile-overlay fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden ${
          isMobileMenuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        style={{ opacity: 0 }}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      {/* Mobile Menu Panel */}
      <div
        className="mobile-menu-panel fixed top-0 right-0 bottom-0 w-[280px] z-50 bg-[#0a0a0a] border-l border-white/10 lg:hidden"
        style={{ transform: "translateX(100%)" }}
      >
        <div className="flex flex-col h-full pt-20 pb-8 px-6">
          {/* Navigation Links */}
          <div className="flex-1 space-y-1">
            {NAV_LINKS.map((link) => (
              <div key={link.path} className="mobile-menu-item">
                {link.path.includes("#") ? (
                  <button
                    onClick={() => handleNavClick(link.path)}
                    className="w-full flex items-center px-4 py-3.5 text-white/70 hover:text-white text-base font-semibold uppercase tracking-wide transition-all duration-300 hover:bg-white/5 rounded-xl"
                  >
                    {link.label}
                  </button>
                ) : (
                  <Link
                    to={link.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center px-4 py-3.5 text-base font-semibold uppercase tracking-wide transition-all duration-300 rounded-xl ${
                      isActive(link.path)
                        ? "text-[#0a0a0a] bg-white"
                        : "text-white/70 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {link.label}
                  </Link>
                )}
              </div>
            ))}
          </div>

          {/* Mobile Auth Section */}
          <div className="mobile-menu-item pt-6 border-t border-white/10">
            {isAuthenticated ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 px-4 py-3 bg-white/5 rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#e3a458] to-[#b8763a] flex items-center justify-center text-white font-bold shadow-lg">
                    {user?.email?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">
                      {user?.email?.split("@")[0]}
                    </p>
                    <p className="text-white/50 text-xs truncate">
                      {user?.email}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full py-3.5 bg-[#dc2626]/20 text-[#ef4444] font-semibold text-sm uppercase tracking-wider rounded-xl hover:bg-[#dc2626]/30 transition-all duration-300 border border-[#dc2626]/30"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full py-3.5 bg-gradient-to-r from-[#e3a458] to-[#b8763a] text-white font-semibold text-sm uppercase tracking-wider rounded-xl text-center"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default NavBar;
