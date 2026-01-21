import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import {
  getAdminEvents,
  getJudgePendingTeams,
  getJudgeScores,
  submitScore,
  getLeaderboard,
} from "../../services/api";
import { COMPETITION_CATEGORIES } from "../../constants";
import useAuthStore from "../../store/authStore";

const JudgePortal = () => {
  const [activeView, setActiveView] = useState("events");
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await getAdminEvents();
      // Filter active events
      const activeEvents = (res.events || []).filter((e) => e.isActive);
      setEvents(activeEvents);
    } catch (err) {
      console.error("Failed to fetch events:", err);
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setActiveView("pending");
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
      {/* Header */}
      <div className="bg-milk rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-dark-brown uppercase tracking-tight">
              Judge Portal
            </h1>
            <p className="text-dark-brown/60">
              Welcome, {user?.name}! Select an event to begin scoring.
            </p>
          </div>
          {selectedEvent && (
            <button
              onClick={() => {
                setSelectedEvent(null);
                setActiveView("events");
              }}
              className="px-4 py-2 bg-dark-brown/10 text-dark-brown font-bold text-sm uppercase rounded-xl hover:bg-dark-brown/20 transition-colors"
            >
              ← Back to Events
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs (when event selected) */}
      {selectedEvent && (
        <div className="bg-milk rounded-2xl p-2 flex gap-2">
          <button
            onClick={() => setActiveView("pending")}
            className={`flex-1 py-3 rounded-xl font-bold text-sm uppercase transition-colors ${
              activeView === "pending"
                ? "bg-dark-brown text-milk"
                : "text-dark-brown hover:bg-dark-brown/10"
            }`}
          >
            📋 Pending Teams
          </button>
          <button
            onClick={() => setActiveView("scored")}
            className={`flex-1 py-3 rounded-xl font-bold text-sm uppercase transition-colors ${
              activeView === "scored"
                ? "bg-dark-brown text-milk"
                : "text-dark-brown hover:bg-dark-brown/10"
            }`}
          >
            ✅ My Scores
          </button>
          <button
            onClick={() => setActiveView("leaderboard")}
            className={`flex-1 py-3 rounded-xl font-bold text-sm uppercase transition-colors ${
              activeView === "leaderboard"
                ? "bg-dark-brown text-milk"
                : "text-dark-brown hover:bg-dark-brown/10"
            }`}
          >
            🏆 Leaderboard
          </button>
        </div>
      )}

      {/* Events Grid */}
      {activeView === "events" && (
        <EventsGrid
          events={events}
          onSelect={handleSelectEvent}
          getCategoryInfo={getCategoryInfo}
        />
      )}

      {/* Pending Teams */}
      {activeView === "pending" && selectedEvent && (
        <PendingTeamsView
          event={selectedEvent}
          getCategoryInfo={getCategoryInfo}
        />
      )}

      {/* My Scores */}
      {activeView === "scored" && selectedEvent && (
        <MyScoredTeamsView
          event={selectedEvent}
          getCategoryInfo={getCategoryInfo}
        />
      )}

      {/* Leaderboard */}
      {activeView === "leaderboard" && selectedEvent && (
        <JudgeLeaderboardView
          event={selectedEvent}
          getCategoryInfo={getCategoryInfo}
        />
      )}
    </div>
  );
};

