import { useState } from "react";
import { toast } from "react-hot-toast";
import useRegistrationStore from "../../store/registrationStore";
import { generateSampleTemplate } from "../../utils/excelParser";

const CATEGORY_LABELS = {
  music: "🎵 Music",
  dance: "💃 Dance",
  technical: "💻 Technical",
  arts: "🎨 Arts",
};

// University Payment Portal URL (from env or default)
const UNIVERSITY_PAYMENT_URL =
  import.meta.env.VITE_UNIVERSITY_PAYMENT_URL ||
  "https://university.edu/payment";

const ReviewStep = () => {
  const {
    leaderData,
    documents,
    documentPreviews,
    teamMembers,
    setCurrentStep,
    validateLeaderForm,
    validateDocuments,
    validateTeamMembers,
    submitRegistration,
    getGenderRatio,
    saveDraft,
    status,
  } = useRegistrationStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [registrationCode, setRegistrationCode] = useState("");

  const genderRatio = getGenderRatio();

  // Calculate fee
  const baseAmount = 500;
  const perMemberFee = 50;
  const totalAmount = baseAmount + teamMembers.length * perMemberFee;

  const handlePrevious = () => {
    saveDraft();
    setCurrentStep(2);
  };

  const handleSubmit = async () => {
    // Validate all sections
    const isLeaderValid = validateLeaderForm();
    const isDocsValid = validateDocuments();
    const isMembersValid = validateTeamMembers();

    if (!isLeaderValid) {
      toast.error("Please complete leader information");
      setCurrentStep(1);
      return;
    }

    if (!isDocsValid) {
      toast.error("Please upload required documents");
      setCurrentStep(1);
      return;
    }

    if (!isMembersValid) {
      toast.error("Please fix team member issues");
      setCurrentStep(2);
      return;
    }

    if (!agreedToTerms) {
      toast.error("Please agree to terms and conditions");
      return;
    }

    setIsSubmitting(true);

    try {
      // Submit registration - saves to database and marks as PAID (no payment for now)
      const result = await submitRegistration();

      // Get registration code from response
      const code =
        result?.registrationCode ||
        `YV-26-${Math.floor(1000 + Math.random() * 9000)}`;
      setRegistrationCode(code);

      toast.success("Registration confirmed! 🎉");

      // Show success modal
      setShowPaymentModal(true);
    } catch (error) {
      toast.error("Failed to submit registration");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProceedToPayment = () => {
    // Build payment URL with registration details
    const paymentUrl = new URL(UNIVERSITY_PAYMENT_URL);
    paymentUrl.searchParams.set("registration_code", registrationCode);
    paymentUrl.searchParams.set("team_name", leaderData.teamName);
    paymentUrl.searchParams.set("amount", totalAmount.toString());
    paymentUrl.searchParams.set("email", leaderData.email);
    paymentUrl.searchParams.set("category", leaderData.competitionCategory);
    paymentUrl.searchParams.set(
      "callback_url",
      window.location.origin + "/payment-callback",
    );

    // Redirect to university payment portal
    window.location.href = paymentUrl.toString();
  };

  const handleDownloadTemplate = () => {
    generateSampleTemplate();
    toast.success("Template downloaded!");
  };

  // Calculate if ready to submit
  const isReadyToSubmit =
    leaderData.fullName &&
    leaderData.email &&
    documents.idCard &&
    documents.bonafide &&
    teamMembers.length >= 2;

  return (
    <div className="p-6 md:p-10">
      {/* Section Title */}
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-dark-brown uppercase tracking-tight mb-2">
          Review & Submit
        </h2>
        <p className="font-paragraph text-dark-brown/60">
          Please review all information before submitting your registration.
        </p>
      </div>

      {/* Team Logo & Name Header */}
      <div className="flex items-center gap-6 mb-8 p-6 bg-gradient-to-r from-light-brown/10 to-mid-brown/10 rounded-2xl border border-light-brown/20">
        {documentPreviews.teamLogo ? (
          <img
            src={documentPreviews.teamLogo}
            alt="Team Logo"
            className="w-20 h-20 rounded-xl object-cover border-2 border-white shadow-lg"
          />
        ) : (
          <div className="w-20 h-20 rounded-xl bg-white border-2 border-dark-brown/10 flex items-center justify-center text-3xl">
            🏆
          </div>
        )}
        <div>
          <h3 className="text-2xl font-bold text-dark-brown uppercase tracking-tight">
            {leaderData.teamName || "Team Name"}
          </h3>
          <p className="font-paragraph text-dark-brown/60">
            {leaderData.collegeName || "College Name"}
          </p>
          <span className="inline-block mt-2 px-3 py-1 bg-white rounded-full text-sm font-bold text-dark-brown uppercase tracking-wide">
            {CATEGORY_LABELS[leaderData.competitionCategory] || "Category"}
          </span>
        </div>
      </div>

      {/* Leader Information */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-dark-brown uppercase tracking-tight flex items-center gap-2">
            <span>👤</span> Team Leader
          </h3>
          <button
            onClick={() => setCurrentStep(1)}
            className="text-sm font-bold text-light-brown hover:text-mid-brown uppercase transition-colors"
          >
            Edit
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 bg-milk/50 rounded-xl border border-dark-brown/10">
          <InfoRow label="Full Name" value={leaderData.fullName} />
          <InfoRow label="Email" value={leaderData.email} />
          <InfoRow label="Phone" value={leaderData.phone} />
          <InfoRow label="WhatsApp" value={leaderData.whatsapp} icon="📱" />
          <InfoRow label="Gender" value={leaderData.gender} />
          <InfoRow label="College" value={leaderData.collegeName} />
        </div>
      </div>

      {/* Documents */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-dark-brown uppercase tracking-tight flex items-center gap-2">
            <span>📁</span> Documents
          </h3>
          <button
            onClick={() => setCurrentStep(1)}
            className="text-sm font-bold text-light-brown hover:text-mid-brown uppercase transition-colors"
          >
            Edit
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <DocumentCard
            label="University ID"
            file={documents.idCard}
            preview={documentPreviews.idCard}
            isRequired
          />
          <DocumentCard
            label="Bonafide Certificate"
            file={documents.bonafide}
            preview={documentPreviews.bonafide}
            isRequired
          />
          <DocumentCard
            label="Team Logo"
            file={documents.teamLogo}
            preview={documentPreviews.teamLogo}
          />
        </div>
      </div>

      {/* Team Members */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-dark-brown uppercase tracking-tight flex items-center gap-2">
            <span>👥</span> Team Members ({teamMembers.length})
          </h3>
          <div className="flex gap-2">
            <button
              onClick={handleDownloadTemplate}
              className="text-sm font-bold text-dark-brown/50 hover:text-dark-brown uppercase transition-colors"
            >
              📥 Template
            </button>
            <button
              onClick={() => setCurrentStep(2)}
              className="text-sm font-bold text-light-brown hover:text-mid-brown uppercase transition-colors"
            >
              Edit
            </button>
          </div>
        </div>

        {/* Gender Ratio */}
        <div className="flex gap-4 mb-4 p-4 bg-milk/50 rounded-xl border border-dark-brown/10">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="font-paragraph text-sm text-dark-brown">
              Male: <strong>{genderRatio.male}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-pink-500" />
            <span className="font-paragraph text-sm text-dark-brown">
              Female: <strong>{genderRatio.female}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-purple-500" />
            <span className="font-paragraph text-sm text-dark-brown">
              Other: <strong>{genderRatio.other}</strong>
            </span>
          </div>
        </div>

        {/* Members List */}
        <div className="overflow-x-auto rounded-xl border border-dark-brown/10 max-h-64">
          <table className="w-full min-w-[600px]">
            <thead className="bg-dark-brown/5 sticky top-0">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-bold text-dark-brown/50 uppercase">
                  #
                </th>
                <th className="px-4 py-2 text-left text-xs font-bold text-dark-brown/50 uppercase">
                  Name
                </th>
                <th className="px-4 py-2 text-left text-xs font-bold text-dark-brown/50 uppercase">
                  Email
                </th>
                <th className="px-4 py-2 text-left text-xs font-bold text-dark-brown/50 uppercase">
                  WhatsApp
                </th>
                <th className="px-4 py-2 text-left text-xs font-bold text-dark-brown/50 uppercase">
                  Gender
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-brown/5">
              {teamMembers.map((member, index) => (
                <tr key={member.id || index} className="hover:bg-light-brown/5">
                  <td className="px-4 py-2 text-sm text-dark-brown/50">
                    {index + 1}
                  </td>
                  <td className="px-4 py-2 text-sm font-paragraph text-dark-brown">
                    {member.fullName || "—"}
                  </td>
                  <td className="px-4 py-2 text-sm font-paragraph text-dark-brown/70">
                    {member.email || "—"}
                  </td>
                  <td className="px-4 py-2 text-sm font-paragraph text-dark-brown/70">
                    {member.whatsapp || "—"}
                  </td>
                  <td className="px-4 py-2 text-sm font-paragraph text-dark-brown/70">
                    {member.gender || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submission Checklist */}
      <div className="mb-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
        <h3 className="text-lg font-bold text-dark-brown uppercase tracking-tight mb-4 flex items-center gap-2">
          <span>✅</span> Submission Checklist
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ChecklistItem
            label="Leader information complete"
            checked={
              !!(
                leaderData.fullName &&
                leaderData.email &&
                leaderData.phone &&
                leaderData.whatsapp
              )
            }
          />
          <ChecklistItem
            label="University ID uploaded"
            checked={!!documents.idCard}
          />
          <ChecklistItem
            label="Bonafide certificate uploaded"
            checked={!!documents.bonafide}
          />
          <ChecklistItem
            label="Team members added (min. 2)"
            checked={teamMembers.length >= 2}
          />
        </div>
      </div>

      {/* Terms Agreement */}
      <div className="mb-8 p-6 bg-milk/50 rounded-xl border border-dark-brown/10">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            className="mt-1 w-5 h-5 rounded border-dark-brown/30 text-light-brown focus:ring-light-brown"
          />
          <span className="font-paragraph text-dark-brown/70 text-sm">
            I confirm that all information provided is accurate and I agree to
            the{" "}
            <a
              href="#"
              className="text-light-brown hover:text-mid-brown underline"
            >
              Terms & Conditions
            </a>{" "}
            and{" "}
            <a
              href="#"
              className="text-light-brown hover:text-mid-brown underline"
            >
              Privacy Policy
            </a>{" "}
            of YouthVibe 2026.
          </span>
        </label>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center pt-6 border-t-2 border-dark-brown/10">
        <button
          onClick={handlePrevious}
          className="w-full md:w-auto px-8 py-4 bg-transparent border-2 border-dark-brown/20 text-dark-brown font-bold uppercase tracking-wide rounded-xl hover:bg-dark-brown/5 transition-all flex items-center justify-center gap-2"
        >
          <span className="text-xl">←</span>
          Back
        </button>

        <button
          onClick={handleSubmit}
          disabled={!isReadyToSubmit || !agreedToTerms || isSubmitting}
          className="w-full md:w-auto px-12 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold uppercase tracking-wide rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {isSubmitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              Submit Registration
              <span className="text-xl">🚀</span>
            </>
          )}
        </button>
      </div>

      {/* Payment Redirect Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-milk rounded-2xl shadow-2xl max-w-md w-full p-8 animate-slide-up">
            {/* Success Icon */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                <span className="text-4xl">🎉</span>
              </div>
              <h2 className="font-heading text-2xl text-dark-brown mb-2">
                Registration Confirmed!
              </h2>
              <p className="font-paragraph text-dark-brown/70">
                Congratulations! Your registration for YouthVibe 2026 has been
                confirmed. See you at the event!
              </p>
            </div>

            {/* Registration Details */}
            <div className="bg-dark-brown/5 rounded-xl p-4 mb-6 space-y-2">
              <div className="flex justify-between">
                <span className="font-paragraph text-dark-brown/60">
                  Registration Code
                </span>
                <span className="font-heading text-dark-brown font-bold">
                  {registrationCode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-paragraph text-dark-brown/60">
                  Team Name
                </span>
                <span className="font-paragraph text-dark-brown">
                  {leaderData.teamName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-paragraph text-dark-brown/60">
                  Category
                </span>
                <span className="font-paragraph text-dark-brown">
                  {CATEGORY_LABELS[leaderData.competitionCategory]}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-paragraph text-dark-brown/60">
                  Team Members
                </span>
                <span className="font-paragraph text-dark-brown">
                  {teamMembers.length} members
                </span>
              </div>
              <hr className="border-dark-brown/10" />
              <div className="flex justify-between">
                <span className="font-paragraph text-dark-brown/60">
                  Base Fee
                </span>
                <span className="font-paragraph text-dark-brown">
                  ₹{baseAmount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-paragraph text-dark-brown/60">
                  Per Member Fee
                </span>
                <span className="font-paragraph text-dark-brown">
                  ₹{perMemberFee} × {teamMembers.length}
                </span>
              </div>
              <hr className="border-dark-brown/10" />
              <div className="flex justify-between text-lg">
                <span className="font-heading text-dark-brown font-bold">
                  Total Amount
                </span>
                <span className="font-heading text-green-600 font-bold">
                  ₹{totalAmount}
                </span>
              </div>
            </div>

            {/* Confirmed Status Notice */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
              <div className="flex gap-3">
                <span className="text-green-500 text-xl">✅</span>
                <div>
                  <p className="font-paragraph text-green-800 font-medium text-sm">
                    Registration Confirmed!
                  </p>
                  <p className="font-paragraph text-green-700 text-xs mt-1">
                    Your spot is secured. Keep your registration code safe and
                    show it at the venue.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => (window.location.href = "/dashboard")}
                className="w-full py-4 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase tracking-wide rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>🎯</span>
                Go to Dashboard
              </button>

              <button
                onClick={() => (window.location.href = "/")}
                className="w-full py-3 bg-dark-brown/10 text-dark-brown font-bold uppercase tracking-wide rounded-xl hover:bg-dark-brown/20 transition-all text-sm"
              >
                Back to Home
              </button>
            </div>

            {/* Note */}
            <p className="text-center text-dark-brown/50 text-xs mt-4">
              📧 A confirmation email has been sent to {leaderData.email}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper Components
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

const DocumentCard = ({ label, file, preview, isRequired }) => (
  <div
    className={`p-4 rounded-xl border ${
      file
        ? "bg-green-50 border-green-200"
        : isRequired
          ? "bg-red-50 border-red-200"
          : "bg-gray-50 border-gray-200"
    }`}
  >
    <div className="flex items-center gap-3">
      {file ? (
        preview && !file.type?.includes("pdf") ? (
          <img
            src={preview}
            alt={label}
            className="w-12 h-12 rounded-lg object-cover"
          />
        ) : (
          <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center text-2xl">
            {file.type?.includes("pdf") ? "📄" : "📁"}
          </div>
        )
      ) : (
        <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center text-2xl">
          {isRequired ? "❌" : "➖"}
        </div>
      )}
      <div>
        <p className="font-paragraph text-dark-brown font-medium text-sm">
          {label}
        </p>
        <p
          className={`text-xs ${
            file
              ? "text-green-600"
              : isRequired
                ? "text-red-600"
                : "text-gray-500"
          }`}
        >
          {file ? "✓ Uploaded" : isRequired ? "Required" : "Optional"}
        </p>
      </div>
    </div>
  </div>
);

const ChecklistItem = ({ label, checked }) => (
  <div className="flex items-center gap-2">
    <span
      className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
        checked ? "bg-green-500 text-white" : "bg-gray-200 text-gray-400"
      }`}
    >
      {checked ? "✓" : "○"}
    </span>
    <span
      className={`font-paragraph text-sm ${
        checked ? "text-dark-brown" : "text-dark-brown/50"
      }`}
    >
      {label}
    </span>
  </div>
);

export default ReviewStep;
