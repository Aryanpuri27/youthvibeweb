import { useState } from "react";
import { toast, Toaster } from "react-hot-toast";
import useRegistrationStore from "../store/registrationStore";

const CATEGORY_LABELS = {
  music: "🎵 Music",
  dance: "💃 Dance",
  technical: "💻 Technical",
  arts: "🎨 Arts",
};

const Dashboard = () => {
  const {
    leaderData,
    documents,
    documentPreviews,
    teamMembers,
    status,
    paymentStatus,
    registrationCode,
    getGenderRatio,
    createdAt,
  } = useRegistrationStore();

  const [activeTab, setActiveTab] = useState("overview");
  const genderRatio = getGenderRatio();

  const handleResendReceipt = () => {
    toast.success("Receipt sent to your email!");
  };

  const handleRequestCorrection = () => {
    toast.success("Correction request submitted. Our team will contact you.");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PAID":
        return "bg-green-500";
      case "SUBMITTED":
        return "bg-yellow-500";
      default:
        return "bg-gray-400";
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case "SUCCESS":
        return "bg-green-500 text-white";
      case "PENDING":
        return "bg-yellow-500 text-dark-brown";
      case "FAILED":
        return "bg-red text-white";
      default:
        return "bg-gray-400 text-white";
    }
  };

  return (
    <section className="min-h-screen bg-main-bg py-20 px-4 md:px-8">
      <Toaster position="top-right" />

      <div className="max-w-6xl mx-auto">
        {/* Header with Team Logo */}
        <div className="bg-gradient-to-r from-dark-brown to-mid-brown rounded-3xl p-8 mb-8 text-milk">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Team Logo */}
            {documentPreviews.teamLogo ? (
              <img
                src={documentPreviews.teamLogo}
                alt="Team Logo"
                className="w-24 h-24 rounded-2xl object-cover border-4 border-white/20 shadow-xl"
              />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-white/10 flex items-center justify-center text-5xl">
                🏆
              </div>
            )}

            <div className="text-center md:text-left flex-1">
              <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-tight mb-2">
                {leaderData.teamName || "Your Team"}
              </h1>
              <p className="opacity-80 font-paragraph mb-3">
                {leaderData.collegeName || "College Name"}
              </p>
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <span className="px-4 py-1 bg-white/20 rounded-full text-sm font-bold uppercase">
                  {CATEGORY_LABELS[leaderData.competitionCategory] ||
                    "Category"}
                </span>
                <span
                  className={`px-4 py-1 rounded-full text-sm font-bold uppercase ${getStatusColor(
                    status
                  )}`}
                >
                  {status}
                </span>
              </div>
            </div>

            {/* Registration Code */}
            {registrationCode && (
              <div className="text-center md:text-right">
                <p className="text-xs uppercase opacity-60 mb-1">
                  Registration Code
                </p>
                <p className="text-2xl font-bold tracking-wider">
                  {registrationCode}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Payment Status Banner */}
        {status === "SUBMITTED" && (
          <div
            className={`mb-8 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 ${
              paymentStatus === "PENDING"
                ? "bg-yellow-100 border-2 border-yellow-300"
                : paymentStatus === "SUCCESS"
                ? "bg-green-100 border-2 border-green-300"
                : "bg-red-100 border-2 border-red-300"
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="text-4xl">
                {paymentStatus === "PENDING"
                  ? "⏳"
                  : paymentStatus === "SUCCESS"
                  ? "✅"
                  : "❌"}
              </span>
              <div>
                <h3 className="font-bold text-dark-brown uppercase">
                  Payment {paymentStatus}
                </h3>
                <p className="font-paragraph text-dark-brown/70 text-sm">
                  {paymentStatus === "PENDING"
                    ? "Complete your payment to confirm registration"
                    : paymentStatus === "SUCCESS"
                    ? "Your registration is confirmed!"
                    : "Payment failed. Please try again."}
                </p>
              </div>
            </div>
            {paymentStatus === "PENDING" && (
              <button className="px-8 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all">
                Pay Now
              </button>
            )}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {["overview", "members", "documents"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-xl font-bold uppercase text-sm transition-all whitespace-nowrap ${
                activeTab === tab
                  ? "bg-milk text-dark-brown"
                  : "bg-white/10 text-milk hover:bg-white/20"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-milk rounded-3xl p-6 md:p-8">
          {activeTab === "overview" && (
            <OverviewTab
              leaderData={leaderData}
              teamMembers={teamMembers}
              genderRatio={genderRatio}
              createdAt={createdAt}
              onResendReceipt={handleResendReceipt}
              onRequestCorrection={handleRequestCorrection}
              paymentStatus={paymentStatus}
            />
          )}

          {activeTab === "members" && (
            <MembersTab teamMembers={teamMembers} genderRatio={genderRatio} />
          )}

          {activeTab === "documents" && (
            <DocumentsTab
              documents={documents}
              documentPreviews={documentPreviews}
            />
          )}
        </div>
      </div>
    </section>
  );
};

// Overview Tab Component
const OverviewTab = ({
  leaderData,
  teamMembers,
  genderRatio,
  createdAt,
  onResendReceipt,
  onRequestCorrection,
  paymentStatus,
}) => (
  <div className="space-y-8">
    {/* Quick Stats */}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatCard label="Team Size" value={teamMembers.length} icon="👥" />
      <StatCard label="Male" value={genderRatio.male} icon="👨" />
      <StatCard label="Female" value={genderRatio.female} icon="👩" />
      <StatCard label="Other" value={genderRatio.other} icon="🧑" />
    </div>

    {/* Leader Info */}
    <div>
      <h3 className="text-lg font-bold text-dark-brown uppercase tracking-tight mb-4 flex items-center gap-2">
        <span>👤</span> Team Leader
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 bg-white rounded-xl border border-dark-brown/10">
        <InfoRow label="Full Name" value={leaderData.fullName} />
        <InfoRow label="Email" value={leaderData.email} />
        <InfoRow label="Phone" value={leaderData.phone} />
        <InfoRow label="WhatsApp" value={leaderData.whatsapp} icon="📱" />
        <InfoRow label="Gender" value={leaderData.gender} />
        <InfoRow
          label="Registered"
          value={createdAt ? new Date(createdAt).toLocaleDateString() : "—"}
        />
      </div>
    </div>

    {/* Actions */}
    <div className="flex flex-wrap gap-4">
      <button
        onClick={onResendReceipt}
        className="px-6 py-3 bg-white border-2 border-dark-brown/20 text-dark-brown font-bold uppercase text-sm rounded-xl hover:bg-dark-brown/5 transition-all flex items-center gap-2"
      >
        <span>📧</span> Resend Receipt
      </button>
      {paymentStatus !== "SUCCESS" && (
        <button
          onClick={onRequestCorrection}
          className="px-6 py-3 bg-white border-2 border-dark-brown/20 text-dark-brown font-bold uppercase text-sm rounded-xl hover:bg-dark-brown/5 transition-all flex items-center gap-2"
        >
          <span>✏️</span> Request Correction
        </button>
      )}
    </div>
  </div>
);

// Members Tab Component
const MembersTab = ({ teamMembers, genderRatio }) => (
  <div>
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-lg font-bold text-dark-brown uppercase tracking-tight">
        Team Members ({teamMembers.length})
      </h3>
      <div className="flex gap-3">
        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-bold">
          👨 {genderRatio.male}
        </span>
        <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm font-bold">
          👩 {genderRatio.female}
        </span>
        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-bold">
          🧑 {genderRatio.other}
        </span>
      </div>
    </div>

    <div className="overflow-x-auto rounded-xl border border-dark-brown/10">
      <table className="w-full min-w-[700px]">
        <thead className="bg-dark-brown/5">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-bold text-dark-brown/50 uppercase">
              #
            </th>
            <th className="px-4 py-3 text-left text-xs font-bold text-dark-brown/50 uppercase">
              Name
            </th>
            <th className="px-4 py-3 text-left text-xs font-bold text-dark-brown/50 uppercase">
              Email
            </th>
            <th className="px-4 py-3 text-left text-xs font-bold text-dark-brown/50 uppercase">
              Phone
            </th>
            <th className="px-4 py-3 text-left text-xs font-bold text-dark-brown/50 uppercase">
              WhatsApp
            </th>
            <th className="px-4 py-3 text-left text-xs font-bold text-dark-brown/50 uppercase">
              Gender
            </th>
            <th className="px-4 py-3 text-left text-xs font-bold text-dark-brown/50 uppercase">
              Dept
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-dark-brown/5">
          {teamMembers.map((member, index) => (
            <tr key={member.id || index} className="hover:bg-light-brown/5">
              <td className="px-4 py-3 text-sm text-dark-brown/50">
                {index + 1}
              </td>
              <td className="px-4 py-3 text-sm font-paragraph text-dark-brown font-medium">
                {member.fullName || "—"}
              </td>
              <td className="px-4 py-3 text-sm font-paragraph text-dark-brown/70">
                {member.email || "—"}
              </td>
              <td className="px-4 py-3 text-sm font-paragraph text-dark-brown/70">
                {member.phone || "—"}
              </td>
              <td className="px-4 py-3 text-sm font-paragraph text-dark-brown/70">
                {member.whatsapp || "—"}
              </td>
              <td className="px-4 py-3 text-sm font-paragraph text-dark-brown/70">
                {member.gender || "—"}
              </td>
              <td className="px-4 py-3 text-sm font-paragraph text-dark-brown/70">
                {member.department || "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

// Documents Tab Component
const DocumentsTab = ({ documents, documentPreviews }) => (
  <div>
    <h3 className="text-lg font-bold text-dark-brown uppercase tracking-tight mb-6">
      Uploaded Documents
    </h3>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <DocumentCard
        label="University ID Card"
        file={documents.idCard}
        preview={documentPreviews.idCard}
        status="Verified"
      />
      <DocumentCard
        label="Bonafide Certificate"
        file={documents.bonafide}
        preview={documentPreviews.bonafide}
        status="Verified"
      />
      <DocumentCard
        label="Team Logo"
        file={documents.teamLogo}
        preview={documentPreviews.teamLogo}
        status={documents.teamLogo ? "Uploaded" : "Not provided"}
        isOptional
      />
    </div>
  </div>
);

// Helper Components
const StatCard = ({ label, value, icon }) => (
  <div className="p-4 bg-white rounded-xl border border-dark-brown/10 text-center">
    <span className="text-2xl">{icon}</span>
    <p className="text-3xl font-bold text-dark-brown mt-2">{value}</p>
    <p className="text-xs font-paragraph text-dark-brown/50 uppercase">
      {label}
    </p>
  </div>
);

const InfoRow = ({ label, value, icon }) => (
  <div>
    <p className="font-paragraph text-dark-brown/50 text-xs uppercase mb-1">
      {label}
    </p>
    <p className="font-paragraph text-dark-brown font-medium flex items-center gap-1">
      {icon && <span>{icon}</span>}
      {value || "—"}
    </p>
  </div>
);

const DocumentCard = ({ label, file, preview, status, isOptional }) => (
  <div className="p-6 bg-white rounded-xl border border-dark-brown/10">
    <div className="flex items-center gap-4 mb-4">
      {file && preview && !file.type?.includes("pdf") ? (
        <img
          src={preview}
          alt={label}
          className="w-16 h-16 rounded-xl object-cover border border-dark-brown/10"
        />
      ) : (
        <div className="w-16 h-16 rounded-xl bg-milk flex items-center justify-center text-3xl">
          {file?.type?.includes("pdf")
            ? "📄"
            : file
            ? "📁"
            : isOptional
            ? "➖"
            : "❌"}
        </div>
      )}
      <div>
        <p className="font-bold text-dark-brown">{label}</p>
        <p
          className={`text-xs font-paragraph ${
            file ? "text-green-600" : isOptional ? "text-gray-500" : "text-red"
          }`}
        >
          ✓ {status}
        </p>
      </div>
    </div>
    {file && (
      <button className="w-full py-2 text-sm font-bold text-light-brown hover:text-mid-brown uppercase transition-colors">
        View Document
      </button>
    )}
  </div>
);

export default Dashboard;
