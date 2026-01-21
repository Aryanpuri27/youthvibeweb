import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "react-hot-toast";
import useRegistrationStore from "../../store/registrationStore";
import {
  compressImage,
  validateFileType,
  validateFileSize,
  getFilePreview,
  formatFileSize,
  ALLOWED_DOCUMENT_TYPES,
  ALLOWED_LOGO_TYPES,
  MAX_FILE_SIZE,
} from "../../utils/fileUtils";
import FileUploadZone from "./FileUploadZone";

const COMPETITION_CATEGORIES = [
  { value: "music", label: "Music", icon: "🎵" },
  { value: "dance", label: "Dance", icon: "💃" },
  { value: "technical", label: "Technical", icon: "💻" },
  { value: "arts", label: "Arts", icon: "🎨" },
];

const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const LeaderInfoStep = () => {
  const {
    leaderData,
    updateLeaderData,
    documents,
    documentPreviews,
    setDocument,
    removeDocument,
    setCurrentStep,
    validateLeaderForm,
    validateDocuments,
    saveDraft,
    errors,
    clearError,
  } = useRegistrationStore();

  const [uploadProgress, setUploadProgress] = useState({
    idCard: 0,
    bonafide: 0,
    teamLogo: 0,
  });

  const handleInputChange = (field) => (e) => {
    updateLeaderData(field, e.target.value);
    clearError(field);
  };

  const handleFileUpload = async (file, type) => {
    const allowedTypes =
      type === "teamLogo" ? ALLOWED_LOGO_TYPES : ALLOWED_DOCUMENT_TYPES;

    // Validate file type
    const typeValidation = validateFileType(file, allowedTypes);
    if (!typeValidation.valid) {
      toast.error(typeValidation.message);
      return;
    }

    // Validate file size
    const sizeValidation = validateFileSize(file, MAX_FILE_SIZE);
    if (!sizeValidation.valid) {
      toast.error(sizeValidation.message);
      return;
    }

    try {
      // Simulate upload progress
      setUploadProgress((prev) => ({ ...prev, [type]: 10 }));

      // Compress image if applicable
      let processedFile = file;
      if (file.type.startsWith("image/") && file.type !== "image/svg+xml") {
        setUploadProgress((prev) => ({ ...prev, [type]: 30 }));
        processedFile = await compressImage(file, type === "teamLogo");
        setUploadProgress((prev) => ({ ...prev, [type]: 60 }));
      }

      // Get preview
      const preview = getFilePreview(processedFile);
      setUploadProgress((prev) => ({ ...prev, [type]: 90 }));

      // Save to store
      setDocument(type, processedFile, preview);
      setUploadProgress((prev) => ({ ...prev, [type]: 100 }));
      clearError(type);

      toast.success(
        `${
          type === "teamLogo"
            ? "Team logo"
            : type === "idCard"
            ? "ID Card"
            : "Bonafide"
        } uploaded successfully`
      );

      // Reset progress after a delay
      setTimeout(() => {
        setUploadProgress((prev) => ({ ...prev, [type]: 0 }));
      }, 1000);
    } catch (error) {
      toast.error(`Failed to process file: ${error.message}`);
      setUploadProgress((prev) => ({ ...prev, [type]: 0 }));
    }
  };

  const handleRemoveFile = (type) => {
    removeDocument(type);
    toast.success("File removed");
  };

  const handleDownloadTemplate = () => {
    // In production, this would be a real template file URL
    toast.success("Downloading Bonafide template...");
    // Create a sample template download
    const link = document.createElement("a");
    link.href = "/templates/bonafide-template.pdf";
    link.download = "YouthVibe_Bonafide_Template.pdf";
    link.click();
  };

  const handleNext = () => {
    const isLeaderValid = validateLeaderForm();
    const isDocsValid = validateDocuments();

    if (isLeaderValid && isDocsValid) {
      saveDraft();
      setCurrentStep(2);
      toast.success("Leader information saved!");
    } else {
      toast.error("Please fill all required fields");
    }
  };

  const handleSaveAndExit = () => {
    saveDraft();
    toast.success("Progress saved! You can resume anytime.");
  };

  return (
    <div className="p-6 md:p-10">
      {/* Section Title */}
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-dark-brown uppercase tracking-tight mb-2">
          Team Leader Details
        </h2>
        <p className="font-paragraph text-dark-brown/60">
          Enter the team leader's personal information and upload required
          documents.
        </p>
      </div>

      {/* Personal Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        {/* Full Name */}
        <div>
          <label className="block text-sm font-bold text-dark-brown uppercase tracking-wide mb-2">
            Full Name *
          </label>
          <input
            type="text"
            value={leaderData.fullName}
            onChange={handleInputChange("fullName")}
            placeholder="Enter your full name"
            className={`w-full px-4 py-3 rounded-xl border-2 font-paragraph bg-milk/50 focus:bg-white focus:outline-none transition-all
              ${
                errors.fullName
                  ? "border-red/50 focus:border-red"
                  : "border-dark-brown/10 focus:border-light-brown"
              }
            `}
          />
          {errors.fullName && (
            <p className="mt-1 text-sm text-red font-paragraph">
              {errors.fullName}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-bold text-dark-brown uppercase tracking-wide mb-2">
            Email Address *
          </label>
          <input
            type="email"
            value={leaderData.email}
            onChange={handleInputChange("email")}
            placeholder="your.email@university.edu"
            className={`w-full px-4 py-3 rounded-xl border-2 font-paragraph bg-milk/50 focus:bg-white focus:outline-none transition-all
              ${
                errors.email
                  ? "border-red/50 focus:border-red"
                  : "border-dark-brown/10 focus:border-light-brown"
              }
            `}
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red font-paragraph">
              {errors.email}
            </p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-bold text-dark-brown uppercase tracking-wide mb-2">
            Phone Number *
          </label>
          <input
            type="tel"
            value={leaderData.phone}
            onChange={handleInputChange("phone")}
            placeholder="+91 9876543210"
            className={`w-full px-4 py-3 rounded-xl border-2 font-paragraph bg-milk/50 focus:bg-white focus:outline-none transition-all
              ${
                errors.phone
                  ? "border-red/50 focus:border-red"
                  : "border-dark-brown/10 focus:border-light-brown"
              }
            `}
          />
          {errors.phone && (
            <p className="mt-1 text-sm text-red font-paragraph">
              {errors.phone}
            </p>
          )}
        </div>

        {/* WhatsApp */}
        <div>
          <label className="block text-sm font-bold text-dark-brown uppercase tracking-wide mb-2">
            WhatsApp Number *
          </label>
          <input
            type="tel"
            value={leaderData.whatsapp}
            onChange={handleInputChange("whatsapp")}
            placeholder="+91 9876543210"
            className={`w-full px-4 py-3 rounded-xl border-2 font-paragraph bg-milk/50 focus:bg-white focus:outline-none transition-all
              ${
                errors.whatsapp
                  ? "border-red/50 focus:border-red"
                  : "border-dark-brown/10 focus:border-light-brown"
              }
            `}
          />
          {errors.whatsapp && (
            <p className="mt-1 text-sm text-red font-paragraph">
              {errors.whatsapp}
            </p>
          )}
        </div>

        {/* Gender */}
        <div>
          <label className="block text-sm font-bold text-dark-brown uppercase tracking-wide mb-2">
            Gender *
          </label>
          <div className="flex gap-3">
            {GENDERS.map((gender) => (
              <button
                key={gender.value}
                type="button"
                onClick={() => {
                  updateLeaderData("gender", gender.value);
                  clearError("gender");
                }}
                className={`flex-1 px-4 py-3 rounded-xl border-2 font-bold uppercase text-sm transition-all
                  ${
                    leaderData.gender === gender.value
                      ? "bg-gradient-to-r from-light-brown to-mid-brown text-white border-transparent"
                      : "bg-milk/50 text-dark-brown border-dark-brown/10 hover:border-light-brown/50"
                  }
                `}
              >
                {gender.label}
              </button>
            ))}
          </div>
          {errors.gender && (
            <p className="mt-1 text-sm text-red font-paragraph">
              {errors.gender}
            </p>
          )}
        </div>

        {/* College Name */}
        <div>
          <label className="block text-sm font-bold text-dark-brown uppercase tracking-wide mb-2">
            College / University *
          </label>
          <input
            type="text"
            value={leaderData.collegeName}
            onChange={handleInputChange("collegeName")}
            placeholder="Enter your institution name"
            className={`w-full px-4 py-3 rounded-xl border-2 font-paragraph bg-milk/50 focus:bg-white focus:outline-none transition-all
              ${
                errors.collegeName
                  ? "border-red/50 focus:border-red"
                  : "border-dark-brown/10 focus:border-light-brown"
              }
            `}
          />
          {errors.collegeName && (
            <p className="mt-1 text-sm text-red font-paragraph">
              {errors.collegeName}
            </p>
          )}
        </div>

        {/* Team Name */}
        <div>
          <label className="block text-sm font-bold text-dark-brown uppercase tracking-wide mb-2">
            Team Name *
          </label>
          <input
            type="text"
            value={leaderData.teamName}
            onChange={handleInputChange("teamName")}
            placeholder="Enter your team name"
            className={`w-full px-4 py-3 rounded-xl border-2 font-paragraph bg-milk/50 focus:bg-white focus:outline-none transition-all
              ${
                errors.teamName
                  ? "border-red/50 focus:border-red"
                  : "border-dark-brown/10 focus:border-light-brown"
              }
            `}
          />
          {errors.teamName && (
            <p className="mt-1 text-sm text-red font-paragraph">
              {errors.teamName}
            </p>
          )}
        </div>

        {/* Competition Category */}
        <div className="md:col-span-2">
          <label className="block text-sm font-bold text-dark-brown uppercase tracking-wide mb-2">
            Competition Category *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {COMPETITION_CATEGORIES.map((category) => (
              <button
                key={category.value}
                type="button"
                onClick={() => {
                  updateLeaderData("competitionCategory", category.value);
                  clearError("competitionCategory");
                }}
                className={`px-4 py-4 rounded-xl border-2 font-bold uppercase text-sm transition-all flex flex-col items-center gap-2
                  ${
                    leaderData.competitionCategory === category.value
                      ? "bg-gradient-to-r from-light-brown to-mid-brown text-white border-transparent scale-105 shadow-lg"
                      : "bg-milk/50 text-dark-brown border-dark-brown/10 hover:border-light-brown/50 hover:scale-102"
                  }
                `}
              >
                <span className="text-2xl">{category.icon}</span>
                {category.label}
              </button>
            ))}
          </div>
          {errors.competitionCategory && (
            <p className="mt-1 text-sm text-red font-paragraph">
              {errors.competitionCategory}
            </p>
          )}
        </div>
      </div>

      {/* Document Uploads */}
      <div className="border-t-2 border-dark-brown/10 pt-10 mb-10">
        <h3 className="text-xl font-bold text-dark-brown uppercase tracking-tight mb-6">
          Required Documents
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* University ID Card */}
          <FileUploadZone
            label="University ID Card *"
            description="JPG, PNG or PDF (max 5MB)"
            accept={ALLOWED_DOCUMENT_TYPES}
            file={documents.idCard}
            preview={documentPreviews.idCard}
            progress={uploadProgress.idCard}
            error={errors.idCard}
            onUpload={(file) => handleFileUpload(file, "idCard")}
            onRemove={() => handleRemoveFile("idCard")}
          />

          {/* Bonafide Certificate */}
          <div>
            <FileUploadZone
              label="Bonafide Certificate *"
              description="Signed PDF or Image (max 5MB)"
              accept={ALLOWED_DOCUMENT_TYPES}
              file={documents.bonafide}
              preview={documentPreviews.bonafide}
              progress={uploadProgress.bonafide}
              error={errors.bonafide}
              onUpload={(file) => handleFileUpload(file, "bonafide")}
              onRemove={() => handleRemoveFile("bonafide")}
            />
            <button
              onClick={handleDownloadTemplate}
              className="mt-2 text-sm font-paragraph text-light-brown hover:text-mid-brown transition-colors flex items-center gap-1"
            >
              <span>📄</span> Download Template
            </button>
          </div>

          {/* Team Logo */}
          <FileUploadZone
            label="Team Logo (Optional)"
            description="PNG, JPG or SVG (max 2MB)"
            accept={ALLOWED_LOGO_TYPES}
            file={documents.teamLogo}
            preview={documentPreviews.teamLogo}
            progress={uploadProgress.teamLogo}
            error={errors.teamLogo}
            onUpload={(file) => handleFileUpload(file, "teamLogo")}
            onRemove={() => handleRemoveFile("teamLogo")}
            isOptional
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center pt-6 border-t-2 border-dark-brown/10">
        <button
          onClick={handleSaveAndExit}
          className="w-full md:w-auto px-8 py-4 bg-transparent border-2 border-dark-brown/20 text-dark-brown font-bold uppercase tracking-wide rounded-xl hover:bg-dark-brown/5 transition-all"
        >
          Save & Exit
        </button>

        <button
          onClick={handleNext}
          className="w-full md:w-auto px-12 py-4 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase tracking-wide rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
        >
          Next: Team Members
          <span className="text-xl">→</span>
        </button>
      </div>
    </div>
  );
};

export default LeaderInfoStep;
