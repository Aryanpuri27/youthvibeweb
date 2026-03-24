import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  Navigate,
} from "react-router-dom";
import PublicNavBar from "./components/PublicNavBar";
import HeroSection from "./sections/HeroSection";
import { ScrollSmoother, ScrollTrigger } from "gsap/all";
import gsap from "gsap";
import MessageSection from "./sections/MessageSection";
import FlavorSection from "./sections/FlavorSection";
import { useGSAP } from "@gsap/react";
import NutritionSection from "./sections/NutritionSection";
import BenefitSection from "./sections/BenefitSection";
import TestimonialSection from "./sections/TestimonialSection";
import FooterSection from "./sections/FooterSection";
import RegistrationForm from "./components/RegistrationForm";
import Dashboard from "./components/Dashboard";
import AdminDashboard from "./components/AdminDashboard";
import LoginPage from "./components/LoginPage";
import ProtectedRoute from "./components/ProtectedRoute";
import PaymentCallbackPage from "./components/PaymentCallbackPage";
import useAuthStore from "./store/authStore";

// Manager components
// Manager portal (temporarily disabled)
// import ManagerAuthPage from "./components/ManagerAuthPage";
// import ManagerDashboard from "./components/ManagerDashboard";
// import TeamRegistrationForm from "./components/TeamRegistrationForm";

// Admin components
import AdminLayout from "./components/admin/AdminLayout";
import DashboardOverview from "./components/admin/DashboardOverview";
import TeamsManagement from "./components/admin/TeamsManagement";
import EventsManagement from "./components/admin/EventsManagement";
import PaymentsManagement from "./components/admin/PaymentsManagement";
import AnnouncementsManagement from "./components/admin/AnnouncementsManagement";
import GuidelinesManagement from "./components/admin/GuidelinesManagement";
import AdminSettings from "./components/admin/AdminSettings";
import ReportsAnalytics from "./components/admin/ReportsAnalytics";
import JudgesAndScores from "./components/admin/JudgesAndScores";
import JudgePortal from "./components/admin/JudgePortal";
import EventsPage from "./components/EventsPage";
import CompetitionDetailsPage from "./components/CompetitionDetailsPage";
import EventDetailsPage from "./components/EventDetailsPage";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

// Home Page Component
const HomePage = () => {
  useGSAP(() => {
    ScrollSmoother.create({
      smooth: 3,
      effects: true,
    });
  });

  return (
    <>
      <PublicNavBar variant="dark" animate={true} animationDelay={4.5} />
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <HeroSection />
          <MessageSection />
          <FlavorSection />
          <NutritionSection />

          <div>
            <BenefitSection />
            {/* <TestimonialSection /> */}
          </div>

          <FooterSection />
        </div>
      </div>
    </>
  );
};

// Registration Page Layout
const RegistrationPage = () => {
  return (
    <>
      <RegistrationNavBar />
      <RegistrationForm />
    </>
  );
};

// Dashboard Page Layout (Protected)
const DashboardPage = () => {
  return (
    <ProtectedRoute>
      <RegistrationNavBar />
      <Dashboard />
    </ProtectedRoute>
  );
};

