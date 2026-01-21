import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import { getAdminPayments, verifyPaymentManually } from "../../services/api";
import { PAYMENT_STATUS } from "../../constants";

const PaymentsManagement = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [totals, setTotals] = useState({});
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
  });

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
      };
      if (statusFilter) params.status = statusFilter;

      const res = await getAdminPayments(params);
      setPayments(res.payments || []);
      setTotals(res.totals || {});
      setPagination((prev) => ({ ...prev, total: res.total }));
    } catch (err) {
      console.error("Failed to fetch payments:", err);
      toast.error("Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, statusFilter]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const filteredPayments = payments.filter((payment) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      payment.transactionId?.toLowerCase().includes(query) ||
      payment.team?.teamName?.toLowerCase().includes(query) ||
      payment.team?.leaderEmail?.toLowerCase().includes(query)
    );
  });

  const calculateTotals = () => {
    const successTotal = totals.SUCCESS?.amount || 0;
    const pendingTotal = totals.PENDING?.amount || 0;
    const failedTotal = totals.FAILED?.amount || 0;
    const successCount = totals.SUCCESS?.count || 0;
    const pendingCount = totals.PENDING?.count || 0;
    const failedCount = totals.FAILED?.count || 0;
    const refundedCount = totals.REFUNDED?.count || 0;

    return {
      successTotal,
      pendingTotal,
      failedTotal,
      totalCount: successCount + pendingCount + failedCount + refundedCount,
    };
  };

  const stats = calculateTotals();

  const handleManualVerify = async () => {
    const registrationId = prompt("Enter Registration ID (UUID):");
    if (!registrationId) return;

    const amount = prompt("Enter payment amount (₹):");
    if (!amount) return;

    const transactionId = prompt("Enter transaction ID (optional):");
    const notes = prompt("Enter notes (optional):");

    try {
      await verifyPaymentManually(
        registrationId,
        transactionId,
        parseFloat(amount),
        notes,
      );
      toast.success("Payment verified successfully!");
      fetchPayments();
    } catch (err) {
      toast.error("Failed to verify payment: " + err.message);
    }
  };

  const handleExport = () => {
    // Create CSV data
    const headers = [
      "Transaction ID",
      "Team Name",
      "Email",
      "Amount",
      "Status",
      "Gateway",
      "Date",
    ];
    const rows = filteredPayments.map((p) => [
      p.transactionId,
      p.team?.teamName || "",
      p.team?.leaderEmail || "",
      p.amount,
      p.status,
      p.gateway,
      new Date(p.createdAt).toLocaleString(),
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payments-export-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Payments exported!");
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          label="Total Collected"
          value={`₹${stats.successTotal.toLocaleString()}`}
          icon="💰"
          color="bg-green-500"
          count={totals.SUCCESS?.count || 0}
        />
        <SummaryCard
          label="Pending"
          value={`₹${stats.pendingTotal.toLocaleString()}`}
          icon="⏳"
          color="bg-yellow-500"
          count={totals.PENDING?.count || 0}
        />
        <SummaryCard
          label="Failed"
          value={`₹${stats.failedTotal.toLocaleString()}`}
          icon="❌"
          color="bg-red-500"
          count={totals.FAILED?.count || 0}
        />
        <SummaryCard
          label="Total Transactions"
          value={stats.totalCount}
          icon="📊"
          color="bg-blue-500"
        />
      </div>

      {/* Filters */}
      <div className="bg-milk rounded-2xl p-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-brown/40">
                🔍
              </span>
              <input
                type="text"
                placeholder="Search by transaction ID, team, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-dark-brown/10 bg-white font-paragraph focus:outline-none focus:border-light-brown"
              />
            </div>
          </div>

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
              <option value="SUCCESS">Success</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>

            <button
              onClick={handleManualVerify}
              className="px-4 py-2.5 bg-green-500 text-white font-bold text-sm uppercase rounded-xl hover:bg-green-600 transition-colors"
            >
              ✅ Manual Verify
            </button>

            <button
              onClick={handleExport}
              className="px-4 py-2.5 bg-dark-brown text-milk font-bold text-sm uppercase rounded-xl hover:bg-dark-brown/90 transition-colors flex items-center gap-2"
            >
              📊 Export
            </button>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-milk rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-light-brown border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead className="bg-dark-brown/5">
                  <tr>
                    <th className="px-4 py-4 text-left text-xs font-bold text-dark-brown/50 uppercase">
                      Transaction ID
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-dark-brown/50 uppercase">
                      Team
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-dark-brown/50 uppercase">
                      Amount
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-dark-brown/50 uppercase">
                      Gateway
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-dark-brown/50 uppercase">
                      Status
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-dark-brown/50 uppercase">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-brown/5">
                  {filteredPayments.map((payment) => {
                    const statusInfo = PAYMENT_STATUS[payment.status] || {};
                    return (
                      <tr
                        key={payment.id}
                        className="hover:bg-light-brown/5 transition-colors"
                      >
                        <td className="px-4 py-4">
                          <span className="font-mono text-sm text-dark-brown">
                            {payment.transactionId}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div>
                            <p className="font-bold text-dark-brown">
                              {payment.team?.teamName || "N/A"}
                            </p>
                            <p className="text-xs text-dark-brown/50">
                              {payment.team?.leaderEmail || ""}
                            </p>
                            {payment.team?.registrationCode && (
                              <p className="text-xs font-mono text-light-brown">
                                {payment.team.registrationCode}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="font-bold text-dark-brown text-lg">
                            ₹{payment.amount}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-dark-brown capitalize">
                            {payment.gateway}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusInfo.color || "bg-gray-100 text-gray-700"}`}
                          >
                            {statusInfo.label || payment.status}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-dark-brown/70">
                            {formatDate(payment.createdAt)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Empty State */}
            {filteredPayments.length === 0 && (
              <div className="py-12 text-center">
                <span className="text-5xl">💳</span>
                <p className="mt-4 font-paragraph text-dark-brown/50">
                  No payments found
                </p>
              </div>
            )}

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-dark-brown/5 flex items-center justify-between">
              <p className="text-sm text-dark-brown/50">
                Showing {filteredPayments.length} of {pagination.total} payments
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setPagination((prev) => ({ ...prev, page: prev.page - 1 }))
                  }
                  disabled={pagination.page <= 1}
                  className="px-4 py-2 bg-dark-brown/10 text-dark-brown font-bold text-sm rounded-lg hover:bg-dark-brown/20 transition-colors disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() =>
                    setPagination((prev) => ({ ...prev, page: prev.page + 1 }))
                  }
                  disabled={filteredPayments.length < pagination.limit}
                  className="px-4 py-2 bg-dark-brown text-milk font-bold text-sm rounded-lg hover:bg-dark-brown/90 transition-colors disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Summary Card Component
const SummaryCard = ({ label, value, icon, color, count }) => (
  <div className="bg-milk rounded-2xl p-5 hover:shadow-lg transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-dark-brown/50 uppercase tracking-wide">
          {label}
        </p>
        <p className="text-2xl md:text-3xl font-bold text-dark-brown mt-1">
          {value}
        </p>
        {count !== undefined && (
          <p className="text-xs text-dark-brown/60 mt-2 font-medium">
            {count} transactions
          </p>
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

export default PaymentsManagement;
