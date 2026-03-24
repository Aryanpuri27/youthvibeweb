// Manager Dashboard - Professional design with YouthVibe color palette
import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import useAuthStore from "../store/authStore";
import {
  getManagerTeams,
  getPaymentSummary,
  submitTeam,
  getTeamPaymentUrl,
  getManagerAnnouncements,
} from "../services/api";

const COMPETITION_INFO = {
  music: { icon: "🎵", name: "Music", color: "#e3a458" },
  dance: { icon: "💃", name: "Dance", color: "#a02128" },
  technical: { icon: "💻", name: "Technical", color: "#4a90d9" },
  arts: { icon: "🎨", name: "Arts & Crafts", color: "#7cb342" },
  fashion: { icon: "👗", name: "Fashion", color: "#9c27b0" },
  gaming: { icon: "🎮", name: "Gaming", color: "#ff5722" },
  drama: { icon: "🎭", name: "Drama", color: "#795548" },
  sports: { icon: "🏆", name: "Sports", color: "#ffc107" },
};

const PRIORITY_STYLES = {
  LOW: { bg: "bg-gray-100", text: "text-gray-600", border: "border-gray-300" },
  NORMAL: { bg: "bg-blue-50", text: "text-blue-600", border: "border-blue-200" },
  HIGH: { bg: "bg-orange-50", text: "text-orange-600", border: "border-orange-300" },
  URGENT: { bg: "bg-red-50", text: "text-red", border: "border-red-300" },
};

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const { user, logout, isManager } = useAuthStore();
  const [teams, setTeams] = useState([]);
  const [paymentSummary, setPaymentSummary] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [guidelines, setGuidelines] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("teams");
  const [guidelineCategory, setGuidelineCategory] = useState("ALL");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [teamsRes, summaryRes, announcementsRes, guidelinesRes] = await Promise.all([
        getManagerTeams(),
        getPaymentSummary(),
        getManagerAnnouncements(null, "ANNOUNCEMENT"),
        getManagerAnnouncements(null, "GUIDELINE"),
      ]);
      setTeams(teamsRes.teams || []);
      setPaymentSummary(summaryRes.summary || null);
      setAnnouncements(announcementsRes.announcements || []);
      setGuidelines(guidelinesRes.announcements || []);
    } catch (error) {
      console.error("Failed to load data:", error);
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isManager()) {
      navigate("/manager/login", { replace: true });
      return;
    }
    loadData();
  }, [isManager, navigate, loadData]);

  // GSAP Animations
  useGSAP(() => {
    if (isLoading) return;

    gsap.fromTo(".dashboard-header", 
      { opacity: 0, y: -20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power2.out",
      }
    );

    gsap.fromTo(".stat-card", 
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.5,
        ease: "power2.out",
        delay: 0.2,
      }
    );

    gsap.fromTo(".team-card", 
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        stagger: 0.12,
        duration: 0.6,
        ease: "power2.out",
        delay: 0.4,
      }
    );
  }, [isLoading, activeTab]);

  const handleSubmitTeam = async (teamId) => {
    try {
      const result = await submitTeam(teamId);
      if (result.success) {
        toast.success("Team submitted successfully!");
        loadData();
      }
    } catch (error) {
      toast.error(error.message || "Failed to submit team");
    }
  };

  const handlePayment = async (teamId) => {
    try {
      const result = await getTeamPaymentUrl(teamId);
      if (result.paymentUrl) {
        window.open(result.paymentUrl, "_blank");
      }
    } catch (error) {
      toast.error(error.message || "Failed to get payment URL");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const getStatusStyle = (status) => {
    const styles = {
      DRAFT: {
        bg: "bg-dark-brown/10",
        text: "text-dark-brown",
        border: "border-dark-brown/20",
      },
      SUBMITTED: {
        bg: "bg-light-brown/20",
        text: "text-mid-brown",
        border: "border-light-brown",
      },
      PAID: {
        bg: "bg-green-100",
        text: "text-green-700",
        border: "border-green-300",
      },
      CANCELLED: {
        bg: "bg-red/10",
        text: "text-red",
        border: "border-red/30",
      },
    };
    return styles[status] || styles.DRAFT;
  };

  if (isLoading) {
    return (
      <section className="min-h-screen bg-milk">
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-light-brown border-t-dark-brown rounded-full animate-spin mx-auto mb-4" />
            <p className="text-dark-brown/60 font-paragraph">
              Loading dashboard...
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-milk">
      <Toaster position="top-right" />

      {/* Header */}
      <header className="dashboard-header bg-dark-brown sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Link to="/" className="flex items-center gap-3">
                <img src="/images/yv4.png" alt="YouthVibe" className="h-8" />
              </Link>
              <div className="hidden md:block h-6 w-px bg-milk/20" />
              <span className="hidden md:block text-milk/60 text-sm font-paragraph">
                Manager Dashboard
              </span>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-right hidden sm:block">
                <p className="text-milk font-medium text-sm">{user?.name}</p>
                <p className="text-milk/50 text-xs font-paragraph">
                  {user?.collegeName}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-milk/10 hover:bg-milk/20 text-milk rounded-lg transition-colors text-sm font-paragraph"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Welcome Section */}
        <div className="mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-mid-brown text-sm uppercase tracking-widest font-paragraph mb-2">
                Dashboard
              </p>
              <h1 className="text-4xl md:text-5xl font-bold text-dark-brown tracking-tight">
                Welcome, {user?.name?.split(" ")[0]}
              </h1>
              <p className="text-dark-brown/60 font-paragraph mt-2">
                Manage your teams and registrations for YouthVibe 2026
              </p>
            </div>
            <Link
              to="/manager/teams/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-dark-brown text-milk font-bold rounded-xl hover:bg-mid-brown transition-colors shadow-md hover:shadow-lg"
            >
              <span className="text-xl">+</span>
              <span>Create Team</span>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        {paymentSummary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <div className="stat-card bg-white rounded-2xl p-6 shadow-sm border border-dark-brown/5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-dark-brown/50 text-sm font-paragraph mb-1">
                    Total Teams
                  </p>
                  <p className="text-3xl font-bold text-dark-brown">
                    {paymentSummary.totalTeams}
                  </p>
                </div>
                <div className="w-12 h-12 bg-light-brown/20 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">🏆</span>
                </div>
              </div>
            </div>

            <div className="stat-card bg-white rounded-2xl p-6 shadow-sm border border-dark-brown/5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-dark-brown/50 text-sm font-paragraph mb-1">
                    Total Amount
                  </p>
                  <p className="text-3xl font-bold text-dark-brown">
                    ₹{paymentSummary.totalAmount}
                  </p>
                </div>
                <div className="w-12 h-12 bg-mid-brown/20 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">💰</span>
                </div>
              </div>
            </div>

            <div className="stat-card bg-white rounded-2xl p-6 shadow-sm border border-green-100 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-green-600/70 text-sm font-paragraph mb-1">
                    Paid
                  </p>
                  <p className="text-3xl font-bold text-green-600">
                    ₹{paymentSummary.paidAmount}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">✓</span>
                </div>
              </div>
            </div>

            <div className="stat-card bg-white rounded-2xl p-6 shadow-sm border border-yellow-100 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-yellow-600/70 text-sm font-paragraph mb-1">
                    Pending
                  </p>
                  <p className="text-3xl font-bold text-yellow-600">
                    ₹{paymentSummary.pendingAmount}
                  </p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">⏳</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-dark-brown/5 p-1 rounded-xl w-fit overflow-x-auto">
          <button
            onClick={() => setActiveTab("teams")}
            className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
              activeTab === "teams"
                ? "bg-dark-brown text-milk shadow-sm"
                : "text-dark-brown/60 hover:text-dark-brown"
            }`}
          >
            My Teams ({teams.length})
          </button>
          <button
            onClick={() => setActiveTab("payments")}
            className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
              activeTab === "payments"
                ? "bg-dark-brown text-milk shadow-sm"
                : "text-dark-brown/60 hover:text-dark-brown"
            }`}
          >
            Payments
          </button>
          <button
            onClick={() => setActiveTab("announcements")}
            className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === "announcements"
                ? "bg-dark-brown text-milk shadow-sm"
                : "text-dark-brown/60 hover:text-dark-brown"
            }`}
          >
            📢 Announcements
            {announcements.length > 0 && (
              <span className={`px-1.5 py-0.5 text-xs rounded-full ${
                activeTab === "announcements" ? "bg-milk/20 text-milk" : "bg-dark-brown/10 text-dark-brown"
              }`}>
                {announcements.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("guidelines")}
            className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === "guidelines"
                ? "bg-dark-brown text-milk shadow-sm"
                : "text-dark-brown/60 hover:text-dark-brown"
            }`}
          >
            📋 Guidelines
            {guidelines.length > 0 && (
              <span className={`px-1.5 py-0.5 text-xs rounded-full ${
                activeTab === "guidelines" ? "bg-milk/20 text-milk" : "bg-dark-brown/10 text-dark-brown"
              }`}>
                {guidelines.length}
              </span>
            )}
          </button>
        </div>

        {/* Teams List */}
        {activeTab === "teams" && (
          <div className="space-y-4">
            {teams.length === 0 ? (
              <div className="team-card bg-white rounded-2xl p-12 text-center shadow-sm border border-dark-brown/5">
                <div className="w-20 h-20 bg-light-brown/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">🎭</span>
                </div>
                <h3 className="text-2xl font-bold text-dark-brown mb-3">
                  No Teams Yet
                </h3>
                <p className="text-dark-brown/60 font-paragraph mb-8 max-w-md mx-auto">
                  Create your first team to start registering for competitions
                  at YouthVibe 2026
                </p>
                <Link
                  to="/manager/teams/new"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-dark-brown text-milk font-bold rounded-xl hover:bg-mid-brown transition-colors"
                >
                  <span>+</span>
                  Create Your First Team
                </Link>
              </div>
            ) : (
              teams.map((team) => {
                const statusStyle = getStatusStyle(team.status);
                return (
                  <div
                    key={team.id}
                    className="team-card bg-white rounded-2xl p-6 shadow-sm border border-dark-brown/5 hover:shadow-md transition-all"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                      {/* Team Info */}
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                          <h3 className="text-xl font-bold text-dark-brown">
                            {team.teamName}
                          </h3>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
                          >
                            {team.status}
                          </span>
                          {team.registrationCode && (
                            <span className="px-3 py-1 bg-dark-brown/5 text-dark-brown/70 rounded-full text-xs font-mono">
                              #{team.registrationCode}
                            </span>
                          )}
                        </div>

                        {/* Competitions */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {team.competitions?.map((comp) => (
                            <div
                              key={comp.id}
                              className="inline-flex items-center gap-2 px-3 py-1.5 bg-milk rounded-lg border border-dark-brown/10"
                            >
                              <span className="text-lg">
                                {COMPETITION_INFO[comp.competition]?.icon}
                              </span>
                              <span className="text-dark-brown/80 text-sm font-medium">
                                {COMPETITION_INFO[comp.competition]?.name}
                              </span>
                              <span
                                className={`text-xs font-bold ${
                                  comp.paymentStatus === "SUCCESS"
                                    ? "text-green-600"
                                    : "text-yellow-600"
                                }`}
                              >
                                ₹{comp.amount}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Team Stats */}
                        <div className="flex flex-wrap gap-6 text-sm font-paragraph text-dark-brown/60">
                          <span className="flex items-center gap-2">
                            <span>👥</span>
                            {team._count?.members || 0} members
                          </span>
                          <span className="flex items-center gap-2">
                            <span>🎯</span>
                            {team._count?.competitions || 0} competitions
                          </span>
                          <span className="flex items-center gap-2 text-dark-brown font-bold">
                            <span>💰</span>
                            Total: ₹{team.totalFees}
                          </span>
                          {team.pendingAmount > 0 && (
                            <span className="flex items-center gap-2 text-yellow-600 font-bold">
                              <span>⏳</span>
                              Pending: ₹{team.pendingAmount}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2 lg:flex-col lg:items-end">
                        <Link
                          to={`/manager/teams/${team.id}`}
                          className="px-4 py-2 bg-dark-brown/5 hover:bg-dark-brown/10 text-dark-brown rounded-lg transition-colors text-sm font-medium"
                        >
                          View / Edit
                        </Link>
                        {team.status === "DRAFT" && (
                          <button
                            onClick={() => handleSubmitTeam(team.id)}
                            className="px-4 py-2 bg-mid-brown hover:bg-dark-brown text-milk rounded-lg transition-colors text-sm font-bold"
                          >
                            Submit Team
                          </button>
                        )}
                        {team.status === "SUBMITTED" &&
                          team.pendingAmount > 0 && (
                            <button
                              onClick={() => handlePayment(team.id)}
                              className="px-4 py-2 bg-dark-brown text-milk font-bold rounded-lg hover:bg-mid-brown transition-colors text-sm"
                            >
                              Pay ₹{team.pendingAmount}
                            </button>
                          )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Payment Summary Tab */}
        {activeTab === "payments" && paymentSummary && (
          <div className="team-card bg-white rounded-2xl p-8 shadow-sm border border-dark-brown/5">
            <h3 className="text-xl font-bold text-dark-brown mb-6">
              Competition-wise Breakdown
            </h3>

            <div className="space-y-3">
              {Object.entries(paymentSummary.competitionBreakdown || {}).map(
                ([comp, data]) => (
                  <div
                    key={comp}
                    className="flex items-center justify-between p-4 bg-milk rounded-xl border border-dark-brown/5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                        <span className="text-2xl">
                          {COMPETITION_INFO[comp]?.icon}
                        </span>
                      </div>
                      <div>
                        <p className="text-dark-brown font-bold">
                          {COMPETITION_INFO[comp]?.name}
                        </p>
                        <p className="text-dark-brown/50 text-sm font-paragraph">
                          {data.count} registration(s)
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-dark-brown font-bold text-lg">
                        ₹{data.amount}
                      </p>
                      <p className="text-green-600 text-sm font-paragraph">
                        Paid: ₹{data.paid}
                      </p>
                    </div>
                  </div>
                ),
              )}
            </div>

            {/* Total */}
            <div className="mt-6 pt-6 border-t border-dark-brown/10 flex justify-between items-center">
              <span className="text-dark-brown/60 font-paragraph">
                Grand Total
              </span>
              <span className="text-3xl font-bold text-dark-brown">
                ₹{paymentSummary.totalAmount}
              </span>
            </div>
          </div>
        )}

        {/* Announcements Tab */}
        {activeTab === "announcements" && (
          <div className="space-y-4">
            {announcements.length === 0 ? (
              <div className="team-card bg-white rounded-2xl p-12 text-center shadow-sm border border-dark-brown/5">
                <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">📢</span>
                </div>
                <h3 className="text-2xl font-bold text-dark-brown mb-3">
                  No Announcements
                </h3>
                <p className="text-dark-brown/60 font-paragraph max-w-md mx-auto">
                  There are no announcements at the moment. Check back later for updates about YouthVibe 2026.
                </p>
              </div>
            ) : (
              announcements.map((announcement) => {
                const priorityStyle = PRIORITY_STYLES[announcement.priority] || PRIORITY_STYLES.NORMAL;
                return (
                  <div
                    key={announcement.id}
                    className={`team-card bg-white rounded-2xl p-6 shadow-sm border-2 ${priorityStyle.border} hover:shadow-md transition-all`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-lg font-bold text-dark-brown">
                          {announcement.title}
                        </h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${priorityStyle.bg} ${priorityStyle.text}`}>
                          {announcement.priority}
                        </span>
                        {announcement.category !== "ALL" && (
                          <span className="px-2 py-0.5 bg-dark-brown/10 text-dark-brown/70 rounded-full text-xs font-medium">
                            {COMPETITION_INFO[announcement.category.toLowerCase()]?.icon || "📋"} {announcement.category}
                          </span>
                        )}
                      </div>
                      <span className="text-dark-brown/40 text-xs font-paragraph whitespace-nowrap">
                        {new Date(announcement.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="text-dark-brown/70 font-paragraph leading-relaxed whitespace-pre-wrap">
                      {announcement.content}
                    </p>
                    {announcement.attachmentUrl && (
                      <div className="mt-4 pt-4 border-t border-dark-brown/10">
                        <a
                          href={announcement.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-dark-brown/5 hover:bg-dark-brown/10 rounded-lg transition-colors text-dark-brown font-medium text-sm"
                        >
                          <span>📎</span>
                          <span>{announcement.attachmentName || "Download Attachment"}</span>
                          <span className="text-dark-brown/40">↗</span>
                        </a>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Guidelines Tab */}
        {activeTab === "guidelines" && (
          <div className="space-y-6">
            {/* Category Filter */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setGuidelineCategory("ALL")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  guidelineCategory === "ALL"
                    ? "bg-dark-brown text-milk"
                    : "bg-dark-brown/5 text-dark-brown/60 hover:bg-dark-brown/10"
                }`}
              >
                All Events
              </button>
              {Object.entries(COMPETITION_INFO).map(([key, info]) => (
                <button
                  key={key}
                  onClick={() => setGuidelineCategory(key.toUpperCase())}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                    guidelineCategory === key.toUpperCase()
                      ? "bg-dark-brown text-milk"
                      : "bg-dark-brown/5 text-dark-brown/60 hover:bg-dark-brown/10"
                  }`}
                >
                  <span>{info.icon}</span>
                  <span className="hidden sm:inline">{info.name}</span>
                </button>
              ))}
            </div>

            {/* Guidelines List */}
            {(() => {
              const filteredGuidelines = guidelineCategory === "ALL" 
                ? guidelines 
                : guidelines.filter(g => g.category === guidelineCategory || g.category === "ALL");
              
              if (filteredGuidelines.length === 0) {
                return (
                  <div className="team-card bg-white rounded-2xl p-12 text-center shadow-sm border border-dark-brown/5">
                    <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <span className="text-4xl">📋</span>
                    </div>
                    <h3 className="text-2xl font-bold text-dark-brown mb-3">
                      No Guidelines {guidelineCategory !== "ALL" ? `for ${COMPETITION_INFO[guidelineCategory.toLowerCase()]?.name || guidelineCategory}` : ""}
                    </h3>
                    <p className="text-dark-brown/60 font-paragraph max-w-md mx-auto">
                      Guidelines for this competition will be posted soon. Please check back later.
                    </p>
                  </div>
                );
              }
              
              return (
                <div className="space-y-4">
                  {filteredGuidelines.map((guideline) => (
                    <div
                      key={guideline.id}
                      className="team-card bg-white rounded-2xl p-6 shadow-sm border border-teal-200 hover:shadow-md transition-all"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
                            {guideline.category !== "ALL" 
                              ? <span className="text-xl">{COMPETITION_INFO[guideline.category.toLowerCase()]?.icon || "📋"}</span>
                              : <span className="text-xl">📋</span>
                            }
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-dark-brown">
                              {guideline.title}
                            </h3>
                            {guideline.category !== "ALL" && (
                              <span className="text-sm text-dark-brown/50">
                                {COMPETITION_INFO[guideline.category.toLowerCase()]?.name || guideline.category}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-dark-brown/40 text-xs font-paragraph whitespace-nowrap">
                          Updated: {new Date(guideline.updatedAt || guideline.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <p className="text-dark-brown/70 font-paragraph leading-relaxed whitespace-pre-wrap mb-4">
                        {guideline.content}
                      </p>
                      {guideline.attachmentUrl && (
                        <a
                          href={guideline.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-3 px-5 py-3 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl transition-colors text-teal-700 font-bold text-sm"
                        >
                          <span className="text-lg">📄</span>
                          <div className="text-left">
                            <p className="text-dark-brown font-medium">{guideline.attachmentName || "Download Guidelines"}</p>
                            <p className="text-xs text-dark-brown/50">Click to download</p>
                          </div>
                          <span className="ml-2 text-teal-600">↓</span>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-dark-brown/10 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-dark-brown/40 font-paragraph text-sm">
              © 2026 YouthVibe. All rights reserved.
            </p>
            <Link
              to="/"
              className="text-dark-brown/60 hover:text-dark-brown font-paragraph text-sm transition-colors"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </footer>
    </section>
  );
};

export default ManagerDashboard;
