import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import {
  getAllRegistrations,
  getRegistrationAdmin,
  verifyPaymentManually,
  getPresignedDownloadUrl,
} from "../../services/api";
import { COMPETITION_CATEGORIES, REGISTRATION_STATUS } from "../../constants";

const TeamsManagement = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedTeams, setSelectedTeams] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const fetchTeams = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
      };
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.competition = categoryFilter;
      if (searchQuery) params.search = searchQuery;

      const res = await getAllRegistrations(params);
      setTeams(res.teams || []);
      setPagination((prev) => ({
        ...prev,
        total: res.total,
        totalPages: res.totalPages,
      }));
    } catch (err) {
      console.error("Failed to fetch teams:", err);
      toast.error("Failed to load teams");
    } finally {
      setLoading(false);
    }
  }, [
    pagination.page,
    pagination.limit,
    statusFilter,
    categoryFilter,
    searchQuery,
  ]);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPagination((prev) => ({ ...prev, page: 1 }));
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelectAll = () => {
    if (selectedTeams.length === teams.length) {
      setSelectedTeams([]);
    } else {
      setSelectedTeams(teams.map((t) => t.id));
    }
  };

  const handleSelectTeam = (teamId) => {
    setSelectedTeams((prev) =>
      prev.includes(teamId)
        ? prev.filter((id) => id !== teamId)
        : [...prev, teamId],
    );
  };

  const handleViewTeam = async (team) => {
    try {
      const res = await getRegistrationAdmin(team.id);
      setSelectedTeam(res.registration);
      setIsDetailModalOpen(true);
    } catch (err) {
      toast.error("Failed to load team details");
    }
  };

  const handleVerifyPayment = async (teamId) => {
    const amount = prompt("Enter payment amount (₹):");
    if (!amount) return;

    const transactionId = prompt("Enter transaction ID (optional):");
    const notes = prompt("Enter notes (optional):");

    try {
      await verifyPaymentManually(
        teamId,
        transactionId,
        parseFloat(amount),
        notes,
      );
      toast.success("Payment verified successfully!");
      fetchTeams();
    } catch (err) {
      toast.error("Failed to verify payment");
    }
  };

  const getCategoryInfo = (categoryId) => {
    return COMPETITION_CATEGORIES.find((c) => c.id === categoryId) || {};
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination((prev) => ({ ...prev, page: newPage }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters & Actions Bar */}
      <div className="bg-milk rounded-2xl p-4 md:p-6">
        <div className="flex flex-col lg:flex-row gap-4 justify-between">
          {/* Search */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-brown/40">
                🔍
              </span>
              <input
                type="text"
                placeholder="Search teams, colleges, codes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-dark-brown/10 bg-white font-paragraph focus:outline-none focus:border-light-brown transition-colors"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className="px-4 py-2.5 rounded-xl border-2 border-dark-brown/10 bg-white font-bold text-sm text-dark-brown focus:outline-none focus:border-light-brown"
            >
              <option value="">All Status</option>
              <option value="PAID">Paid</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="DRAFT">Draft</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className="px-4 py-2.5 rounded-xl border-2 border-dark-brown/10 bg-white font-bold text-sm text-dark-brown focus:outline-none focus:border-light-brown"
            >
              <option value="">All Categories</option>
              {COMPETITION_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>

            <button
              onClick={fetchTeams}
              className="px-4 py-2.5 bg-dark-brown text-milk font-bold text-sm uppercase rounded-xl hover:bg-dark-brown/90 transition-colors"
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedTeams.length > 0 && (
          <div className="mt-4 flex items-center gap-3 p-3 bg-light-brown/10 rounded-xl">
            <span className="text-sm font-medium text-dark-brown">
              {selectedTeams.length} selected
            </span>
            <div className="flex gap-2 ml-auto">
              <button
                onClick={() =>
                  toast.success(`Exporting ${selectedTeams.length} teams...`)
                }
                className="px-3 py-1.5 bg-dark-brown text-white text-xs font-bold uppercase rounded-lg hover:bg-dark-brown/90 transition-colors"
              >
                📊 Export
              </button>
              <button
                onClick={() => setSelectedTeams([])}
                className="px-3 py-1.5 bg-dark-brown/10 text-dark-brown text-xs font-bold uppercase rounded-lg hover:bg-dark-brown/20 transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Teams Table */}
      <div className="bg-milk rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-light-brown border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead className="bg-dark-brown/5">
                  <tr>
                    <th className="px-4 py-4 text-left">
                      <input
                        type="checkbox"
                        checked={
                          selectedTeams.length === teams.length &&
                          teams.length > 0
                        }
                        onChange={handleSelectAll}
                        className="w-4 h-4 rounded border-dark-brown/30"
                      />
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-dark-brown/50 uppercase">
                      Team
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-dark-brown/50 uppercase">
                      Category
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-dark-brown/50 uppercase">
                      Leader
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-dark-brown/50 uppercase">
                      Members
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-dark-brown/50 uppercase">
                      Status
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-dark-brown/50 uppercase">
                      Date
                    </th>
                    <th className="px-4 py-4 text-center text-xs font-bold text-dark-brown/50 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-brown/5">
                  {teams.map((team) => {
                    const competitions = team.competitions || [];
                    const statusInfo = REGISTRATION_STATUS[team.status] || {};
                    return (
                      <tr
                        key={team.id}
                        className="hover:bg-light-brown/5 transition-colors"
                      >
                        <td className="px-4 py-4">
                          <input
                            type="checkbox"
                            checked={selectedTeams.includes(team.id)}
                            onChange={() => handleSelectTeam(team.id)}
                            className="w-4 h-4 rounded border-dark-brown/30"
                          />
                        </td>
                        <td className="px-4 py-4">
                          <div>
                            <p className="font-bold text-dark-brown">
                              {team.teamName}
                            </p>
                            <p className="text-xs font-paragraph text-dark-brown/50">
                              {team.manager?.collegeName || team.collegeName || "—"}
                            </p>
                            {team.registrationCode && (
                              <p className="text-xs font-mono text-light-brown mt-1">
                                {team.registrationCode}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-1">
                            {competitions.length > 0 ? competitions.map((comp) => {
                              const catInfo = getCategoryInfo(comp.competition);
                              return (
                                <span
                                  key={comp.id}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold capitalize"
                                  style={{
                                    backgroundColor: `${catInfo.color || "#888"}20`,
                                    color: catInfo.color || "#888",
                                  }}
                                  title={catInfo.name || comp.competition}
                                >
                                  {catInfo.icon || "🎭"}
                                </span>
                              );
                            }) : (
                              <span className="text-dark-brown/40 text-xs">None</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div>
                            <p className="font-paragraph text-dark-brown">
                              {team.manager?.name || team.leaderName || "—"}
                            </p>
                            <p className="text-xs font-paragraph text-dark-brown/50">
                              {team.manager?.email || team.leaderEmail || "—"}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="font-bold text-dark-brown">
                            {team._count?.members || team.members?.length || 0}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusInfo.color || "bg-gray-100 text-gray-700"}`}
                          >
                            {statusInfo.icon || "📝"}{" "}
                            {statusInfo.label || team.status}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm font-paragraph text-dark-brown/70">
                            {new Date(team.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleViewTeam(team)}
                              className="p-2 bg-dark-brown/10 rounded-lg hover:bg-dark-brown/20 transition-colors"
                              title="View Details"
                            >
                              👁️
                            </button>
                            {team.status === "SUBMITTED" && (
                              <button
                                onClick={() => handleVerifyPayment(team.id)}
                                className="p-2 bg-green-100 rounded-lg hover:bg-green-200 transition-colors"
                                title="Verify Payment"
                              >
                                ✅
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Empty State */}
            {teams.length === 0 && (
              <div className="py-12 text-center">
                <span className="text-5xl">🔍</span>
                <p className="mt-4 font-paragraph text-dark-brown/50">
                  No teams found matching your criteria
                </p>
              </div>
            )}

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-dark-brown/5 flex items-center justify-between">
              <p className="text-sm text-dark-brown/50">
                Showing {teams.length} of {pagination.total} teams (Page{" "}
                {pagination.page} of {pagination.totalPages || 1})
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-4 py-2 bg-dark-brown/10 text-dark-brown font-bold text-sm rounded-lg hover:bg-dark-brown/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-4 py-2 bg-dark-brown text-milk font-bold text-sm rounded-lg hover:bg-dark-brown/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Team Detail Modal */}
      {isDetailModalOpen && selectedTeam && (
        <TeamDetailModal
          team={selectedTeam}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedTeam(null);
          }}
          getCategoryInfo={getCategoryInfo}
          onVerifyPayment={() => handleVerifyPayment(selectedTeam.id)}
        />
      )}
    </div>
  );
};

// Team Detail Modal Component
const TeamDetailModal = ({
  team,
  onClose,
  getCategoryInfo,
  onVerifyPayment,
}) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [documentUrls, setDocumentUrls] = useState({});
  const [loadingDocs, setLoadingDocs] = useState(false);

  // Get presigned URLs for documents
  useEffect(() => {
    const loadDocumentUrls = async () => {
      setLoadingDocs(true);
      const urls = {};
      const documents = [
        { key: "idCard", url: team.idCardUrl },
        { key: "bonafide", url: team.bonafideUrl },
        { key: "teamLogo", url: team.teamLogoUrl },
      ];

      for (const doc of documents) {
        if (doc.url) {
          try {
            // Extract the key from S3 URL
            const urlParts = doc.url.split("/");
            const key = urlParts.slice(3).join("/");
            const response = await getPresignedDownloadUrl(key);
            urls[doc.key] = response.url;
          } catch (err) {
            console.error(`Failed to get presigned URL for ${doc.key}:`, err);
            urls[doc.key] = doc.url; // Fallback to original URL
          }
        }
      }
      setDocumentUrls(urls);
      setLoadingDocs(false);
    };

    loadDocumentUrls();
  }, [team]);

  const statusInfo = REGISTRATION_STATUS[team.status] || {};
  
  // Group data
  const competitions = team.competitions || [];
  const members = team.members || [];
  const payments = team.payments || [];
  const manager = team.manager || {};

  const tabs = [
    { id: "overview", label: "Overview", icon: "📋" },
    { id: "competitions", label: `Competitions (${competitions.length})`, icon: "🏆" },
    { id: "members", label: `Members (${members.length})`, icon: "👥" },
    { id: "documents", label: "Documents", icon: "📄" },
    { id: "payments", label: `Payments (${payments.length})`, icon: "💰" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-milk rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-dark-brown/10 flex-shrink-0">
          <div className="flex justify-between items-start">
            <div className="flex items-start gap-4">
              {/* Team Logo */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-light-brown to-mid-brown flex items-center justify-center text-white text-2xl font-bold overflow-hidden flex-shrink-0">
                {documentUrls.teamLogo ? (
                  <img src={documentUrls.teamLogo} alt="Team Logo" className="w-full h-full object-cover" />
                ) : (
                  team.teamName?.charAt(0) || "T"
                )}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-2xl font-bold text-dark-brown uppercase tracking-tight">
                    {team.teamName}
                  </h2>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusInfo.color || "bg-gray-100"}`}
                  >
                    {statusInfo.icon} {team.status}
                  </span>
                </div>
                <p className="font-paragraph text-dark-brown/60">
                  {manager.collegeName || "—"}
                </p>
                {team.registrationCode && (
                  <p className="font-mono text-sm text-light-brown mt-1 bg-light-brown/10 px-2 py-1 rounded inline-block">
                    {team.registrationCode}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-dark-brown/10 flex items-center justify-center hover:bg-dark-brown/20 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mt-6 overflow-x-auto pb-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? "bg-dark-brown text-white"
                    : "bg-dark-brown/5 text-dark-brown hover:bg-dark-brown/10"
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="grid md:grid-cols-2 gap-6">
              {/* Manager/Leader Info */}
              <div className="bg-gradient-to-br from-dark-brown/5 to-dark-brown/10 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-dark-brown/50 uppercase mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-dark-brown/10 flex items-center justify-center">👤</span>
                  Manager / Team Leader
                </h3>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-light-brown to-mid-brown flex items-center justify-center text-white text-xl font-bold">
                    {manager.name?.charAt(0) || "M"}
                  </div>
                  <div>
                    <p className="font-bold text-dark-brown text-lg">{manager.name || "—"}</p>
                    <p className="text-sm text-dark-brown/60">{manager.email || "—"}</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-3 p-2 bg-white/50 rounded-lg">
                    <span className="text-lg">📞</span>
                    <span className="text-dark-brown">{manager.phone || "—"}</span>
                  </div>
                  <div className="flex items-center gap-3 p-2 bg-white/50 rounded-lg">
                    <span className="text-lg">🏫</span>
                    <span className="text-dark-brown">{manager.collegeName || "—"}</span>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 rounded-2xl p-4 text-center">
                    <p className="text-3xl font-bold text-blue-600">{competitions.length}</p>
                    <p className="text-xs font-bold text-blue-600/60 uppercase mt-1">Competitions</p>
                  </div>
                  <div className="bg-purple-50 rounded-2xl p-4 text-center">
                    <p className="text-3xl font-bold text-purple-600">{members.length}</p>
                    <p className="text-xs font-bold text-purple-600/60 uppercase mt-1">Members</p>
                  </div>
                </div>

                <div className="bg-dark-brown/5 rounded-2xl p-4">
                  <h4 className="text-xs font-bold text-dark-brown/50 uppercase mb-3">Timeline</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-dark-brown/60">Created</span>
                      <span className="font-medium text-dark-brown">
                        {new Date(team.createdAt).toLocaleString()}
                      </span>
                    </div>
                    {team.submittedAt && (
                      <div className="flex justify-between">
                        <span className="text-dark-brown/60">Submitted</span>
                        <span className="font-medium text-dark-brown">
                          {new Date(team.submittedAt).toLocaleString()}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-dark-brown/60">Last Updated</span>
                      <span className="font-medium text-dark-brown">
                        {new Date(team.updatedAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Competition Summary */}
              <div className="md:col-span-2 bg-dark-brown/5 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-dark-brown/50 uppercase mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-dark-brown/10 flex items-center justify-center">🏆</span>
                  Registered Competitions
                </h3>
                <div className="flex flex-wrap gap-3">
                  {competitions.length > 0 ? competitions.map((comp) => {
                    const catInfo = getCategoryInfo(comp.competition);
                    return (
                      <div
                        key={comp.id}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl"
                        style={{ backgroundColor: `${catInfo.color || "#888"}15` }}
                      >
                        <span className="text-xl">{catInfo.icon || "🎭"}</span>
                        <div>
                          <p className="font-bold text-sm" style={{ color: catInfo.color || "#888" }}>
                            {catInfo.name || comp.competition}
                          </p>
                          {comp.performanceTitle && (
                            <p className="text-xs text-dark-brown/60">"{comp.performanceTitle}"</p>
                          )}
                        </div>
                        <span
                          className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            comp.paymentStatus === "SUCCESS"
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {comp.paymentStatus}
                        </span>
                      </div>
                    );
                  }) : (
                    <p className="text-dark-brown/40 text-sm">No competitions registered</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Competitions Tab */}
          {activeTab === "competitions" && (
            <div className="space-y-4">
              {competitions.length > 0 ? competitions.map((comp) => {
                const catInfo = getCategoryInfo(comp.competition);
                return (
                  <div
                    key={comp.id}
                    className="bg-white rounded-2xl border-2 overflow-hidden"
                    style={{ borderColor: `${catInfo.color || "#888"}30` }}
                  >
                    <div
                      className="px-5 py-4 flex items-center justify-between"
                      style={{ backgroundColor: `${catInfo.color || "#888"}10` }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{catInfo.icon || "🎭"}</span>
                        <div>
                          <h4 className="font-bold text-dark-brown text-lg">
                            {catInfo.name || comp.competition}
                          </h4>
                          {comp.performanceType && (
                            <span className="text-xs font-bold uppercase text-dark-brown/50">
                              {comp.performanceType}
                            </span>
                          )}
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                          comp.paymentStatus === "SUCCESS"
                            ? "bg-green-500 text-white"
                            : "bg-amber-500 text-white"
                        }`}
                      >
                        {comp.paymentStatus === "SUCCESS" ? "✓ Paid" : "⏳ Pending"}
                      </span>
                    </div>
                    <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-dark-brown/50 text-xs uppercase font-bold mb-1">Performance Title</p>
                        <p className="font-medium text-dark-brown">{comp.performanceTitle || "—"}</p>
                      </div>
                      <div>
                        <p className="text-dark-brown/50 text-xs uppercase font-bold mb-1">Amount</p>
                        <p className="font-bold text-dark-brown">₹{comp.amount || 0}</p>
                      </div>
                      <div>
                        <p className="text-dark-brown/50 text-xs uppercase font-bold mb-1">Registered On</p>
                        <p className="font-medium text-dark-brown">
                          {new Date(comp.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-dark-brown/50 text-xs uppercase font-bold mb-1">Payment Status</p>
                        <p className={`font-bold ${comp.paymentStatus === "SUCCESS" ? "text-green-600" : "text-amber-600"}`}>
                          {comp.paymentStatus}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              }) : (
                <div className="text-center py-12 text-dark-brown/40">
                  <span className="text-5xl mb-4 block">🏆</span>
                  <p>No competitions registered</p>
                </div>
              )}
            </div>
          )}

          {/* Members Tab */}
          {activeTab === "members" && (
            <div className="space-y-6">
              {/* Summary by competition */}
              <div className="flex flex-wrap gap-3 pb-4 border-b border-dark-brown/10">
                <div className="px-4 py-2 bg-dark-brown/5 rounded-xl">
                  <span className="font-bold text-dark-brown">{members.length}</span>
                  <span className="text-dark-brown/60 ml-2">Total Members</span>
                </div>
                <div className="px-4 py-2 bg-blue-50 rounded-xl">
                  <span className="font-bold text-blue-600">{members.filter(m => m.gender === "male").length}</span>
                  <span className="text-blue-600/60 ml-2">Male</span>
                </div>
                <div className="px-4 py-2 bg-pink-50 rounded-xl">
                  <span className="font-bold text-pink-600">{members.filter(m => m.gender === "female").length}</span>
                  <span className="text-pink-600/60 ml-2">Female</span>
                </div>
              </div>

              {/* Members grouped by Competition */}
              {competitions.length > 0 ? (
                <div className="space-y-6">
                  {competitions.map((comp) => {
                    const catInfo = getCategoryInfo(comp.competition);
                    // Get members for this competition (from comp.members or filter from all members)
                    const compMembers = comp.members || members.filter(m => m.teamCompetition?.competition === comp.competition);
                    
                    return (
                      <div key={comp.id} className="bg-white rounded-2xl border-2 overflow-hidden" style={{ borderColor: `${catInfo.color || "#888"}30` }}>
                        <div className="px-5 py-3 flex items-center justify-between" style={{ backgroundColor: `${catInfo.color || "#888"}10` }}>
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{catInfo.icon || "🎭"}</span>
                            <div>
                              <h4 className="font-bold text-dark-brown">
                                {catInfo.name || comp.competition}
                              </h4>
                              <span className="text-xs text-dark-brown/60">
                                {compMembers.length} members
                              </span>
                            </div>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${comp.paymentStatus === "SUCCESS" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                            {comp.paymentStatus}
                          </span>
                        </div>
                        
                        {compMembers.length > 0 ? (
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead className="bg-dark-brown/5">
                                <tr>
                                  <th className="px-4 py-2 text-left font-bold text-dark-brown/60 text-xs uppercase">#</th>
                                  <th className="px-4 py-2 text-left font-bold text-dark-brown/60 text-xs uppercase">Name</th>
                                  <th className="px-4 py-2 text-left font-bold text-dark-brown/60 text-xs uppercase">Email</th>
                                  <th className="px-4 py-2 text-left font-bold text-dark-brown/60 text-xs uppercase">Phone</th>
                                  <th className="px-4 py-2 text-left font-bold text-dark-brown/60 text-xs uppercase">Gender</th>
                                  <th className="px-4 py-2 text-left font-bold text-dark-brown/60 text-xs uppercase">Role</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-dark-brown/5">
                                {compMembers.map((member, idx) => (
                                  <tr key={member.id} className="hover:bg-dark-brown/[0.02]">
                                    <td className="px-4 py-2 text-dark-brown/50">{idx + 1}</td>
                                    <td className="px-4 py-2">
                                      <div className="flex items-center gap-2">
                                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold ${member.gender === "female" ? "bg-pink-400" : "bg-blue-400"}`}>
                                          {member.name?.charAt(0) || "?"}
                                        </div>
                                        <div>
                                          <span className="font-medium text-dark-brown">{member.name}</span>
                                          {member.isTeamLeader && (
                                            <span className="ml-2 px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded uppercase">Leader</span>
                                          )}
                                        </div>
                                      </div>
                                    </td>
                                    <td className="px-4 py-2 text-dark-brown/70 text-xs">{member.email}</td>
                                    <td className="px-4 py-2 text-dark-brown/70 text-xs">{member.phone}</td>
                                    <td className="px-4 py-2">
                                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold capitalize ${member.gender === "female" ? "bg-pink-100 text-pink-700" : "bg-blue-100 text-blue-700"}`}>
                                        {member.gender || "—"}
                                      </span>
                                    </td>
                                    <td className="px-4 py-2 text-dark-brown/70 text-xs">{member.role || "—"}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="p-4 text-center text-dark-brown/40 text-sm">
                            No members registered for this competition
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : members.length > 0 ? (
                // Fallback: show all members in one table if no competitions
                <div className="bg-white rounded-2xl border border-dark-brown/10 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-dark-brown/5">
                        <tr>
                          <th className="px-4 py-3 text-left font-bold text-dark-brown/60 text-xs uppercase">#</th>
                          <th className="px-4 py-3 text-left font-bold text-dark-brown/60 text-xs uppercase">Name</th>
                          <th className="px-4 py-3 text-left font-bold text-dark-brown/60 text-xs uppercase">Email</th>
                          <th className="px-4 py-3 text-left font-bold text-dark-brown/60 text-xs uppercase">Phone</th>
                          <th className="px-4 py-3 text-left font-bold text-dark-brown/60 text-xs uppercase">WhatsApp</th>
                          <th className="px-4 py-3 text-left font-bold text-dark-brown/60 text-xs uppercase">Gender</th>
                          <th className="px-4 py-3 text-left font-bold text-dark-brown/60 text-xs uppercase">Role</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-dark-brown/5">
                        {members.map((member, idx) => (
                          <tr key={member.id} className="hover:bg-dark-brown/[0.02]">
                            <td className="px-4 py-3 text-dark-brown/50">{idx + 1}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${member.gender === "female" ? "bg-pink-400" : "bg-blue-400"}`}>
                                  {member.name?.charAt(0) || "?"}
                                </div>
                                <span className="font-medium text-dark-brown">{member.name}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-dark-brown/70">{member.email}</td>
                            <td className="px-4 py-3 text-dark-brown/70">{member.phone}</td>
                            <td className="px-4 py-3 text-dark-brown/70">{member.whatsapp || "—"}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-full text-xs font-bold capitalize ${member.gender === "female" ? "bg-pink-100 text-pink-700" : "bg-blue-100 text-blue-700"}`}>
                                {member.gender || "—"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {member.role ? (
                                <span className="px-2 py-1 bg-dark-brown/10 rounded-lg text-xs font-medium text-dark-brown">
                                  {member.role}
                                </span>
                              ) : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-dark-brown/40">
                  <span className="text-5xl mb-4 block">👥</span>
                  <p>No members added yet</p>
                </div>
              )}
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === "documents" && (
            <div className="grid md:grid-cols-3 gap-6">
              <DocumentCard
                label="ID Card"
                url={documentUrls.idCard}
                originalUrl={team.idCardUrl}
                loading={loadingDocs}
                icon="🪪"
              />
              <DocumentCard
                label="Bonafide Certificate"
                url={documentUrls.bonafide}
                originalUrl={team.bonafideUrl}
                loading={loadingDocs}
                icon="📜"
              />
              <DocumentCard
                label="Team Logo"
                url={documentUrls.teamLogo}
                originalUrl={team.teamLogoUrl}
                loading={loadingDocs}
                icon="🖼️"
                isImage
              />
            </div>
          )}

          {/* Payments Tab */}
          {activeTab === "payments" && (
            <div className="space-y-4">
              {/* Payment Summary */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-green-50 rounded-2xl p-4 text-center">
                  <p className="text-2xl font-bold text-green-600">
                    ₹{payments.filter(p => p.status === "SUCCESS").reduce((sum, p) => sum + (p.amount || 0), 0)}
                  </p>
                  <p className="text-xs font-bold text-green-600/60 uppercase mt-1">Paid</p>
                </div>
                <div className="bg-amber-50 rounded-2xl p-4 text-center">
                  <p className="text-2xl font-bold text-amber-600">
                    ₹{payments.filter(p => p.status === "PENDING").reduce((sum, p) => sum + (p.amount || 0), 0)}
                  </p>
                  <p className="text-xs font-bold text-amber-600/60 uppercase mt-1">Pending</p>
                </div>
                <div className="bg-dark-brown/5 rounded-2xl p-4 text-center">
                  <p className="text-2xl font-bold text-dark-brown">{payments.length}</p>
                  <p className="text-xs font-bold text-dark-brown/60 uppercase mt-1">Transactions</p>
                </div>
              </div>

              {/* Payment List */}
              {payments.length > 0 ? (
                <div className="space-y-3">
                  {payments.map((payment) => (
                    <div key={payment.id} className="bg-white rounded-xl border border-dark-brown/10 p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${
                          payment.status === "SUCCESS" ? "bg-green-100" : payment.status === "PENDING" ? "bg-amber-100" : "bg-red-100"
                        }`}>
                          {payment.status === "SUCCESS" ? "✅" : payment.status === "PENDING" ? "⏳" : "❌"}
                        </div>
                        <div>
                          <p className="font-bold text-dark-brown">₹{payment.amount}</p>
                          <p className="text-xs text-dark-brown/50">
                            {payment.gateway?.toUpperCase()} • {payment.transactionId || "—"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                          payment.status === "SUCCESS" ? "bg-green-100 text-green-700" :
                          payment.status === "PENDING" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
                        }`}>
                          {payment.status}
                        </span>
                        <p className="text-xs text-dark-brown/50 mt-1">
                          {new Date(payment.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-dark-brown/40">
                  <span className="text-5xl mb-4 block">💰</span>
                  <p>No payments recorded</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-dark-brown/10 flex-shrink-0">
          <div className="flex flex-wrap gap-3">
            {team.status === "SUBMITTED" && (
              <button
                onClick={onVerifyPayment}
                className="flex-1 py-3 bg-green-500 text-white font-bold uppercase rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
              >
                ✅ Verify Payment Manually
              </button>
            )}
            <a
              href={`mailto:${manager.email}`}
              className="px-6 py-3 bg-blue-500 text-white font-bold uppercase rounded-xl hover:bg-blue-600 transition-colors text-center flex items-center gap-2"
            >
              📧 Email
            </a>
            <a
              href={`https://wa.me/${manager.phone?.replace(/[^\d]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-green-500 text-white font-bold uppercase rounded-xl hover:bg-green-600 transition-colors text-center flex items-center gap-2"
            >
              💬 WhatsApp
            </a>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-dark-brown/10 text-dark-brown font-bold uppercase rounded-xl hover:bg-dark-brown/20 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Document Card Component with Preview
const DocumentCard = ({ label, url, originalUrl, loading, icon, isImage }) => {
  const [showPreview, setShowPreview] = useState(false);
  const hasDocument = !!originalUrl;
  const isImageFile = isImage || originalUrl?.match(/\.(jpg|jpeg|png|gif|webp)$/i);

  const getFileExtension = (url) => {
    if (!url) return "";
    const parts = url.split(".");
    return parts[parts.length - 1]?.toUpperCase() || "";
  };

  return (
    <>
      <div className={`bg-white rounded-2xl border-2 p-6 text-center transition-all ${
        hasDocument ? "border-green-200 hover:border-green-300" : "border-dark-brown/10"
      }`}>
        <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center text-3xl ${
          hasDocument ? "bg-green-50" : "bg-dark-brown/5"
        }`}>
          {loading ? (
            <div className="w-6 h-6 border-2 border-dark-brown/30 border-t-dark-brown rounded-full animate-spin" />
          ) : hasDocument ? (
            icon
          ) : (
            "📭"
          )}
        </div>
        <p className="font-bold text-dark-brown mb-2">{label}</p>
        {hasDocument ? (
          <div className="space-y-2">
            <p className="text-xs text-dark-brown/50 mb-3">
              {getFileExtension(originalUrl)} Document
            </p>
            <div className="flex gap-2 justify-center">
              {isImageFile && (
                <button
                  onClick={() => setShowPreview(true)}
                  className="px-3 py-1.5 bg-dark-brown/10 text-dark-brown text-xs font-bold rounded-lg hover:bg-dark-brown/20 transition-colors"
                >
                  👁️ Preview
                </button>
              )}
              <a
                href={url || originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-light-brown text-white text-xs font-bold rounded-lg hover:bg-mid-brown transition-colors"
              >
                ↗️ Open
              </a>
            </div>
          </div>
        ) : (
          <p className="text-sm text-dark-brown/40">Not uploaded</p>
        )}
      </div>

      {/* Image Preview Modal */}
      {showPreview && isImageFile && (
        <div 
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80"
          onClick={() => setShowPreview(false)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <button
              onClick={() => setShowPreview(false)}
              className="absolute -top-12 right-0 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
            >
              ✕
            </button>
            <img
              src={url || originalUrl}
              alt={label}
              className="max-w-full max-h-[80vh] rounded-xl object-contain"
            />
            <p className="text-center text-white/70 mt-3">{label}</p>
          </div>
        </div>
      )}
    </>
  );
};

// Old DocumentLink kept for compatibility
const DocumentLink = ({ label, url }) => (
  <div className="p-3 bg-dark-brown/5 rounded-xl text-center">
    <p className="text-xs font-bold text-dark-brown/50 uppercase mb-2">
      {label}
    </p>
    {url ? (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-light-brown hover:text-mid-brown font-medium text-sm"
      >
        View Document →
      </a>
    ) : (
      <span className="text-dark-brown/40 text-sm">Not uploaded</span>
    )}
  </div>
);

export default TeamsManagement;