// Events Grid Component
const EventsGrid = ({ events, onSelect, getCategoryInfo }) => {
  return (
    <div className="space-y-4">
      <div className="bg-milk rounded-2xl p-6">
        <h2 className="text-lg font-bold text-dark-brown mb-2">Select Event to Score</h2>
        <p className="text-sm text-dark-brown/60">Choose the competition event you want to judge</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((event) => {
          const catInfo = getCategoryInfo(event.slug);
          return (
            <button
              key={event.id}
              onClick={() => onSelect(event)}
              className="bg-milk rounded-2xl p-6 text-left hover:shadow-xl transition-all group border-2 border-transparent hover:border-light-brown"
            >
              <div className="flex items-center gap-4 mb-4">
                <span
                  className="w-16 h-16 rounded-xl flex items-center justify-center text-4xl group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: `${catInfo.color || "#e3a458"}20` }}
                >
                  {catInfo.icon || "🎭"}
                </span>
                <div>
                  <h3 className="font-bold text-dark-brown text-lg">{event.name}</h3>
                  <p className="text-sm text-dark-brown/50">
                    {event.registeredTeams || 0} teams
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-dark-brown/10">
                <span className="text-sm font-bold text-light-brown group-hover:text-dark-brown transition-colors">
                  Click to judge →
                </span>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                  Active
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {events.length === 0 && (
        <div className="bg-milk rounded-2xl p-12 text-center">
          <span className="text-6xl mb-4 block">🎭</span>
          <h3 className="text-xl font-bold text-dark-brown mb-2">No Active Events</h3>
          <p className="text-dark-brown/50">
            There are currently no active events available for judging
          </p>
        </div>
      )}
    </div>
  );
};

// Pending Teams View
const PendingTeamsView = ({ event, getCategoryInfo }) => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [round, setRound] = useState(1);
  const [scoringTeam, setScoringTeam] = useState(null);

  useEffect(() => {
    fetchPendingTeams();
  }, [event.slug, round]);

  const fetchPendingTeams = async () => {
    try {
      setLoading(true);
      const res = await getJudgePendingTeams(event.slug, round);
      setTeams(res.teams || []);
    } catch (err) {
      console.error("Failed to fetch pending teams:", err);
      toast.error("Failed to load teams");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitScore = async (teamId, scores) => {
    try {
      await submitScore({ teamId, round, ...scores });
      toast.success("Score submitted successfully!");
      fetchPendingTeams();
      setScoringTeam(null);
    } catch (err) {
      toast.error("Failed to submit score");
    }
  };

  const catInfo = getCategoryInfo(event.slug);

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
              <h2 className="text-xl font-bold text-dark-brown">{event.name}</h2>
              <p className="text-sm text-dark-brown/60">
                {teams.length} team{teams.length !== 1 ? "s" : ""} pending your score
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm font-bold text-dark-brown/70">Round:</label>
            <select
              value={round}
              onChange={(e) => setRound(parseInt(e.target.value))}
              className="px-4 py-2 rounded-xl border-2 border-dark-brown/10 font-bold"
            >
              {[1, 2, 3, 4, 5].map((r) => (
                <option key={r} value={r}>Round {r}</option>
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
          {teams.map((team) => (
            <div
              key={team.id}
              className="bg-milk rounded-2xl p-5 hover:shadow-lg transition-all border-2 border-transparent hover:border-light-brown"
            >
              <div className="mb-3">
                <h4 className="font-bold text-dark-brown text-lg">{team.teamName}</h4>
                <p className="text-sm text-dark-brown/50">{team.collegeName}</p>
              </div>

              <div className="flex items-center gap-3 mb-4">
                <span className="text-xs text-dark-brown/50">
                  👥 {team._count?.members || 0} members
                </span>
                {team.registrationCode && (
                  <span className="text-xs font-mono bg-dark-brown/5 px-2 py-1 rounded">
                    {team.registrationCode}
                  </span>
                )}
              </div>

              <button
                onClick={() => setScoringTeam(team)}
                className="w-full py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold text-sm uppercase rounded-xl hover:shadow-lg transition-all"
              >
                📝 Score This Team
              </button>
            </div>
          ))}
        </div>
      )}

      {!loading && teams.length === 0 && (
        <div className="bg-milk rounded-2xl p-12 text-center">
          <span className="text-6xl mb-4 block">🎉</span>
          <h3 className="text-xl font-bold text-dark-brown mb-2">All Caught Up!</h3>
          <p className="text-dark-brown/50">You've scored all teams for Round {round}</p>
        </div>
      )}

      {/* Scoring Modal */}
      {scoringTeam && (
        <ScoringModal
          team={scoringTeam}
          round={round}
          onClose={() => setScoringTeam(null)}
          onSubmit={(scores) => handleSubmitScore(scoringTeam.id, scores)}
        />
      )}
    </div>
  );
};

// My Scored Teams View
const MyScoredTeamsView = ({ event, getCategoryInfo }) => {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyScores();
  }, [event.slug]);

  const fetchMyScores = async () => {
    try {
      setLoading(true);
      const res = await getJudgeScores();
      // Filter scores for this event
      const eventScores = (res.scores || []).filter(
        (s) => s.team?.competitionCategory === event.slug
      );
      setScores(eventScores);
    } catch (err) {
      console.error("Failed to fetch scores:", err);
      toast.error("Failed to load your scores");
    } finally {
      setLoading(false);
    }
  };

  const catInfo = getCategoryInfo(event.slug);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-milk rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <span
            className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
            style={{ backgroundColor: `${catInfo.color || "#e3a458"}20` }}
          >
            ✅
          </span>
          <div>
            <h2 className="text-xl font-bold text-dark-brown">My Scores - {event.name}</h2>
            <p className="text-sm text-dark-brown/60">
              You've scored {scores.length} team{scores.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Scores List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-light-brown border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-milk rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-brown/10">
                <th className="text-left p-4 font-bold text-dark-brown/70 uppercase text-xs">Team</th>
                <th className="text-center p-4 font-bold text-dark-brown/70 uppercase text-xs">Round</th>
                <th className="text-center p-4 font-bold text-dark-brown/70 uppercase text-xs">Creativity</th>
                <th className="text-center p-4 font-bold text-dark-brown/70 uppercase text-xs">Technique</th>
                <th className="text-center p-4 font-bold text-dark-brown/70 uppercase text-xs">Presentation</th>
                <th className="text-center p-4 font-bold text-dark-brown/70 uppercase text-xs">Teamwork</th>
                <th className="text-center p-4 font-bold text-dark-brown/70 uppercase text-xs">Overall</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((score) => (
                <tr key={score.id} className="border-b border-dark-brown/5 hover:bg-dark-brown/5">
                  <td className="p-4">
                    <p className="font-bold text-dark-brown">{score.team?.teamName}</p>
                    <p className="text-xs text-dark-brown/50">{score.team?.collegeName}</p>
                  </td>
                  <td className="p-4 text-center">
                    <span className="px-2 py-1 bg-light-brown/10 text-light-brown rounded-full text-sm font-bold">
                      R{score.round}
                    </span>
                  </td>
                  <td className="p-4 text-center font-bold text-dark-brown">{score.creativity}</td>
                  <td className="p-4 text-center font-bold text-dark-brown">{score.technique}</td>
                  <td className="p-4 text-center font-bold text-dark-brown">{score.presentation}</td>
                  <td className="p-4 text-center font-bold text-dark-brown">{score.teamwork}</td>
                  <td className="p-4 text-center">
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full font-bold">
                      {score.overall}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {scores.length === 0 && (
            <div className="p-12 text-center">
              <span className="text-5xl mb-4 block">📋</span>
              <h3 className="text-xl font-bold text-dark-brown mb-2">No Scores Yet</h3>
              <p className="text-dark-brown/50">You haven't scored any teams for this event</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Judge Leaderboard View
const JudgeLeaderboardView = ({ event, getCategoryInfo }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [round, setRound] = useState(1);

  useEffect(() => {
    fetchLeaderboard();
  }, [event.slug, round]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await getLeaderboard(event.slug, round);
      setLeaderboard(res.leaderboard || []);
    } catch (err) {
      console.error("Failed to fetch leaderboard:", err);
      toast.error("Failed to load leaderboard");
    } finally {
      setLoading(false);
    }
  };

  const catInfo = getCategoryInfo(event.slug);

  const getMedalEmoji = (rank) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return null;
  };

  const getRankStyle = (rank) => {
    if (rank === 1) return "bg-gradient-to-r from-yellow-100 to-yellow-50 border-yellow-300";
    if (rank === 2) return "bg-gradient-to-r from-gray-100 to-gray-50 border-gray-300";
    if (rank === 3) return "bg-gradient-to-r from-orange-100 to-orange-50 border-orange-300";
    return "bg-white border-dark-brown/10";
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
              <h2 className="text-xl font-bold text-dark-brown">{event.name} Leaderboard</h2>
              <p className="text-sm text-dark-brown/60">Round {round} Rankings</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm font-bold text-dark-brown/70">Round:</label>
            <select
              value={round}
              onChange={(e) => setRound(parseInt(e.target.value))}
              className="px-4 py-2 rounded-xl border-2 border-dark-brown/10 font-bold"
            >
              {[1, 2, 3, 4, 5].map((r) => (
                <option key={r} value={r}>Round {r}</option>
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
        <div className="space-y-3">
          {leaderboard.map((team, index) => {
            const rank = index + 1;
            const medal = getMedalEmoji(rank);
            const style = getRankStyle(rank);
            return (
              <div
                key={team.id}
                className={`flex items-center gap-4 p-5 rounded-2xl border-2 ${style} transition-all hover:shadow-lg`}
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-dark-brown/10">
                  {medal ? (
                    <span className="text-2xl">{medal}</span>
                  ) : (
                    <span className="text-xl font-bold text-dark-brown">{rank}</span>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-dark-brown text-lg">{team.teamName}</h4>
                  <p className="text-sm text-dark-brown/50">{team.collegeName}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-dark-brown">{team.avgScore}</p>
                  <p className="text-xs text-dark-brown/50">
                    from {team.totalJudges} judge{team.totalJudges !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
            );
          })}

          {leaderboard.length === 0 && (
            <div className="bg-milk rounded-2xl p-12 text-center">
              <span className="text-6xl mb-4 block">🏆</span>
              <h3 className="text-xl font-bold text-dark-brown mb-2">No Rankings Yet</h3>
              <p className="text-dark-brown/50">
                Teams will appear here once they receive scores
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Scoring Modal Component
const ScoringModal = ({ team, round, onClose, onSubmit }) => {
  const [scores, setScores] = useState({
    creativity: 0,
    technique: 0,
    presentation: 0,
    teamwork: 0,
    remarks: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    const numValue = parseFloat(value) || 0;
    const clampedValue = Math.min(100, Math.max(0, numValue));
    setScores((prev) => ({ ...prev, [field]: clampedValue }));
  };

  const calculateOverall = () => {
    const { creativity, technique, presentation, teamwork } = scores;
    return Math.round(((creativity + technique + presentation + teamwork) / 4) * 10) / 10;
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

  const ScoreSlider = ({ label, field, emoji }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-bold text-dark-brown/70">
          {emoji} {label}
        </label>
        <span className="text-xl font-bold text-dark-brown">{scores[field]}</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={scores[field]}
        onChange={(e) => handleChange(field, e.target.value)}
        className="w-full h-2 bg-dark-brown/10 rounded-full appearance-none cursor-pointer accent-light-brown"
      />
      <div className="flex justify-between text-xs text-dark-brown/40">
        <span>0</span>
        <span>50</span>
        <span>100</span>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-milk rounded-3xl p-6 md:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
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

        <div className="space-y-6">
          <ScoreSlider label="Creativity" field="creativity" emoji="🎨" />
          <ScoreSlider label="Technique" field="technique" emoji="⚡" />
          <ScoreSlider label="Presentation" field="presentation" emoji="🎯" />
          <ScoreSlider label="Teamwork" field="teamwork" emoji="🤝" />

          <div className="p-5 bg-gradient-to-r from-light-brown/20 to-mid-brown/20 rounded-2xl">
            <div className="flex justify-between items-center">
              <span className="font-bold text-dark-brown text-lg">Overall Score</span>
              <span className="text-4xl font-bold text-dark-brown">{calculateOverall()}</span>
            </div>
            <p className="text-xs text-dark-brown/50 mt-1">Average of all criteria</p>
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-2">
              💬 Remarks (Optional)
            </label>
            <textarea
              value={scores.remarks}
              onChange={(e) => setScores((prev) => ({ ...prev, remarks: e.target.value }))}
              placeholder="Share feedback for the team..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-4 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Score"}
            </button>
            <button
              onClick={onClose}
              className="px-6 py-4 bg-dark-brown/10 text-dark-brown font-bold uppercase rounded-xl hover:bg-dark-brown/20 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JudgePortal;
