import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import {
  getAdminEvents,
  getAdminUsers,
  getScoringTeams,
  submitScore,
  getLeaderboard,
  createAdminUser,
  deleteAdminUser,
} from "../../services/api";
import { COMPETITION_CATEGORIES } from "../../constants";
import useAuthStore from "../../store/authStore";

const JudgesAndScores = () => {
  const [activeTab, setActiveTab] = useState("events");
  const [events, setEvents] = useState([]);
  const [judges, setJudges] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [eventsRes, usersRes] = await Promise.all([
        getAdminEvents(),
        getAdminUsers(),
      ]);
      setEvents(eventsRes.events || []);
      // Filter only judges
      setJudges((usersRes.admins || []).filter((u) => u.role === "JUDGE"));
    } catch (err) {
      console.error("Failed to fetch data:", err);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setActiveTab("scoring");
  };

  const getCategoryInfo = (slug) => {
    return COMPETITION_CATEGORIES.find((c) => c.id === slug) || {};
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-16 h-16 border-4 border-light-brown border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="bg-milk rounded-2xl p-2 flex gap-2">
        <button
          onClick={() => setActiveTab("events")}
          className={`flex-1 py-3 rounded-xl font-bold text-sm uppercase transition-colors ${
            activeTab === "events"
              ? "bg-dark-brown text-milk"
              : "text-dark-brown hover:bg-dark-brown/10"
          }`}
        >
          🎭 Events
        </button>
        <button
          onClick={() => setActiveTab("judges")}
          className={`flex-1 py-3 rounded-xl font-bold text-sm uppercase transition-colors ${
            activeTab === "judges"
              ? "bg-dark-brown text-milk"
              : "text-dark-brown hover:bg-dark-brown/10"
          }`}
        >
          👨‍⚖️ Judges
        </button>
        <button
          onClick={() => selectedEvent && setActiveTab("scoring")}
          disabled={!selectedEvent}
          className={`flex-1 py-3 rounded-xl font-bold text-sm uppercase transition-colors ${
            activeTab === "scoring"
              ? "bg-dark-brown text-milk"
              : "text-dark-brown hover:bg-dark-brown/10"
          } ${!selectedEvent ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          📊 Scoring
        </button>
        <button
          onClick={() => selectedEvent && setActiveTab("leaderboard")}
          disabled={!selectedEvent}
          className={`flex-1 py-3 rounded-xl font-bold text-sm uppercase transition-colors ${
            activeTab === "leaderboard"
              ? "bg-dark-brown text-milk"
              : "text-dark-brown hover:bg-dark-brown/10"
          } ${!selectedEvent ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          🏆 Leaderboard
        </button>
      </div>

      {/* Events Tab - Select Event for Scoring */}
      {activeTab === "events" && (
        <EventsSelector
          events={events}
          onSelect={handleSelectEvent}
          getCategoryInfo={getCategoryInfo}
        />
      )}

      {/* Judges Tab */}
      {activeTab === "judges" && (
        <JudgesManagement
          judges={judges}
          onRefresh={fetchData}
          isSuperAdmin={user?.role === "SUPER_ADMIN"}
        />
      )}

      {/* Scoring Tab */}
      {activeTab === "scoring" && selectedEvent && (
        <ScoringPanel
          event={selectedEvent}
          getCategoryInfo={getCategoryInfo}
          currentUserId={user?.id}
        />
      )}

      {/* Leaderboard Tab */}
      {activeTab === "leaderboard" && selectedEvent && (
        <LeaderboardPanel
          event={selectedEvent}
          getCategoryInfo={getCategoryInfo}
        />
      )}
    </div>
  );
};

// Events Selector Component
const EventsSelector = ({ events, onSelect, getCategoryInfo }) => {
  const activeEvents = events.filter((e) => e.isActive);

  return (
    <div className="space-y-4">
      <div className="bg-milk rounded-2xl p-6">
        <h3 className="text-lg font-bold text-dark-brown mb-2">
          Select Event for Judging
        </h3>
        <p className="text-sm text-dark-brown/60">
          Choose an event to view teams and submit scores
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeEvents.map((event) => {
          const catInfo = getCategoryInfo(event.slug);
          return (
            <button
              key={event.id}
              onClick={() => onSelect(event)}
              className="bg-milk rounded-2xl p-6 text-left hover:shadow-xl transition-all group"
            >
              <div className="flex items-center gap-4 mb-4">
                <span
                  className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: `${catInfo.color || "#e3a458"}20` }}
                >
                  {catInfo.icon || "🎭"}
                </span>
                <div>
                  <h4 className="font-bold text-dark-brown text-lg">
                    {event.name}
                  </h4>
                  <p className="text-sm text-dark-brown/50">
                    {event.registeredTeams || 0} teams registered
                  </p>
                </div>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-dark-brown/10">
                <span className="text-sm text-dark-brown/60">
                  Click to score →
                </span>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                  Active
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {activeEvents.length === 0 && (
        <div className="bg-milk rounded-2xl p-12 text-center">
          <span className="text-5xl mb-4 block">🎭</span>
          <h3 className="text-xl font-bold text-dark-brown mb-2">
            No Active Events
          </h3>
          <p className="text-dark-brown/50">
            Activate events from the Events Management page
          </p>
        </div>
      )}
    </div>
  );
};

// Judges Management Component
const JudgesManagement = ({ judges, onRefresh, isSuperAdmin }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleAddJudge = async (judgeData) => {
    setSaving(true);
    try {
      await createAdminUser({ ...judgeData, role: "JUDGE" });
      toast.success("Judge added successfully!");
      setIsAddModalOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err.message || "Failed to add judge");
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveJudge = async (judgeId) => {
    if (!window.confirm("Are you sure you want to remove this judge?")) return;
    try {
      await deleteAdminUser(judgeId);
      toast.success("Judge removed!");
      onRefresh();
    } catch (err) {
      toast.error("Failed to remove judge");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-milk rounded-2xl p-6 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-dark-brown text-lg">Manage Judges</h3>
          <p className="text-sm text-dark-brown/60">
            {judges.length} judge{judges.length !== 1 ? "s" : ""} registered
          </p>
        </div>
        {isSuperAdmin && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold text-sm uppercase rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
          >
            ➕ Add Judge
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {judges.map((judge) => (
          <div
            key={judge.id}
            className="bg-milk rounded-2xl p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-light-brown to-mid-brown flex items-center justify-center text-white text-xl font-bold">
                {judge.name?.charAt(0) || "J"}
              </div>
              {isSuperAdmin && (
                <button
                  onClick={() => handleRemoveJudge(judge.id)}
                  className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                >
                  🗑️
                </button>
              )}
            </div>
            <h4 className="font-bold text-dark-brown text-lg">{judge.name}</h4>
            <p className="text-sm text-dark-brown/60 mb-3">{judge.email}</p>
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-1 rounded-full text-xs font-bold ${judge.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}
              >
                {judge.isActive ? "Active" : "Inactive"}
              </span>
              <span className="text-xs text-dark-brown/50">
                Since {new Date(judge.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </div>

      {judges.length === 0 && (
        <div className="bg-milk rounded-2xl p-12 text-center">
          <span className="text-5xl mb-4 block">👨‍⚖️</span>
          <h3 className="text-xl font-bold text-dark-brown mb-2">
            No Judges Yet
          </h3>
          <p className="text-dark-brown/50 mb-4">
            Add judges to enable scoring
          </p>
          {isSuperAdmin && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-6 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl"
            >
              Add First Judge
            </button>
          )}
        </div>
      )}

      {/* Add Judge Modal */}
      {isAddModalOpen && (
        <AddJudgeModal
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddJudge}
          saving={saving}
        />
      )}
    </div>
  );
};

// Scoring Panel Component
const ScoringPanel = ({ event, getCategoryInfo, currentUserId }) => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [round, setRound] = useState(1);
  const [scoringTeam, setScoringTeam] = useState(null);

  const fetchTeams = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getScoringTeams(event.slug, round);
      setTeams(res.teams || []);
    } catch (error) {
      console.error("Failed to fetch teams:", error);
      toast.error("Failed to load teams");
    } finally {
      setLoading(false);
    }
  }, [event.slug, round]);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const handleSubmitScore = async (teamId, scores) => {
    try {
      await submitScore({ teamId, round, ...scores });
      toast.success("Score submitted!");
      fetchTeams();
      setScoringTeam(null);
    } catch (err) {
      toast.error("Failed to submit score");
    }
  };

  const catInfo = getCategoryInfo(event.slug);

  const getTeamScore = (team) => {
    const myScore = team.scores?.find((s) => s.judge?.id === currentUserId);
    return myScore;
  };

  return (
    <div className="space-y-6">
      {/* Event Header */}
      <div className="bg-milk rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span
              className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
              style={{ backgroundColor: `${catInfo.color || "#e3a458"}20` }}
            >
              {catInfo.icon || "🎭"}
            </span>
            <div>
              <h3 className="text-xl font-bold text-dark-brown">
                {event.name}
              </h3>
              <p className="text-sm text-dark-brown/60">
                {teams.length} teams to score
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm font-bold text-dark-brown/70">
              Round:
            </label>
            <select
              value={round}
              onChange={(e) => setRound(parseInt(e.target.value))}
              className="px-4 py-2 rounded-xl border-2 border-dark-brown/10 font-bold"
            >
              {[1, 2, 3, 4, 5].map((r) => (
                <option key={r} value={r}>
                  Round {r}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Teams List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-light-brown border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teams.map((team) => {
            const myScore = getTeamScore(team);
            const isScored = !!myScore;
            return (
              <div
                key={team.id}
                className={`bg-milk rounded-2xl p-5 hover:shadow-lg transition-all ${isScored ? "border-2 border-green-400" : ""}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-dark-brown">
                      {team.teamName}
                    </h4>
                    <p className="text-sm text-dark-brown/50">
                      {team.collegeName}
                    </p>
                  </div>
                  {isScored && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                      ✓ Scored
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs text-dark-brown/50">
                    👥 {team._count?.members || 0} members
                  </span>
                  {team.registrationCode && (
                    <span className="text-xs font-mono text-light-brown">
                      {team.registrationCode}
                    </span>
                  )}
                </div>

                {isScored && (
                  <div className="mb-4 p-3 bg-dark-brown/5 rounded-xl">
                    <p className="text-xs text-dark-brown/50 mb-2">
                      Your Score:
                    </p>
                    <div className="flex justify-between text-sm">
                      <span>
                        Overall: <strong>{myScore.overall}</strong>
                      </span>
                    </div>
                  </div>
                )}

                <button
                  onClick={() =>
                    setScoringTeam({ team, existingScore: myScore })
                  }
                  className={`w-full py-2 font-bold text-sm uppercase rounded-xl transition-colors ${
                    isScored
                      ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                      : "bg-gradient-to-r from-light-brown to-mid-brown text-white hover:shadow-lg"
                  }`}
                >
                  {isScored ? "✏️ Edit Score" : "📝 Score Team"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {!loading && teams.length === 0 && (
        <div className="bg-milk rounded-2xl p-12 text-center">
          <span className="text-5xl mb-4 block">📋</span>
          <h3 className="text-xl font-bold text-dark-brown mb-2">
            No Teams to Score
          </h3>
          <p className="text-dark-brown/50">
            No paid teams registered for this event yet
          </p>
        </div>
      )}

      {/* Scoring Modal */}
      {scoringTeam && (
        <ScoringModal
          team={scoringTeam.team}
          existingScore={scoringTeam.existingScore}
          round={round}
          onClose={() => setScoringTeam(null)}
          onSubmit={(scores) => handleSubmitScore(scoringTeam.team.id, scores)}
        />
      )}
    </div>
  );
};

// Leaderboard Panel Component
const LeaderboardPanel = ({ event, getCategoryInfo }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [round, setRound] = useState(1);

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getLeaderboard(event.slug, round);
      setLeaderboard(res.leaderboard || []);
    } catch (error) {
      console.error("Failed to fetch leaderboard:", error);
      toast.error("Failed to load leaderboard");
    } finally {
      setLoading(false);
    }
  }, [event.slug, round]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const catInfo = getCategoryInfo(event.slug);

  const getRankStyles = (rank) => {
    if (rank === 1) return { bg: "bg-yellow-50", badge: "bg-yellow-500" };
    if (rank === 2) return { bg: "bg-gray-50", badge: "bg-gray-400" };
    if (rank === 3) return { bg: "bg-orange-50", badge: "bg-orange-400" };
    return { bg: "bg-dark-brown/5", badge: "bg-dark-brown/50" };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-milk rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span
              className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
              style={{ backgroundColor: `${catInfo.color || "#e3a458"}20` }}
            >
              🏆
            </span>
            <div>
              <h3 className="text-xl font-bold text-dark-brown">
                {event.name} - Leaderboard
              </h3>
              <p className="text-sm text-dark-brown/60">
                Round {round} Rankings
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm font-bold text-dark-brown/70">
              Round:
            </label>
            <select
              value={round}
              onChange={(e) => setRound(parseInt(e.target.value))}
              className="px-4 py-2 rounded-xl border-2 border-dark-brown/10 font-bold"
            >
              {[1, 2, 3, 4, 5].map((r) => (
                <option key={r} value={r}>
                  Round {r}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-light-brown border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-milk rounded-2xl p-6">
          <div className="space-y-3">
            {leaderboard.map((team, index) => {
              const rank = index + 1;
              const styles = getRankStyles(rank);
              return (
                <div
                  key={team.id}
                  className={`flex items-center gap-4 p-4 rounded-xl ${styles.bg}`}
                >
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${styles.badge}`}
                  >
                    {rank}
                  </span>
                  <div className="flex-1">
                    <p className="font-bold text-dark-brown">{team.teamName}</p>
                    <p className="text-xs text-dark-brown/50">
                      {team.collegeName}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-dark-brown">
                      {team.avgScore}
                    </p>
                    <p className="text-xs text-dark-brown/50">
                      {team.totalJudges} judge
                      {team.totalJudges !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {leaderboard.length === 0 && (
            <div className="text-center py-12">
              <span className="text-5xl mb-4 block">🏆</span>
              <h3 className="text-xl font-bold text-dark-brown mb-2">
                No Scores Yet
              </h3>
              <p className="text-dark-brown/50">
                Submit scores to see the leaderboard
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Scoring Modal Component
const ScoringModal = ({ team, existingScore, round, onClose, onSubmit }) => {
  const [scores, setScores] = useState({
    creativity: existingScore?.creativity || 0,
    technique: existingScore?.technique || 0,
    presentation: existingScore?.presentation || 0,
    teamwork: existingScore?.teamwork || 0,
    overall: existingScore?.overall || 0,
    remarks: existingScore?.remarks || "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    const numValue = parseFloat(value) || 0;
    const clampedValue = Math.min(100, Math.max(0, numValue));
    setScores((prev) => ({ ...prev, [field]: clampedValue }));
  };

  const calculateOverall = () => {
    const { creativity, technique, presentation, teamwork } = scores;
    return (
      Math.round(
        ((creativity + technique + presentation + teamwork) / 4) * 10,
      ) / 10
    );
  };

  const handleSubmit = async () => {
    const overall = calculateOverall();
    setSubmitting(true);
    try {
      await onSubmit({ ...scores, overall });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-milk rounded-3xl p-6 md:p-8 max-w-lg w-full">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-dark-brown uppercase tracking-tight">
              Score Team
            </h2>
            <p className="text-sm text-dark-brown/60">
              {team.teamName} - Round {round}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-dark-brown/10 flex items-center justify-center hover:bg-dark-brown/20 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {["creativity", "technique", "presentation", "teamwork"].map(
            (field) => (
              <div key={field}>
                <label className="block text-sm font-bold text-dark-brown/70 mb-1 capitalize">
                  {field} (0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={scores[field]}
                  onChange={(e) => handleChange(field, e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                />
              </div>
            ),
          )}

          <div className="p-4 bg-dark-brown/10 rounded-xl">
            <div className="flex justify-between items-center">
              <span className="font-bold text-dark-brown">
                Calculated Overall
              </span>
              <span className="text-2xl font-bold text-dark-brown">
                {calculateOverall()}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Remarks (Optional)
            </label>
            <textarea
              value={scores.remarks}
              onChange={(e) =>
                setScores((prev) => ({ ...prev, remarks: e.target.value }))
              }
              placeholder="Any feedback for the team..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown resize-none"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
            >
              {submitting
                ? "Submitting..."
                : existingScore
                  ? "Update Score"
                  : "Submit Score"}
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-dark-brown/10 text-dark-brown font-bold uppercase rounded-xl hover:bg-dark-brown/20 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Add Judge Modal
const AddJudgeModal = ({ onClose, onAdd, saving }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      toast.error("All fields are required");
      return;
    }
    if (formData.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    onAdd(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-milk rounded-3xl p-6 md:p-8 max-w-md w-full">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-dark-brown uppercase tracking-tight">
            Add Judge
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-dark-brown/10 flex items-center justify-center hover:bg-dark-brown/20 transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Email *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, email: e.target.value }))
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Password *
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, password: e.target.value }))
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
              placeholder="Min 8 characters"
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
            >
              {saving ? "Adding..." : "Add Judge"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-dark-brown/10 text-dark-brown font-bold uppercase rounded-xl hover:bg-dark-brown/20 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JudgesAndScores;
