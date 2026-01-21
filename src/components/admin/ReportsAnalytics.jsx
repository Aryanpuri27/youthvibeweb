import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import { getReportStats } from "../../services/api";
import { COMPETITION_CATEGORIES } from "../../constants";

const ReportsAnalytics = () => {
  const [reportType, setReportType] = useState("overview");
  const [dateRange, setDateRange] = useState("all");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [registrationTrend, setRegistrationTrend] = useState([]);
  const [paymentBreakdown, setPaymentBreakdown] = useState([]);
  const [collegeStats, setCollegeStats] = useState([]);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getReportStats(dateRange);
      setStats(res.stats || {});
      setCategoryBreakdown(res.categoryBreakdown || []);
      setRegistrationTrend(res.registrationTrend || []);
      setPaymentBreakdown(res.paymentBreakdown || []);
      setCollegeStats(res.collegeStats || []);
    } catch (err) {
      console.error("Failed to fetch reports:", err);
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleExport = (format) => {
    // Build CSV data
    if (format === "csv") {
      let csvContent = "Report Type,Metric,Value\n";
      csvContent += `Overview,Total Registrations,${stats?.totalRegistrations || 0}\n`;
      csvContent += `Overview,Total Revenue,₹${stats?.totalRevenue || 0}\n`;
      csvContent += `Overview,Paid Teams,${stats?.paidTeams || 0}\n`;
      csvContent += `Overview,Conversion Rate,${stats?.conversionRate || 0}%\n`;
      csvContent += `Overview,Top Category,${stats?.topCategory || "N/A"}\n`;
      csvContent += `Overview,Top College,${stats?.topCollege || "N/A"}\n`;

      categoryBreakdown.forEach((c) => {
        csvContent += `Category,${c.category},${c.count}\n`;
      });

      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `youthvibe-report-${dateRange}-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Report exported as CSV!");
    } else {
      toast.success(`Export as ${format.toUpperCase()} coming soon!`);
    }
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
      {/* Report Type Selection */}
      <div className="bg-milk rounded-2xl p-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "overview", label: "Overview", icon: "📊" },
              { id: "registrations", label: "Registrations", icon: "📝" },
              { id: "payments", label: "Payments", icon: "💰" },
              { id: "categories", label: "Categories", icon: "🎭" },
            ].map((type) => (
              <button
                key={type.id}
                onClick={() => setReportType(type.id)}
                className={`px-4 py-2 rounded-xl font-bold text-sm transition-colors flex items-center gap-2 ${
                  reportType === type.id
                    ? "bg-dark-brown text-milk"
                    : "bg-dark-brown/10 text-dark-brown hover:bg-dark-brown/20"
                }`}
              >
                <span>{type.icon}</span>
                {type.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 rounded-xl border-2 border-dark-brown/10 font-bold text-sm focus:outline-none"
            >
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="all">All Time</option>
            </select>
          </div>
        </div>
      </div>

      {/* Overview Report */}
      {reportType === "overview" && (
        <OverviewReport
          stats={stats}
          registrationTrend={registrationTrend}
          categoryBreakdown={categoryBreakdown}
        />
      )}
      {reportType === "registrations" && (
        <RegistrationsReport stats={stats} collegeStats={collegeStats} />
      )}
      {reportType === "payments" && (
        <PaymentsReport stats={stats} paymentBreakdown={paymentBreakdown} />
      )}
      {reportType === "categories" && (
        <CategoriesReport categoryBreakdown={categoryBreakdown} />
      )}

      {/* Export Options */}
      <div className="bg-milk rounded-2xl p-6">
        <h3 className="font-bold text-dark-brown mb-4">Export Report</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleExport("pdf")}
            className="px-4 py-2 bg-red/10 text-red font-bold text-sm uppercase rounded-lg hover:bg-red/20 transition-colors flex items-center gap-2"
          >
            📄 Export PDF
          </button>
          <button
            onClick={() => handleExport("excel")}
            className="px-4 py-2 bg-green-100 text-green-700 font-bold text-sm uppercase rounded-lg hover:bg-green-200 transition-colors flex items-center gap-2"
          >
            📊 Export Excel
          </button>
          <button
            onClick={() => handleExport("csv")}
            className="px-4 py-2 bg-blue-100 text-blue-700 font-bold text-sm uppercase rounded-lg hover:bg-blue-200 transition-colors flex items-center gap-2"
          >
            📋 Export CSV
          </button>
        </div>
      </div>
    </div>
  );
};

// Overview Report
const OverviewReport = ({ stats, registrationTrend, categoryBreakdown }) => {
  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <MetricCard
          label="Total Registrations"
          value={stats?.totalRegistrations || 0}
          icon="📝"
        />
        <MetricCard
          label="Total Revenue"
          value={`₹${((stats?.totalRevenue || 0) / 1000).toFixed(1)}K`}
          icon="💰"
        />
        <MetricCard
          label="Avg. Team Size"
          value={stats?.avgTeamSize || 0}
          icon="👥"
        />
        <MetricCard
          label="Conversion Rate"
          value={`${stats?.conversionRate || 0}%`}
          icon="📈"
        />
        <MetricCard
          label="Top Category"
          value={stats?.topCategory || "N/A"}
          icon="🏆"
        />
        <MetricCard
          label="Top College"
          value={stats?.topCollege || "N/A"}
          icon="🎓"
        />
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Registrations Trend */}
        <div className="bg-milk rounded-2xl p-6">
          <h4 className="font-bold text-dark-brown mb-4">
            Registrations (Last 7 Days)
          </h4>
          <div className="space-y-2">
            {registrationTrend.map((day, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs text-dark-brown/50 w-20">
                  {day.date}
                </span>
                <div className="flex-1 h-6 bg-dark-brown/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-light-brown to-mid-brown rounded-full transition-all"
                    style={{
                      width: `${Math.max(5, (day.count / Math.max(...registrationTrend.map((d) => d.count), 1)) * 100)}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-bold text-dark-brown w-8 text-right">
                  {day.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-milk rounded-2xl p-6">
          <h4 className="font-bold text-dark-brown mb-4">Category Breakdown</h4>
          <div className="space-y-2">
            {categoryBreakdown.map((cat, i) => {
              const catInfo =
                COMPETITION_CATEGORIES.find((c) => c.id === cat.category) || {};
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-lg">{catInfo.icon || "🎭"}</span>
                  <span className="text-sm text-dark-brown flex-1">
                    {catInfo.name || cat.category}
                  </span>
                  <span className="text-sm font-bold text-dark-brown">
                    {cat.count}
                  </span>
                </div>
              );
            })}
            {categoryBreakdown.length === 0 && (
              <p className="text-center text-dark-brown/50 py-8">
                No data available
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Registrations Report
const RegistrationsReport = ({ stats, collegeStats }) => {
  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          label="Total"
          value={stats?.totalRegistrations || 0}
          icon="📊"
        />
        <MetricCard label="Paid" value={stats?.paidTeams || 0} icon="✅" />
        <MetricCard
          label="Submitted"
          value={stats?.submittedTeams || 0}
          icon="📝"
        />
        <MetricCard
          label="Conversion"
          value={`${stats?.conversionRate || 0}%`}
          icon="📈"
        />
      </div>

      {/* Top Colleges */}
      <div className="bg-milk rounded-2xl p-6">
        <h4 className="font-bold text-dark-brown mb-4">Top 10 Colleges</h4>
        <div className="space-y-3">
          {collegeStats.map((college, i) => (
            <div
              key={i}
              className="flex items-center gap-4 p-3 bg-dark-brown/5 rounded-xl"
            >
              <span className="w-8 h-8 rounded-full bg-light-brown/20 flex items-center justify-center text-sm font-bold text-dark-brown">
                {i + 1}
              </span>
              <span className="flex-1 text-dark-brown font-medium">
                {college.college}
              </span>
              <span className="px-3 py-1 bg-light-brown/10 text-light-brown rounded-full text-sm font-bold">
                {college.count} teams
              </span>
            </div>
          ))}
          {collegeStats.length === 0 && (
            <p className="text-center text-dark-brown/50 py-8">
              No data available
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// Payments Report
const PaymentsReport = ({ stats, paymentBreakdown }) => {
  const getStatusStyle = (status) => {
    switch (status) {
      case "SUCCESS":
        return "bg-green-100 text-green-700";
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "FAILED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <MetricCard
          label="Total Revenue"
          value={`₹${((stats?.totalRevenue || 0) / 1000).toFixed(1)}K`}
          icon="💰"
        />
        <MetricCard
          label="Paid Teams"
          value={stats?.paidTeams || 0}
          icon="✅"
        />
        <MetricCard
          label="Conversion Rate"
          value={`${stats?.conversionRate || 0}%`}
          icon="📈"
        />
      </div>

      {/* Payment Breakdown */}
      <div className="bg-milk rounded-2xl p-6">
        <h4 className="font-bold text-dark-brown mb-4">
          Payment Status Breakdown
        </h4>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {paymentBreakdown.map((p, i) => (
            <div
              key={i}
              className={`p-5 rounded-xl ${getStatusStyle(p.status)}`}
            >
              <p className="text-sm font-bold opacity-70 uppercase">
                {p.status}
              </p>
              <p className="text-3xl font-bold mt-1">{p.count}</p>
              <p className="text-sm mt-1">₹{(p.total || 0).toLocaleString()}</p>
            </div>
          ))}
          {paymentBreakdown.length === 0 && (
            <div className="col-span-full text-center text-dark-brown/50 py-8">
              No payment data available
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Categories Report
const CategoriesReport = ({ categoryBreakdown }) => {
  const total = categoryBreakdown.reduce((sum, c) => sum + c.count, 0);

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categoryBreakdown.map((cat, i) => {
          const catInfo =
            COMPETITION_CATEGORIES.find((c) => c.id === cat.category) || {};
          const percentage =
            total > 0 ? Math.round((cat.count / total) * 100) : 0;
          return (
            <div
              key={i}
              className="bg-milk rounded-2xl p-6 hover:shadow-lg transition-all"
              style={{ borderLeft: `4px solid ${catInfo.color || "#e3a458"}` }}
            >
              <div className="flex items-center gap-3 mb-4">
                <span
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{ backgroundColor: `${catInfo.color || "#e3a458"}20` }}
                >
                  {catInfo.icon || "🎭"}
                </span>
                <div>
                  <h4 className="font-bold text-dark-brown">
                    {catInfo.name || cat.category}
                  </h4>
                  <p className="text-xs text-dark-brown/50">
                    {percentage}% of total
                  </p>
                </div>
              </div>
              <div className="flex items-end justify-between">
                <p className="text-4xl font-bold text-dark-brown">
                  {cat.count}
                </p>
                <p className="text-sm text-dark-brown/50">teams</p>
              </div>
              <div className="mt-4 h-2 bg-dark-brown/10 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: catInfo.color || "#e3a458",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {categoryBreakdown.length === 0 && (
        <div className="bg-milk rounded-2xl p-12 text-center">
          <span className="text-5xl mb-4 block">🎭</span>
          <h3 className="text-xl font-bold text-dark-brown mb-2">
            No Category Data
          </h3>
          <p className="text-dark-brown/50">
            Category statistics will appear once teams register
          </p>
        </div>
      )}
    </div>
  );
};

// Metric Card Component
const MetricCard = ({ label, value, icon }) => {
  return (
    <div className="bg-milk rounded-2xl p-5 hover:shadow-lg transition-all">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-dark-brown/60 font-medium">{label}</span>
        <span className="text-lg">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-dark-brown truncate">{value}</p>
    </div>
  );
};

export default ReportsAnalytics;
