// Public Navigation Bar - Shared across all non-dashboard routes
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import useAuthStore from "../store/authStore";

const NAV_LINKS = [
  { path: "/", label: "Home" },
  { path: "/events", label: "Events" },
];

const PublicNavBar = ({
  variant = "dark", // "dark" for dark pages (home), "light" for light pages (events)
  animate = true, // Enable/disable entry animation
  animationDelay = 0, // Delay for animation (home has longer delay due to hero)
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();

  const isLight = variant === "light";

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

  // GSAP entry animation
  useGSAP(() => {
    if (animate) {
      gsap.fromTo(
        ".public-nav-container",
        { y: -100, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          delay: animationDelay,
          ease: "power3.out",
        },
      );
    }
  }, [animate, animationDelay]);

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

  // Colors based on variant
  const colors = isLight
    ? {
        bg: isScrolled ? "bg-milk/95" : "bg-transparent",
        bgGradient: isScrolled
          ? ""
          : "bg-gradient-to-b from-milk/50 to-transparent",
        text: "text-dark-brown",
        textMuted: "text-dark-brown/60",
        textHover: "hover:text-dark-brown",
        border: "border-dark-brown/10",
        pillBg: "bg-dark-brown/5",
        pillBorder: "border-dark-brown/10",
        activeItem: "text-milk bg-dark-brown",
        hoverItem:
          "text-dark-brown/70 hover:text-dark-brown hover:bg-dark-brown/5",
        hamburger: "bg-dark-brown",
        mobilePanelBg: "bg-milk",
        mobilePanelBorder: "border-dark-brown/10",
        mobileActiveItem: "text-milk bg-dark-brown",
        mobileHoverItem:
          "text-dark-brown/70 hover:text-dark-brown hover:bg-dark-brown/5",
        userBg: "bg-dark-brown/10",
        logoutBg:
          "bg-red-500/10 text-red-600 border-red-500/20 hover:bg-red-500/20",
        loginBg: "bg-dark-brown text-milk hover:bg-mid-brown",
      }
    : {
        bg: isScrolled ? "bg-[#0a0a0a]/90 backdrop-blur-xl" : "bg-transparent",
        bgGradient: isScrolled
          ? ""
          : "bg-gradient-to-b from-black/50 to-transparent",
        text: "text-white",
        textMuted: "text-white/70",
        textHover: "hover:text-white",
        border: "border-white/10",
        pillBg: "bg-white/5 backdrop-blur-sm",
        pillBorder: "border-white/10",
        activeItem: "text-[#0a0a0a] bg-white",
        hoverItem: "text-white/70 hover:text-white hover:bg-white/10",
        hamburger: "bg-white",
        mobilePanelBg: "bg-[#0a0a0a]",
        mobilePanelBorder: "border-white/10",
        mobileActiveItem: "text-[#0a0a0a] bg-white",
        mobileHoverItem: "text-white/70 hover:text-white hover:bg-white/5",
        userBg: "bg-white/10",
        logoutBg:
          "bg-[#dc2626]/20 text-[#ef4444] border-[#dc2626]/30 hover:bg-[#dc2626]/30",
        loginBg:
          "bg-gradient-to-r from-[#e3a458] to-[#b8763a] text-white hover:shadow-lg hover:shadow-[#e3a458]/25",
      };

  return (
    <>
      <nav
        className={`public-nav-container fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled ? "py-2" : "py-4"
        }`}
        style={{ opacity: animate ? 0 : 1 }}
      >
        {/* Background with blur */}
        <div
          className={`absolute inset-0 transition-all duration-500 ${colors.bg} ${colors.bgGradient}`}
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
                src={isLight ? "/images/yv4.png" : "/images/yv.png"}
                alt="YouthVibe"
                className={`transition-all duration-300 group-hover:scale-105 ${
                  isScrolled ? "h-9" : "h-11"
                }`}
              />
            </Link>

            {/* Desktop Navigation - Center */}
            <div className="hidden lg:flex items-center">
              <div
                className={`flex items-center ${colors.pillBg} rounded-full px-2 py-1.5 border ${colors.pillBorder}`}
              >
                {NAV_LINKS.filter(
                  (link) => !link.authRequired || isAuthenticated,
                ).map((link) => (
                  <div key={link.path}>
                    {link.path.includes("#") ? (
                      <button
                        onClick={() => handleNavClick(link.path)}
                        className={`relative px-5 py-2 text-[13px] font-semibold uppercase tracking-wider transition-all duration-300 ${colors.hoverItem} rounded-full`}
                      >
                        {link.label}
                      </button>
                    ) : (
                      <Link
                        to={link.path}
                        className={`relative px-5 py-2 text-[13px] font-semibold uppercase tracking-wider transition-all duration-300 rounded-full ${
                          isActive(link.path)
                            ? colors.activeItem
                            : colors.hoverItem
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
              {/* Manager auth UI disabled; direct users to Unstop registration */}
              <a
                href="https://unstop.com/college-fests/youthvibe-2026-lovely-professional-university-lpu-punjab-446710"
                target="_blank"
                rel="noreferrer"
                className={`group relative px-6 py-2.5 ${colors.loginBg} font-semibold text-sm uppercase tracking-wider rounded-full overflow-hidden transition-all duration-300`}
              >
                <span className="relative z-10">Register on Unstop</span>
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden relative z-10 w-10 h-10 flex flex-col items-center justify-center gap-1.5"
              aria-label="Toggle menu"
            >
              <span
                className={`block w-6 h-[2px] ${colors.hamburger} transition-all duration-300 origin-center ${
                  isMobileMenuOpen ? "rotate-45 translate-y-[7px]" : ""
                }`}
              />
              <span
                className={`block w-6 h-[2px] ${colors.hamburger} transition-all duration-300 ${
                  isMobileMenuOpen ? "opacity-0 scale-0" : ""
                }`}
              />
              <span
                className={`block w-6 h-[2px] ${colors.hamburger} transition-all duration-300 origin-center ${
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
        className={`mobile-menu-panel fixed top-0 right-0 bottom-0 w-[280px] z-50 ${colors.mobilePanelBg} border-l ${colors.mobilePanelBorder} lg:hidden`}
        style={{ transform: "translateX(100%)" }}
      >
        <div className="flex flex-col h-full pt-20 pb-8 px-6">
          {/* Navigation Links */}
          <div className="flex-1 space-y-1">
            {NAV_LINKS.filter(
              (link) => !link.authRequired || isAuthenticated,
            ).map((link) => (
              <div key={link.path} className="mobile-menu-item">
                {link.path.includes("#") ? (
                  <button
                    onClick={() => handleNavClick(link.path)}
                    className={`w-full flex items-center px-4 py-3.5 ${colors.mobileHoverItem} text-base font-semibold uppercase tracking-wide transition-all duration-300 rounded-xl`}
                  >
                    {link.label}
                  </button>
                ) : (
                  <Link
                    to={link.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center px-4 py-3.5 text-base font-semibold uppercase tracking-wide transition-all duration-300 rounded-xl ${
                      isActive(link.path)
                        ? colors.mobileActiveItem
                        : colors.mobileHoverItem
                    }`}
                  >
                    {link.label}
                  </Link>
                )}
              </div>
            ))}
          </div>

          {/* Mobile Auth Section */}
          <div
            className={`mobile-menu-item pt-6 border-t ${colors.mobilePanelBorder}`}
          >
            {/* Manager auth UI disabled; direct users to Unstop registration */}
            <a
              href="https://unstop.com/college-fests/youthvibe-2026-lovely-professional-university-lpu-punjab-446710"
              target="_blank"
              rel="noreferrer"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block w-full py-3.5 ${colors.loginBg} font-semibold text-sm uppercase tracking-wider rounded-xl text-center`}
            >
              Register on Unstop
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default PublicNavBar;