// Admin Protected Route
const AdminProtectedRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated || user?.type !== "admin") {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

// Manager Protected Route (disabled while manager portal is commented out)
// const ManagerProtectedRoute = ({ children }) => {
//   const { isAuthenticated, user } = useAuthStore();
//
//   if (!isAuthenticated || user?.type !== "manager") {
//     return <Navigate to="/manager/login" replace />;
//   }
//
//   return children;
// };

// Admin Dashboard Page Layout - wrapped with AdminLayout
const AdminPageWrapper = () => {
  return (
    <AdminProtectedRoute>
      <AdminLayout />
    </AdminProtectedRoute>
  );
};

// Registration NavBar Component
const RegistrationNavBar = ({ isAdmin = false }) => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Registration now handled via Unstop; manager links commented out for reuse later
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-main-bg/95 backdrop-blur-sm border-b border-milk/10">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/images/yv.png"
              alt="YouthVibe"
              className="h-10 md:h-12"
            />
            <span className="hidden md:block text-milk font-bold text-xl uppercase tracking-tight">
              YouthVibe
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-3 md:gap-6">
            <Link
              to="/"
              className="text-milk/70 hover:text-milk font-bold text-sm uppercase tracking-wide transition-colors"
            >
              Home
            </Link>
            {/* Manager portal links disabled */}
            {/* {!isAdmin && (
              <>
                <Link
                  to="/manager/register"
                  className="text-milk/70 hover:text-milk font-bold text-sm uppercase tracking-wide transition-colors"
                >
                  Register
                </Link>
                <Link
                  to="/manager/dashboard"
                  className="text-milk/70 hover:text-milk font-bold text-sm uppercase tracking-wide transition-colors"
                >
                  Dashboard
                </Link>
              </>
            )} */}
            {!isAdmin && (
              <a
                href="https://unstop.com/college-fests/youthvibe-2026-lovely-professional-university-lpu-punjab-446710"
                target="_blank"
                rel="noreferrer"
                className="text-milk/70 hover:text-milk font-bold text-sm uppercase tracking-wide transition-colors"
              >
                Register on Unstop
              </a>
            )}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="hidden md:block text-milk/60 text-sm">
                  {user?.name || user?.email?.split("@")[0]}
                </span>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-red/80 text-white font-bold text-sm uppercase rounded-lg hover:bg-red transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : isAdmin ? (
              <button className="px-4 py-2 bg-red/80 text-white font-bold text-sm uppercase rounded-lg hover:bg-red transition-colors">
                Logout
              </button>
            ) : (
              <a
                href="https://unstop.com/college-fests/youthvibe-2026-lovely-professional-university-lpu-punjab-446710"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold text-sm uppercase rounded-lg hover:shadow-lg transition-all"
              >
                Register on Unstop
              </a>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route
            path="/events/:competitionId"
            element={<CompetitionDetailsPage />}
          />
          <Route
            path="/events/:competitionId/:eventId"
            element={<EventDetailsPage />}
          />

          {/* Legacy manager routes and manager portal temporarily disabled */}
          {/**
          <Route
            path="/register"
            element={<Navigate to="/manager/register" replace />}
          />
          <Route
            path="/login"
            element={<Navigate to="/manager/login" replace />}
          />
          <Route
            path="/dashboard"
            element={<Navigate to="/manager/dashboard" replace />}
          />

          <Route
            path="/manager/login"
            element={<ManagerAuthPage mode="login" />}
          />
          <Route
            path="/manager/register"
            element={<ManagerAuthPage mode="register" />}
          />
          <Route
            path="/manager/dashboard"
            element={
              <ManagerProtectedRoute>
                <ManagerDashboard />
              </ManagerProtectedRoute>
            }
          />
          <Route
            path="/manager/teams/new"
            element={
              <ManagerProtectedRoute>
                <TeamRegistrationForm />
              </ManagerProtectedRoute>
            }
          />
          <Route
            path="/manager/teams/:teamId"
            element={
              <ManagerProtectedRoute>
                <TeamRegistrationForm />
              </ManagerProtectedRoute>
            }
          />
          */}

          {/* Admin Routes */}
          <Route path="/admin/login" element={<LoginPage isAdmin />} />
          <Route path="/admin" element={<AdminPageWrapper />}>
            <Route index element={<DashboardOverview />} />
            <Route path="teams" element={<TeamsManagement />} />
            <Route path="events" element={<EventsManagement />} />
            <Route path="payments" element={<PaymentsManagement />} />
            <Route path="announcements" element={<AnnouncementsManagement />} />
            <Route path="guidelines" element={<GuidelinesManagement />} />
            <Route path="judges" element={<JudgesAndScores />} />
            <Route path="judge-portal" element={<JudgePortal />} />
            <Route path="reports" element={<ReportsAnalytics />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          <Route path="/payment-callback" element={<PaymentCallbackPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
};

export default App;
