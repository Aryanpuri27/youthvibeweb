import { useState, useEffect } from "react";
import { Toaster, toast } from "react-hot-toast";
import useRegistrationStore from "../store/registrationStore";
import ProgressBar from "./registration/ProgressBar";
import LeaderInfoStep from "./registration/LeaderInfoStep";
import TeamMembersStep from "./registration/TeamMembersStep";
import ReviewStep from "./registration/ReviewStep";
import DraftModal from "./registration/DraftModal";

const RegistrationForm = () => {
  const [showDraftModal, setShowDraftModal] = useState(false);
  const {
    currentStep,
    hasDraftData,
    isDraftExpired,
    resetForm,
    lastEditTimestamp,
    status,
  } = useRegistrationStore();

  useEffect(() => {
    // Check for existing draft on mount
    if (hasDraftData() && status === "DRAFT" && !isDraftExpired()) {
      setShowDraftModal(true);
    } else if (isDraftExpired()) {
      // Clear expired draft
      resetForm();
    }
  }, []);

  const handleResumeDraft = () => {
    setShowDraftModal(false);
    toast.success("Resuming your previous registration");
  };

  const handleStartFresh = () => {
    resetForm();
    setShowDraftModal(false);
    toast.success("Starting fresh registration");
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <LeaderInfoStep />;
      case 2:
        return <TeamMembersStep />;
      case 3:
        return <ReviewStep />;
      default:
        return <LeaderInfoStep />;
    }
  };

  return (
    <section className="min-h-screen bg-milk py-20 px-4 md:px-8">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#222123",
            color: "#faeade",
            fontFamily: "Antonio, sans-serif",
          },
          success: {
            iconTheme: {
              primary: "#e3a458",
              secondary: "#222123",
            },
          },
          error: {
            iconTheme: {
              primary: "#a02128",
              secondary: "#faeade",
            },
          },
        }}
      />

      {/* Draft Modal */}
      {showDraftModal && (
        <DraftModal
          lastEdit={lastEditTimestamp}
          onResume={handleResumeDraft}
          onStartFresh={handleStartFresh}
        />
      )}

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-dark-brown uppercase tracking-tighter mb-4">
            Team Registration
          </h1>
          <p className="font-paragraph text-dark-brown/70 text-lg max-w-2xl mx-auto">
            Register your team for YouthVibe 2026. Fill in your details, upload
            documents, and add your team members.
          </p>
        </div>

        {/* Progress Bar */}
        <ProgressBar currentStep={currentStep} />

        {/* Form Container */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden mt-10 border-4 border-milk-yellow/20">
          {renderStep()}
        </div>

        {/* Help Text */}
        <div className="mt-8 text-center">
          <p className="font-paragraph text-dark-brown/50 text-sm">
            Your progress is automatically saved. You can resume anytime within
            7 days.
          </p>
        </div>
      </div>
    </section>
  );
};

export default RegistrationForm;
