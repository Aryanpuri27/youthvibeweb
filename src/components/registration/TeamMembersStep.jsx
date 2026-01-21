import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "react-hot-toast";
import useRegistrationStore from "../../store/registrationStore";
import {
  parseExcelFile,
  generateSampleTemplate,
} from "../../utils/excelParser";
import { ALLOWED_EXCEL_TYPES, formatFileSize } from "../../utils/fileUtils";
import TeamMemberTable from "./TeamMemberTable";

const TeamMembersStep = () => {
  const {
    teamMembers,
    setTeamMembers,
    addTeamMember,
    setOriginalExcelFile,
    originalExcelFile,
    setCurrentStep,
    validateTeamMembers,
    saveDraft,
    errors,
  } = useRegistrationStore();

  const [isLoading, setIsLoading] = useState(false);
  const [parseErrors, setParseErrors] = useState([]);
  const [showErrors, setShowErrors] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles) => {
      if (acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];
      setIsLoading(true);
      setParseErrors([]);

      try {
        const result = await parseExcelFile(file);

        setTeamMembers(result.members);
        setOriginalExcelFile(file);

        if (result.hasErrors) {
          setParseErrors(result.errors);
          setShowErrors(true);
          toast.error(`Found ${result.errors.length} validation issues`);
        } else {
          toast.success(`Successfully loaded ${result.totalRows} team members`);
        }
      } catch (error) {
        toast.error(error.message);
      } finally {
        setIsLoading(false);
      }
    },
    [setTeamMembers, setOriginalExcelFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
      "application/vnd.ms-excel": [".xls"],
    },
    maxFiles: 1,
    multiple: false,
  });

  const handleDownloadTemplate = () => {
    generateSampleTemplate();
    toast.success("Template downloaded!");
  };

  const handleClearMembers = () => {
    setTeamMembers([]);
    setOriginalExcelFile(null);
    setParseErrors([]);
    toast.success("Team members cleared");
  };

  const handleAddMember = () => {
    addTeamMember();
    toast.success("New row added");
  };

  const handlePrevious = () => {
    saveDraft();
    setCurrentStep(1);
  };

  const handleNext = () => {
    const isValid = validateTeamMembers();

    if (isValid) {
      saveDraft();
      setCurrentStep(3);
      toast.success("Team members saved!");
    } else {
      toast.error("Please fix validation errors");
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
          Team Members
        </h2>
        <p className="font-paragraph text-dark-brown/60">
          Upload your team members list via Excel or add them manually.
        </p>
      </div>

      {/* Excel Upload Zone */}
      {teamMembers.length === 0 && (
        <div className="mb-8">
          <div
            {...getRootProps()}
            className={`
              relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer
              transition-all duration-300
              ${
                isDragActive
                  ? "border-light-brown bg-light-brown/10 scale-[1.01]"
                  : "border-dark-brown/20 bg-milk/30 hover:border-light-brown/50"
              }
              ${isLoading ? "pointer-events-none opacity-70" : ""}
            `}
          >
            <input {...getInputProps()} />

            {isLoading ? (
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 border-4 border-light-brown/30 border-t-light-brown rounded-full animate-spin mb-4" />
                <p className="font-paragraph text-dark-brown/70">
                  Processing Excel file...
                </p>
              </div>
            ) : isDragActive ? (
              <>
                <div className="text-6xl mb-4 animate-bounce">📊</div>
                <p className="font-paragraph text-light-brown font-medium text-lg">
                  Drop your Excel file here...
                </p>
              </>
            ) : (
              <>
                <div className="text-6xl mb-4">📊</div>
                <p className="font-paragraph text-dark-brown font-medium text-lg mb-2">
                  Drag & drop your team members Excel file
                </p>
                <p className="font-paragraph text-dark-brown/50 mb-4">
                  or click to browse files (.xlsx, .xls)
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadTemplate();
                    }}
                    className="px-4 py-2 bg-white border-2 border-light-brown/30 text-dark-brown font-bold text-sm uppercase rounded-lg hover:bg-light-brown/10 transition-all flex items-center gap-2"
                  >
                    <span>📥</span> Download Template
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Or Divider */}
          <div className="flex items-center my-6">
            <div className="flex-1 h-px bg-dark-brown/10" />
            <span className="px-4 font-paragraph text-dark-brown/40 uppercase text-sm">
              or
            </span>
            <div className="flex-1 h-px bg-dark-brown/10" />
          </div>

          {/* Manual Add Button */}
          <button
            onClick={handleAddMember}
            className="w-full py-4 border-2 border-dashed border-dark-brown/20 rounded-xl text-dark-brown font-bold uppercase hover:border-light-brown/50 hover:bg-light-brown/5 transition-all flex items-center justify-center gap-2"
          >
            <span className="text-xl">+</span>
            Add Team Members Manually
          </button>
        </div>
      )}

      {/* Uploaded File Info */}
      {originalExcelFile && (
        <div className="mb-6 p-4 bg-light-brown/10 rounded-xl border border-light-brown/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📊</span>
            <div>
              <p className="font-paragraph text-dark-brown font-medium">
                {originalExcelFile.name}
              </p>
              <p className="font-paragraph text-dark-brown/50 text-sm">
                {formatFileSize(originalExcelFile.size)} • {teamMembers.length}{" "}
                members loaded
              </p>
            </div>
          </div>
          <button
            onClick={handleClearMembers}
            className="px-4 py-2 bg-red/10 text-red font-bold text-sm uppercase rounded-lg hover:bg-red/20 transition-colors"
          >
            Clear
          </button>
        </div>
      )}

      {/* Parse Errors */}
      {parseErrors.length > 0 && (
        <div className="mb-6">
          <button
            onClick={() => setShowErrors(!showErrors)}
            className="flex items-center gap-2 text-red font-bold uppercase text-sm mb-2"
          >
            <span>⚠️</span>
            {parseErrors.length} Validation Issues
            <span
              className={`transition-transform ${
                showErrors ? "rotate-180" : ""
              }`}
            >
              ▼
            </span>
          </button>

          {showErrors && (
            <div className="bg-red/5 border border-red/20 rounded-lg p-4 max-h-40 overflow-y-auto">
              <ul className="space-y-1">
                {parseErrors.map((error, index) => (
                  <li
                    key={index}
                    className="font-paragraph text-red/80 text-sm"
                  >
                    {error}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Team Members Table */}
      {teamMembers.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-dark-brown uppercase tracking-tight">
              Team Members ({teamMembers.length}/40)
            </h3>
            <div className="flex gap-2">
              <button
                onClick={handleDownloadTemplate}
                className="px-3 py-2 bg-white border border-dark-brown/20 text-dark-brown font-bold text-xs uppercase rounded-lg hover:bg-milk transition-colors"
              >
                📥 Template
              </button>
              <button
                onClick={handleAddMember}
                disabled={teamMembers.length >= 40}
                className="px-3 py-2 bg-light-brown/10 text-dark-brown font-bold text-xs uppercase rounded-lg hover:bg-light-brown/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                + Add Row
              </button>
            </div>
          </div>

          <TeamMemberTable />

          {/* Team Stats */}
          <div className="mt-4 p-4 bg-milk/50 rounded-xl border border-dark-brown/10">
            <TeamStats />
          </div>
        </div>
      )}

      {/* Validation Error */}
      {errors.teamMembers && (
        <div className="mb-6 p-4 bg-red/10 border border-red/20 rounded-xl flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <p className="font-paragraph text-red font-medium">
            {errors.teamMembers}
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center pt-6 border-t-2 border-dark-brown/10">
        <div className="flex gap-3 w-full md:w-auto">
          <button
            onClick={handlePrevious}
            className="flex-1 md:flex-initial px-8 py-4 bg-transparent border-2 border-dark-brown/20 text-dark-brown font-bold uppercase tracking-wide rounded-xl hover:bg-dark-brown/5 transition-all flex items-center justify-center gap-2"
          >
            <span className="text-xl">←</span>
            Back
          </button>
          <button
            onClick={handleSaveAndExit}
            className="flex-1 md:flex-initial px-8 py-4 bg-transparent border-2 border-dark-brown/20 text-dark-brown font-bold uppercase tracking-wide rounded-xl hover:bg-dark-brown/5 transition-all"
          >
            Save & Exit
          </button>
        </div>

        <button
          onClick={handleNext}
          disabled={teamMembers.length < 2}
          className="w-full md:w-auto px-12 py-4 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase tracking-wide rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          Next: Review
          <span className="text-xl">→</span>
        </button>
      </div>
    </div>
  );
};

// Team Stats Component
const TeamStats = () => {
  const { getGenderRatio, teamMembers } = useRegistrationStore();
  const genderRatio = getGenderRatio();

  return (
    <div className="flex flex-wrap gap-6 justify-center">
      <div className="text-center">
        <p className="font-paragraph text-dark-brown/50 text-sm uppercase">
          Total Members
        </p>
        <p className="text-2xl font-bold text-dark-brown">
          {teamMembers.length}
        </p>
      </div>
      <div className="text-center">
        <p className="font-paragraph text-dark-brown/50 text-sm uppercase">
          Male
        </p>
        <p className="text-2xl font-bold text-blue-600">{genderRatio.male}</p>
      </div>
      <div className="text-center">
        <p className="font-paragraph text-dark-brown/50 text-sm uppercase">
          Female
        </p>
        <p className="text-2xl font-bold text-pink-600">{genderRatio.female}</p>
      </div>
      <div className="text-center">
        <p className="font-paragraph text-dark-brown/50 text-sm uppercase">
          Other
        </p>
        <p className="text-2xl font-bold text-purple-600">
          {genderRatio.other}
        </p>
      </div>
    </div>
  );
};

export default TeamMembersStep;
