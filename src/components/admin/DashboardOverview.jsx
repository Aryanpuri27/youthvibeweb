import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  getDashboardStats,
  getRecentActivity,
  getAdminEvents,
} from "../../services/api";
import { COMPETITION_CATEGORIES } from "../../constants";

const DashboardOverview = () => {
  const [stats, setStats] = useState(null);
  const [categoryStats, setCategoryStats] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsRes, activityRes, eventsRes] = await Promise.all([
        getDashboardStats(),
        getRecentActivity(10),
        getAdminEvents(),
      ]);

      setStats(statsRes);
      setRecentActivity(activityRes.activities || []);
      setEvents(eventsRes.events || []);

      // Map category stats from response
      const catStats = COMPETITION_CATEGORIES.map((cat) => ({
        ...cat,
        teams: statsRes.byCategory?.[cat.id] || 0,
      }));
      setCategoryStats(catStats);
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
      setError(err.message);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-light-brown border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-dark-brown/60 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <span className="text-5xl mb-4 block">⚠️</span>
          <p className="text-dark-brown/60 font-medium mb-4">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-6 py-2 bg-light-brown text-white rounded-xl font-bold hover:bg-mid-brown transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Teams"
          value={stats?.total || 0}
          icon="👥"
          color="bg-blue-500"
          trend={`${stats?.draft || 0} drafts`}
        />
        <StatCard
          label="Paid Teams"
          value={stats?.paid || 0}
          icon="✅"
          color="bg-green-500"
          trend={
            stats?.total > 0
              ? `${Math.round((stats.paid / stats.total) * 100)}% conversion`
              : "0%"
          }
        />
        <StatCard
          label="Submitted"
          value={stats?.submitted || 0}
          icon="📝"
          color="bg-yellow-500"
          trend="Pending payment"
        />
        <StatCard
          label="Total Revenue"
          value={`₹${((stats?.totalRevenue || 0) / 1000).toFixed(1)}K`}
          icon="💰"
          color="bg-purple-500"
          trend={`${stats?.paid || 0} payments`}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Category Breakdown */}
        <div className="lg:col-span-2 bg-milk rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-dark-brown uppercase tracking-tight">
              Category Breakdown
            </h3>
            <Link
              to="/admin/teams"
              className="text-sm font-medium text-light-brown hover:text-mid-brown transition-colors"
            >
              View All Teams →
            </Link>
          </div>

          <div className="space-y-4">
            {categoryStats.map((cat) => {
              const maxTeams = 50; // For progress bar calculation
              return (
                <div
                  key={cat.id}
                  className="flex items-center gap-4 p-3 bg-dark-brown/5 rounded-xl hover:bg-dark-brown/10 transition-colors"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{ backgroundColor: `${cat.color}20` }}
                  >
                    {cat.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-dark-brown">
                        {cat.name}
                      </span>
                      <span className="text-sm font-medium text-dark-brown/60">
                        {cat.teams} team{cat.teams !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="w-full bg-dark-brown/10 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min((cat.teams / maxTeams) * 100, 100)}%`,
                          backgroundColor: cat.color,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {categoryStats.every((c) => c.teams === 0) && (
            <div className="text-center py-8">
              <span className="text-4xl mb-2 block">📭</span>
              <p className="text-dark-brown/50">No registrations yet</p>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-milk rounded-2xl p-6">
          <h3 className="text-lg font-bold text-dark-brown uppercase tracking-tight mb-6">
            Recent Activity
          </h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto">
            {recentActivity.length > 0 ? (
              recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 pb-4 border-b border-dark-brown/5 last:border-0"
                >
                  <div className="w-10 h-10 rounded-full bg-dark-brown/10 flex items-center justify-center text-lg shrink-0">
                    {activity.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-dark-brown font-medium leading-snug">
                      {activity.message}
                    </p>
                    <p className="text-xs text-dark-brown/50 mt-1">
                      {formatTimeAgo(activity.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <span className="text-4xl mb-2 block">📭</span>
                <p className="text-dark-brown/50 text-sm">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Events Overview */}
      <div className="bg-milk rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-dark-brown uppercase tracking-tight">
            Events Overview
          </h3>
          <Link
            to="/admin/events"
            className="px-4 py-2 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold text-sm uppercase rounded-xl hover:shadow-lg transition-all"
          >
            Manage Events
          </Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {events.slice(0, 4).map((event) => {
            const catInfo =
              COMPETITION_CATEGORIES.find((c) => c.id === event.slug) || {};
            return (
              <div
                key={event.id}
                className="p-4 bg-dark-brown/5 rounded-xl hover:bg-dark-brown/10 transition-colors"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                    style={{
                      backgroundColor: `${catInfo.color || "#e3a458"}20`,
                    }}
                  >
                    {catInfo.icon || "🎭"}
                  </span>
                  <div>
                    <h4 className="font-bold text-dark-brown text-sm">
                      {event.name}
                    </h4>
                    <p className="text-xs text-dark-brown/50">
                      {event.registeredTeams || 0} teams
                    </p>
                  </div>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-dark-brown/60">
                    Entry: ₹{event.basePrice}
                  </span>
                  <span
                    className={
                      event.isActive ? "text-green-600" : "text-red-500"
                    }
                  >
                    {event.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        {events.length === 0 && (
          <div className="text-center py-8">
            <span className="text-4xl mb-2 block">🎭</span>
            <p className="text-dark-brown/50">No events configured</p>
            <Link
              to="/admin/events"
              className="inline-block mt-4 px-4 py-2 bg-light-brown text-white font-bold text-sm rounded-xl"
            >
              Add First Event
            </Link>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-milk rounded-2xl p-6">
        <h3 className="text-lg font-bold text-dark-brown uppercase tracking-tight mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/admin/teams">
            <QuickActionButton
              icon="👥"
              label="View Teams"
              color="bg-blue-500"
            />
          </Link>
          <Link to="/admin/payments">
            <QuickActionButton
              icon="💰"
              label="Payments"
              color="bg-green-500"
            />
          </Link>
          <Link to="/admin/judges">
            <QuickActionButton
              icon="⚖️"
              label="Scoring"
              color="bg-purple-500"
            />
          </Link>
          <Link to="/admin/settings">
            <QuickActionButton
              icon="⚙️"
              label="Settings"
              color="bg-orange-500"
            />
          </Link>
        </div>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ label, value, icon, color, trend }) => (
  <div className="bg-milk rounded-2xl p-5 hover:shadow-lg transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-dark-brown/50 uppercase tracking-wide">
          {label}
        </p>
        <p className="text-2xl md:text-3xl font-bold text-dark-brown mt-1">
          {value}
        </p>
        {trend && (
          <p className="text-xs text-dark-brown/60 mt-2 font-medium">{trend}</p>
        )}
      </div>
      <div
        className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center text-white text-xl`}
      >
        {icon}
      </div>
    </div>
  </div>
);

// Quick Action Button
const QuickActionButton = ({ icon, label, color }) => (
  <div
    className={`flex flex-col items-center gap-2 p-4 rounded-xl hover:shadow-lg transition-all ${color}/10 hover:${color}/20 group cursor-pointer`}
  >
    <span className="text-3xl group-hover:scale-110 transition-transform">
      {icon}
    </span>
    <span className="text-sm font-medium text-dark-brown">{label}</span>
  </div>
);

export default DashboardOverview;
