import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import {
  getAllRegistrations,
  getRegistrationAdmin,
  verifyPaymentManually,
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
                    const catInfo = getCategoryInfo(team.competition);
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
                              {team.collegeName}
                            </p>
                            {team.registrationCode && (
                              <p className="text-xs font-mono text-light-brown mt-1">
                                {team.registrationCode}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold capitalize"
                            style={{
                              backgroundColor: `${catInfo.color || "#888"}20`,
                              color: catInfo.color || "#888",
                            }}
                          >
                            {catInfo.icon || "🎭"}{" "}
                            {catInfo.name || team.competition}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div>
                            <p className="font-paragraph text-dark-brown">
                              {team.leaderName}
                            </p>
                            <p className="text-xs font-paragraph text-dark-brown/50">
                              {team.leaderEmail}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="font-bold text-dark-brown">
                            {team._count?.members || 0}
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
  const catInfo = getCategoryInfo(team.competition);
  const statusInfo = REGISTRATION_STATUS[team.status] || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-milk rounded-3xl p-6 md:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-dark-brown uppercase tracking-tight">
                {team.teamName}
              </h2>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusInfo.color || "bg-gray-100"}`}
              >
                {team.status}
              </span>
            </div>
            <p className="font-paragraph text-dark-brown/60">
              {team.collegeName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-dark-brown/10 flex items-center justify-center hover:bg-dark-brown/20 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Info Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div className="p-4 bg-dark-brown/5 rounded-xl">
              <p className="text-xs font-bold text-dark-brown/50 uppercase mb-2">
                Category
              </p>
              <div className="flex items-center gap-2">
                <span
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                  style={{ backgroundColor: `${catInfo.color}20` }}
                >
                  {catInfo.icon || "🎭"}
                </span>
                <span className="font-bold text-dark-brown">
                  {catInfo.name || team.competition}
                </span>
              </div>
            </div>

            <div className="p-4 bg-dark-brown/5 rounded-xl">
              <p className="text-xs font-bold text-dark-brown/50 uppercase mb-2">
                Registration Details
              </p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-dark-brown/60">Code</span>
                  <span className="font-mono font-bold text-dark-brown">
                    {team.registrationCode || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-brown/60">Members</span>
                  <span className="font-bold text-dark-brown">
                    {team.members?.length || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-brown/60">Date</span>
                  <span className="font-medium text-dark-brown">
                    {new Date(team.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Leader Info */}
          <div className="p-4 bg-dark-brown/5 rounded-xl">
            <p className="text-xs font-bold text-dark-brown/50 uppercase mb-3">
              Team Leader
            </p>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-light-brown to-mid-brown flex items-center justify-center text-white text-xl font-bold">
                {team.leaderName?.charAt(0) || "T"}
              </div>
              <div>
                <p className="font-bold text-dark-brown">{team.leaderName}</p>
                <p className="text-sm text-dark-brown/60">{team.leaderEmail}</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span>📞</span>
                <span className="text-dark-brown">{team.leaderPhone}</span>
              </div>
              <div className="flex items-center gap-2">
                <span>💬</span>
                <span className="text-dark-brown">{team.leaderWhatsapp}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Team Members */}
        {team.members && team.members.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-bold text-dark-brown mb-4">
              Team Members ({team.members.length})
            </h3>
            <div className="bg-dark-brown/5 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-dark-brown/10">
                  <tr>
                    <th className="px-4 py-2 text-left font-bold text-dark-brown/60">
                      #
                    </th>
                    <th className="px-4 py-2 text-left font-bold text-dark-brown/60">
                      Name
                    </th>
                    <th className="px-4 py-2 text-left font-bold text-dark-brown/60">
                      Email
                    </th>
                    <th className="px-4 py-2 text-left font-bold text-dark-brown/60">
                      Phone
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-brown/5">
                  {team.members.map((member, idx) => (
                    <tr key={member.id}>
                      <td className="px-4 py-2 text-dark-brown">{idx + 1}</td>
                      <td className="px-4 py-2 text-dark-brown font-medium">
                        {member.name}
                      </td>
                      <td className="px-4 py-2 text-dark-brown/60">
                        {member.email}
                      </td>
                      <td className="px-4 py-2 text-dark-brown/60">
                        {member.phone}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Documents */}
        <div className="mb-6">
          <h3 className="text-lg font-bold text-dark-brown mb-4">Documents</h3>
          <div className="grid grid-cols-3 gap-4">
            <DocumentLink label="ID Card" url={team.idCardUrl} />
            <DocumentLink label="Bonafide" url={team.bonafideUrl} />
            <DocumentLink label="Team Logo" url={team.teamLogoUrl} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 pt-4 border-t border-dark-brown/10">
          {team.status === "SUBMITTED" && (
            <button
              onClick={onVerifyPayment}
              className="flex-1 py-3 bg-green-500 text-white font-bold uppercase rounded-xl hover:bg-green-600 transition-colors"
            >
              ✅ Verify Payment
            </button>
          )}
          <a
            href={`mailto:${team.leaderEmail}`}
            className="px-6 py-3 bg-light-brown text-white font-bold uppercase rounded-xl hover:bg-mid-brown transition-colors text-center"
          >
            📧 Email
          </a>
          <a
            href={`https://wa.me/${team.leaderWhatsapp?.replace(/[^\d]/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-green-500 text-white font-bold uppercase rounded-xl hover:bg-green-600 transition-colors text-center"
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
  );
};

// Document Link Component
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
