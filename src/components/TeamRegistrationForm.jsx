// Team Registration Form - Professional design with Team Leader assignment
import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import { Toaster, toast } from "react-hot-toast";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import useAuthStore from "../store/authStore";
import {
  createTeam,
  getTeam,
  updateTeam,
  addTeamCompetitions,
  removeTeamCompetition,
  addTeamMembersManager,
  uploadManagerFile,
} from "../services/api";
import { parseExcelFile, generateSampleTemplate } from "../utils/excelParser";

const COMPETITIONS = [
  {
    id: "music",
    icon: "🎵",
    name: "Music",
    price: 500,
    description: "Solo/Band performances, Singing, Instrumental",
    minMembers: 1,
    maxMembers: 10,
  },
  {
    id: "dance",
    icon: "💃",
    name: "Dance",
    price: 750,
    description: "Solo/Group dance, Choreography",
    minMembers: 1,
    maxMembers: 20,
  },
  {
    id: "technical",
    icon: "💻",
    name: "Technical",
    price: 400,
    description: "Hackathons, Coding, Robotics",
    minMembers: 2,
    maxMembers: 5,
  },
  {
    id: "arts",
    icon: "🎨",
    name: "Arts & Crafts",
    price: 300,
    description: "Painting, Sketching, Digital Art",
    minMembers: 1,
    maxMembers: 3,
  },
  {
    id: "fashion",
    icon: "👗",
    name: "Fashion",
    price: 1000,
    description: "Fashion shows, Costume design",
    minMembers: 5,
    maxMembers: 25,
  },
  {
    id: "gaming",
    icon: "🎮",
    name: "Gaming",
    price: 250,
    description: "BGMI, Valorant, FIFA, Chess",
    minMembers: 1,
    maxMembers: 5,
  },
  {
    id: "drama",
    icon: "🎭",
    name: "Drama",
    price: 600,
    description: "Skits, Street plays, One-act plays",
    minMembers: 5,
    maxMembers: 15,
  },
  {
    id: "sports",
    icon: "🏆",
    name: "Sports",
    price: 350,
    description: "Arm Wrestling, Athletics",
    minMembers: 1,
    maxMembers: 12,
  },
];

const MEMBER_COLUMNS = [
  {
    key: "name",
    label: "Full Name",
    placeholder: "Enter name",
    required: true,
  },
  {
    key: "email",
    label: "Email",
    placeholder: "email@example.com",
    required: true,
  },
  { key: "phone", label: "Phone", placeholder: "+91 98765...", required: true },
  {
    key: "whatsapp",
    label: "WhatsApp",
    placeholder: "+91 98765...",
    required: true,
  },
  {
    key: "gender",
    label: "Gender",
    type: "select",
    options: ["male", "female", "other"],
  },
  { key: "role", label: "Role", placeholder: "Team Role (Optional)" },
];

const TeamRegistrationForm = () => {
  const navigate = useNavigate();
  const { teamId } = useParams();
  const { isManager } = useAuthStore();
  const isEditing = !!teamId;

  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isParsingExcel, setIsParsingExcel] = useState(false);
  const [isUploadingDocs, setIsUploadingDocs] = useState(false);

  // Form state
  const [teamName, setTeamName] = useState("");
  const [selectedCompetitions, setSelectedCompetitions] = useState([]);
  const [existingCompetitions, setExistingCompetitions] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [parseErrors, setParseErrors] = useState([]);
  const [showParseErrors, setShowParseErrors] = useState(false);
  const [editingCell, setEditingCell] = useState(null);

  // Team logo
  const [teamLogo, setTeamLogo] = useState(null);
  const [teamLogoUrl, setTeamLogoUrl] = useState("");

  // Team leader documents
  const [leaderIdCard, setLeaderIdCard] = useState(null);
  const [leaderBonafide, setLeaderBonafide] = useState(null);
  const [leaderIdCardUrl, setLeaderIdCardUrl] = useState("");
  const [leaderBonafideUrl, setLeaderBonafideUrl] = useState("");

  // GSAP Animations
  useGSAP(() => {
    if (isLoading) return;
    gsap.from(".form-card", {
      opacity: 0,
      y: 30,
      duration: 0.6,
      ease: "power2.out",
    });
  }, [isLoading, step]);

  const loadTeam = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getTeam(teamId);
      if (result.team) {
        setTeamName(result.team.teamName);
        setTeamLogoUrl(result.team.teamLogoUrl || "");
        setExistingCompetitions(result.team.competitions || []);
        setSelectedCompetitions(
          result.team.competitions?.map((c) => c.competition) || [],
        );
        if (result.team.members?.length > 0) {
          const members = result.team.members.map((m) => ({
            ...m,
            fullName: m.name || m.fullName,
            isTeamLeader: m.isTeamLeader || false,
          }));
          setTeamMembers(members);

          // Load existing team leader documents
          const leader = members.find((m) => m.isTeamLeader);
          if (leader) {
            setLeaderIdCardUrl(leader.idCardUrl || "");
            setLeaderBonafideUrl(leader.bonafideUrl || "");
          }
        }
      }
    } catch (err) {
      console.error("Load team error:", err);
      toast.error("Failed to load team");
      navigate("/manager/dashboard");
    } finally {
      setIsLoading(false);
    }
  }, [teamId, navigate]);

  useEffect(() => {
    if (!isManager()) {
      navigate("/manager/login", { replace: true });
      return;
    }
    if (isEditing) {
      loadTeam();
    }
  }, [teamId, isManager, isEditing, loadTeam, navigate]);

  // Excel Dropzone
  const onDropExcel = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];
    setIsParsingExcel(true);
    setParseErrors([]);

    try {
      const result = await parseExcelFile(file);
      const members = result.members.map((m, idx) => ({
        ...m,
        name: m.fullName,
        isTeamLeader: idx === 0, // First member is leader by default
      }));
      setTeamMembers(members);
      setUploadedFile(file);

      if (result.hasErrors) {
        setParseErrors(result.errors);
        setShowParseErrors(true);
        toast.error(`Found ${result.errors.length} validation issues`);
      } else {
        toast.success(
          `Successfully loaded ${result.totalRows} team members. First member set as Team Leader.`,
        );
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsParsingExcel(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onDropExcel,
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

  const toggleCompetition = (compId) => {
    const existing = existingCompetitions.find((c) => c.competition === compId);
    if (existing?.paymentStatus === "SUCCESS") {
      toast.error("Cannot remove paid competition");
      return;
    }
    setSelectedCompetitions((prev) =>
      prev.includes(compId)
        ? prev.filter((c) => c !== compId)
        : [...prev, compId],
    );
  };

  const calculateTotal = () => {
    return selectedCompetitions.reduce((sum, compId) => {
      const comp = COMPETITIONS.find((c) => c.id === compId);
      return sum + (comp?.price || 0);
    }, 0);
  };

  const addMember = () => {
    const isFirst = teamMembers.length === 0;
    setTeamMembers((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: "",
        fullName: "",
        email: "",
        phone: "",
        whatsapp: "",
        gender: "male",
        role: "",
        isTeamLeader: isFirst, // First member is leader by default
      },
    ]);
    toast.success(
      isFirst ? "First member added as Team Leader" : "New member row added",
    );
  };

  const removeMember = (index) => {
    if (teamMembers.length <= 1) {
      toast.error("At least one team member is required");
      return;
    }
    const removedMember = teamMembers[index];
    setTeamMembers((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      // If removed member was team leader, assign first member as leader
      if (removedMember.isTeamLeader && updated.length > 0) {
        updated[0].isTeamLeader = true;
        toast.success("Team leader reassigned to first member");
      }
      return updated;
    });
  };

  const setTeamLeader = (index) => {
    setTeamMembers((prev) =>
      prev.map((member, i) => ({
        ...member,
        isTeamLeader: i === index,
      })),
    );
    toast.success(
      `${teamMembers[index]?.name || "Member"} is now the Team Leader`,
    );
  };

  const updateMember = (index, field, value) => {
    setTeamMembers((prev) =>
      prev.map((member, i) => {
        if (i === index) {
          const updated = { ...member, [field]: value };
          if (field === "name") updated.fullName = value;
          if (field === "fullName") updated.name = value;
          return updated;
        }
        return member;
      }),
    );
  };

  const handleClearMembers = () => {
    setTeamMembers([]);
    setUploadedFile(null);
    setParseErrors([]);
    setLeaderIdCard(null);
    setLeaderBonafide(null);
    setLeaderIdCardUrl("");
    setLeaderBonafideUrl("");
    toast.success("Team members cleared");
  };

  const handleCellClick = (rowIndex, columnKey) => {
    setEditingCell({ row: rowIndex, column: columnKey });
  };

  const handleCellBlur = () => {
    setEditingCell(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === "Escape") {
      setEditingCell(null);
    }
  };

  // Handle document upload for team leader
  const handleIdCardUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      setLeaderIdCard(file);
      toast.success("ID Card selected");
    }
  };

  const handleBonafideUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      setLeaderBonafide(file);
      toast.success("Bonafide certificate selected");
    }
  };

  const handleTeamLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      if (!file.type.startsWith("image/")) {
        toast.error("Team logo must be an image file");
        return;
      }
      setTeamLogo(file);
      toast.success("Team logo selected");
    }
  };

  const validateStep = (stepNum) => {
    if (stepNum === 1) {
      if (!teamName.trim()) {
        toast.error("Team name is required");
        return false;
      }
      if (selectedCompetitions.length === 0) {
        toast.error("Select at least one competition");
        return false;
      }
    }
    if (stepNum === 2) {
      if (teamMembers.length === 0) {
        toast.error("Add at least one team member");
        return false;
      }

      const hasTeamLeader = teamMembers.some((m) => m.isTeamLeader);
      if (!hasTeamLeader) {
        toast.error("Please assign a Team Leader");
        return false;
      }

      for (let i = 0; i < teamMembers.length; i++) {
        const m = teamMembers[i];
        const name = m.name || m.fullName;
        if (!name?.trim()) {
          toast.error(`Member ${i + 1}: Name is required`);
          return false;
        }
        if (!m.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email)) {
          toast.error(`Member ${i + 1}: Valid email is required`);
          return false;
        }
        if (!m.phone?.trim()) {
          toast.error(`Member ${i + 1}: Phone is required`);
          return false;
        }
        if (!m.whatsapp?.trim()) {
          toast.error(`Member ${i + 1}: WhatsApp is required`);
          return false;
        }
      }

      // Check team leader documents
      if (!leaderIdCard && !leaderIdCardUrl) {
        toast.error("Team Leader's ID Card is required");
        return false;
      }
      if (!leaderBonafide && !leaderBonafideUrl) {
        toast.error("Team Leader's Bonafide Certificate is required");
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSave = async () => {
    if (!validateStep(1) || !validateStep(2)) return;

    setIsSaving(true);
    try {
      let currentTeamId = teamId;

      // Step 1: Create or update team
      if (isEditing) {
        await updateTeam(teamId, { teamName });

        const existingCompIds = existingCompetitions.map((c) => c.competition);
        const newComps = selectedCompetitions.filter(
          (c) => !existingCompIds.includes(c),
        );
        const removedComps = existingCompetitions.filter(
          (c) =>
            !selectedCompetitions.includes(c.competition) &&
            c.paymentStatus !== "SUCCESS",
        );

        if (newComps.length > 0) {
          await addTeamCompetitions(teamId, newComps);
        }
        for (const comp of removedComps) {
          await removeTeamCompetition(teamId, comp.id);
        }
      } else {
        console.log("Creating team with:", {
          teamName,
          competitions: selectedCompetitions,
        });
        const result = await createTeam({
          teamName,
          competitions: selectedCompetitions,
        });
        console.log("Create team result:", result);
        if (result.success && result.team) {
          currentTeamId = result.team.id;
        } else {
          throw new Error(
            result.error || result.message || "Failed to create team",
          );
        }
      }

      // Step 2: Upload documents (team logo and leader documents)
      setIsUploadingDocs(true);
      let logoUrl = teamLogoUrl;
      let idCardUrl = leaderIdCardUrl;
      let bonafideUrl = leaderBonafideUrl;

      // Upload team logo
      if (teamLogo) {
        console.log("Uploading Team Logo for team:", currentTeamId);
        const logoResult = await uploadManagerFile(
          teamLogo,
          currentTeamId,
          "team-logo",
        );
        if (logoResult.success) {
          logoUrl = logoResult.publicUrl;
          console.log("Team Logo uploaded:", logoUrl);
        } else {
          throw new Error(logoResult.error || "Failed to upload Team Logo");
        }
      }

      // Update team with logo URL if uploaded
      if (logoUrl && logoUrl !== teamLogoUrl) {
        await updateTeam(currentTeamId, { teamLogoUrl: logoUrl });
      }

      if (leaderIdCard) {
        console.log("Uploading ID Card for team:", currentTeamId);
        const idResult = await uploadManagerFile(
          leaderIdCard,
          currentTeamId,
          "id-card",
        );
        if (idResult.success) {
          idCardUrl = idResult.publicUrl;
          console.log("ID Card uploaded:", idCardUrl);
        } else {
          throw new Error(idResult.error || "Failed to upload ID Card");
        }
      }

      if (leaderBonafide) {
        console.log("Uploading Bonafide for team:", currentTeamId);
        const bfResult = await uploadManagerFile(
          leaderBonafide,
          currentTeamId,
          "bonafide",
        );
        if (bfResult.success) {
          bonafideUrl = bfResult.publicUrl;
          console.log("Bonafide uploaded:", bonafideUrl);
        } else {
          throw new Error(bfResult.error || "Failed to upload Bonafide");
        }
      }
      setIsUploadingDocs(false);

      // Step 3: Add team members with leader documents
      const membersForApi = teamMembers.map((m) => {
        const memberData = {
          name: m.name || m.fullName,
          email: m.email,
          phone: m.phone,
          whatsapp: m.whatsapp,
          gender: (m.gender || "male").toLowerCase(),
          role: m.role || "",
          isTeamLeader: m.isTeamLeader || false,
        };

        // Only include document URLs for team leader
        if (m.isTeamLeader) {
          memberData.idCardUrl = idCardUrl;
          memberData.bonafideUrl = bonafideUrl;
        }

        return memberData;
      });

      console.log("Adding team members:", membersForApi);
      await addTeamMembersManager(currentTeamId, membersForApi);

      toast.success(
        isEditing ? "Team updated successfully!" : "Team created successfully!",
      );
      navigate("/manager/dashboard");
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error.message || "Failed to save team");
    } finally {
      setIsSaving(false);
      setIsUploadingDocs(false);
    }
  };

  const renderCell = (member, rowIndex, column) => {
    const isEditingThis =
      editingCell?.row === rowIndex && editingCell?.column === column.key;
    const value =
      column.key === "name"
        ? member.name || member.fullName
        : member[column.key] || "";

    if (isEditingThis) {
      if (column.type === "select") {
        return (
          <select
            value={value}
            onChange={(e) => updateMember(rowIndex, column.key, e.target.value)}
            onBlur={handleCellBlur}
            autoFocus
            className="w-full px-2 py-1.5 bg-white border-2 border-light-brown rounded-lg text-dark-brown focus:outline-none focus:border-dark-brown text-sm"
          >
            {column.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt.charAt(0).toUpperCase() + opt.slice(1)}
              </option>
            ))}
          </select>
        );
      }
      return (
        <input
          type={column.key === "email" ? "email" : "text"}
          value={value}
          onChange={(e) => updateMember(rowIndex, column.key, e.target.value)}
          onBlur={handleCellBlur}
          onKeyDown={handleKeyDown}
          autoFocus
          placeholder={column.placeholder}
          className="w-full px-2 py-1.5 bg-white border-2 border-light-brown rounded-lg text-dark-brown focus:outline-none focus:border-dark-brown text-sm"
        />
      );
    }

    const isMissing = column.required && !value;
    return (
      <div
        onClick={() => handleCellClick(rowIndex, column.key)}
        className={`px-2 py-1.5 cursor-pointer rounded-lg transition-colors text-sm truncate ${
          isMissing
            ? "bg-red/10 text-red italic"
            : "text-dark-brown hover:bg-dark-brown/5"
        }`}
        title={value || "Click to edit"}
      >
        {value || (isMissing ? "Required" : "—")}
      </div>
    );
  };

  const getTeamLeader = () => teamMembers.find((m) => m.isTeamLeader);

  if (isLoading) {
    return (
      <section className="min-h-screen bg-milk">
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-light-brown border-t-dark-brown rounded-full animate-spin mx-auto mb-4" />
            <p className="text-dark-brown/60 font-paragraph">Loading team...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-milk">
      <Toaster position="top-right" />

      {/* Header */}
      <header className="bg-dark-brown sticky top-0 z-50 shadow-lg">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Link to="/" className="flex items-center gap-3">
                <img src="/images/yv4.png" alt="YouthVibe" className="h-8" />
              </Link>
              <div className="hidden md:block h-6 w-px bg-milk/20" />
              <span className="hidden md:block text-milk/60 text-sm font-paragraph">
                {isEditing ? "Edit Team" : "Create Team"}
              </span>
            </div>
            <Link
              to="/manager/dashboard"
              className="px-4 py-2 bg-milk/10 hover:bg-milk/20 text-milk rounded-lg transition-colors text-sm font-paragraph"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Page Title */}
        <div className="mb-8">
          <p className="text-mid-brown text-sm uppercase tracking-widest font-paragraph mb-2">
            Step {step} of 3
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-dark-brown tracking-tight">
            {isEditing ? "Edit Your Team" : "Create New Team"}
          </h1>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {[
            { num: 1, label: "Team & Competitions" },
            { num: 2, label: "Team Members" },
            { num: 3, label: "Review" },
          ].map((s, idx) => (
            <div key={s.num} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all border-2 ${
                    step >= s.num
                      ? "bg-dark-brown text-milk border-dark-brown"
                      : "bg-white text-dark-brown/40 border-dark-brown/20"
                  }`}
                >
                  {step > s.num ? "✓" : s.num}
                </div>
                <span
                  className={`text-xs mt-2 font-paragraph hidden md:block ${
                    step >= s.num ? "text-dark-brown" : "text-dark-brown/40"
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {idx < 2 && (
                <div
                  className={`w-16 lg:w-24 h-0.5 mx-2 rounded ${step > s.num ? "bg-dark-brown" : "bg-dark-brown/20"}`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <div className="form-card bg-white rounded-2xl p-8 shadow-sm border border-dark-brown/5">
          {/* Step 1: Team Name & Competitions */}
          {step === 1 && (
            <div className="space-y-8">
              <div>
                <label className="block text-dark-brown font-bold text-sm mb-3">
                  Team Name <span className="text-red">*</span>
                </label>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Enter your team name"
                  className="w-full px-4 py-3 bg-milk border-2 border-dark-brown/10 rounded-xl text-dark-brown placeholder-dark-brown/40 focus:outline-none focus:border-dark-brown transition-colors text-lg"
                />
              </div>

              {/* Team Logo Upload */}
              <div>
                <label className="block text-dark-brown font-bold text-sm mb-3">
                  Team Logo{" "}
                  <span className="text-dark-brown/50 font-normal">
                    (Optional)
                  </span>
                </label>
                <div className="flex items-center gap-6">
                  {/* Logo Preview */}
                  <div className="w-24 h-24 bg-milk border-2 border-dashed border-dark-brown/20 rounded-xl flex items-center justify-center overflow-hidden">
                    {teamLogo ? (
                      <img
                        src={URL.createObjectURL(teamLogo)}
                        alt="Team Logo Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : teamLogoUrl ? (
                      <img
                        src={teamLogoUrl}
                        alt="Team Logo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl">🏆</span>
                    )}
                  </div>

                  {/* Upload Button */}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleTeamLogoUpload}
                      className="hidden"
                      id="teamLogoUpload"
                    />
                    <label
                      htmlFor="teamLogoUpload"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-dark-brown/5 hover:bg-dark-brown/10 text-dark-brown font-medium rounded-lg cursor-pointer transition-colors"
                    >
                      <span>📷</span>
                      {teamLogo
                        ? "Change Logo"
                        : teamLogoUrl
                          ? "Replace Logo"
                          : "Upload Logo"}
                    </label>
                    <p className="text-dark-brown/50 text-sm mt-2 font-paragraph">
                      PNG, JPG or WebP. Max 5MB.
                    </p>
                    {(teamLogo || teamLogoUrl) && (
                      <button
                        type="button"
                        onClick={() => {
                          setTeamLogo(null);
                          setTeamLogoUrl("");
                        }}
                        className="text-red text-sm mt-1 hover:underline"
                      >
                        Remove logo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-dark-brown font-bold text-sm mb-4">
                  Select Competitions <span className="text-red">*</span>
                  <span className="font-normal text-dark-brown/60 ml-2">
                    (You can select multiple)
                  </span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {COMPETITIONS.map((comp) => {
                    const isSelected = selectedCompetitions.includes(comp.id);
                    const existing = existingCompetitions.find(
                      (c) => c.competition === comp.id,
                    );
                    const isPaid = existing?.paymentStatus === "SUCCESS";

                    return (
                      <button
                        key={comp.id}
                        type="button"
                        onClick={() => toggleCompetition(comp.id)}
                        disabled={isPaid}
                        className={`p-5 rounded-xl border-2 text-left transition-all ${
                          isSelected
                            ? "border-dark-brown bg-dark-brown/5"
                            : "border-dark-brown/10 bg-milk hover:border-dark-brown/30"
                        } ${isPaid ? "opacity-60 cursor-not-allowed" : ""}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-light-brown/20 rounded-xl flex items-center justify-center">
                              <span className="text-2xl">{comp.icon}</span>
                            </div>
                            <div>
                              <p className="font-bold text-dark-brown">
                                {comp.name}
                              </p>
                              <p className="text-dark-brown/60 text-sm">
                                {comp.description}
                              </p>
                              <p className="text-dark-brown/40 text-xs mt-1">
                                {comp.minMembers}-{comp.maxMembers} members
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-dark-brown font-bold text-lg">
                              ₹{comp.price}
                            </p>
                            {isPaid && (
                              <span className="text-green-600 text-xs font-bold">
                                ✓ Paid
                              </span>
                            )}
                            {isSelected && !isPaid && (
                              <span className="text-mid-brown text-xs font-bold">
                                Selected
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Total */}
              <div className="flex items-center justify-between p-5 bg-milk rounded-xl border-2 border-dark-brown/10">
                <span className="text-dark-brown font-medium">
                  Selected: {selectedCompetitions.length} competition(s)
                </span>
                <span className="text-2xl font-bold text-dark-brown">
                  Total: ₹{calculateTotal()}
                </span>
              </div>
            </div>
          )}

          {/* Step 2: Team Members with Excel Upload */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-dark-brown">
                    Team Members
                  </h3>
                  <p className="text-dark-brown/60 text-sm font-paragraph">
                    Upload via Excel or add manually. Click cells to edit.
                    Assign one Team Leader.
                  </p>
                </div>
                {teamMembers.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearMembers}
                    className="px-4 py-2 bg-red/10 text-red rounded-lg hover:bg-red/20 transition-colors text-sm font-bold"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Excel Upload Zone */}
              {teamMembers.length === 0 && (
                <div className="space-y-4">
                  <div
                    {...getRootProps()}
                    className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
                      isDragActive
                        ? "border-dark-brown bg-dark-brown/5 scale-[1.01]"
                        : "border-dark-brown/20 bg-milk hover:border-dark-brown/40"
                    } ${isParsingExcel ? "pointer-events-none opacity-70" : ""}`}
                  >
                    <input {...getInputProps()} />
                    {isParsingExcel ? (
                      <div className="flex flex-col items-center">
                        <div className="w-12 h-12 border-4 border-light-brown border-t-dark-brown rounded-full animate-spin mb-4" />
                        <p className="text-dark-brown/70">
                          Processing Excel file...
                        </p>
                      </div>
                    ) : isDragActive ? (
                      <>
                        <div className="text-6xl mb-4 animate-bounce">📊</div>
                        <p className="text-dark-brown font-medium text-lg">
                          Drop your Excel file here...
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="w-20 h-20 bg-light-brown/20 rounded-full flex items-center justify-center mx-auto mb-4">
                          <span className="text-4xl">📊</span>
                        </div>
                        <p className="text-dark-brown font-bold text-lg mb-2">
                          Drag & drop your team members Excel file
                        </p>
                        <p className="text-dark-brown/50 mb-6 font-paragraph">
                          or click to browse files (.xlsx, .xls)
                        </p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadTemplate();
                          }}
                          className="px-5 py-2.5 bg-dark-brown text-milk font-bold text-sm rounded-lg hover:bg-mid-brown transition-colors inline-flex items-center gap-2"
                        >
                          <span>📥</span> Download Template
                        </button>
                      </>
                    )}
                  </div>

                  <div className="flex items-center">
                    <div className="flex-1 h-px bg-dark-brown/10" />
                    <span className="px-4 text-dark-brown/40 uppercase text-sm font-paragraph">
                      or
                    </span>
                    <div className="flex-1 h-px bg-dark-brown/10" />
                  </div>

                  <button
                    type="button"
                    onClick={addMember}
                    className="w-full py-4 border-2 border-dashed border-dark-brown/20 rounded-xl text-dark-brown font-bold uppercase hover:border-dark-brown/40 hover:bg-dark-brown/5 transition-all flex items-center justify-center gap-2"
                  >
                    <span className="text-xl">+</span> Add Team Members Manually
                  </button>
                </div>
              )}

              {/* Uploaded File Info */}
              {uploadedFile && (
                <div className="p-4 bg-light-brown/10 rounded-xl border border-light-brown/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                      <span className="text-xl">📊</span>
                    </div>
                    <div>
                      <p className="text-dark-brown font-medium">
                        {uploadedFile.name}
                      </p>
                      <p className="text-dark-brown/60 text-sm font-paragraph">
                        {teamMembers.length} members loaded
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleClearMembers}
                    className="text-red hover:text-red/80 text-sm font-bold"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Parse Errors */}
              {parseErrors.length > 0 && showParseErrors && (
                <div className="p-4 bg-red/5 rounded-xl border border-red/20">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-red font-bold">
                      ⚠️ {parseErrors.length} validation issues found
                    </p>
                    <button
                      onClick={() => setShowParseErrors(false)}
                      className="text-red/70 hover:text-red text-sm"
                    >
                      Hide
                    </button>
                  </div>
                  <ul className="space-y-1 text-red/80 text-sm max-h-40 overflow-y-auto font-paragraph">
                    {parseErrors.map((error, i) => (
                      <li key={i}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Editable Table */}
              {teamMembers.length > 0 && (
                <div className="space-y-4">
                  <div className="overflow-x-auto rounded-xl border border-dark-brown/10">
                    <table className="w-full min-w-[1000px]">
                      <thead>
                        <tr className="bg-milk">
                          <th className="px-3 py-3 text-left text-xs font-bold text-dark-brown/60 uppercase w-10">
                            #
                          </th>
                          <th className="px-3 py-3 text-center text-xs font-bold text-dark-brown/60 uppercase w-20">
                            Leader
                          </th>
                          {MEMBER_COLUMNS.map((col) => (
                            <th
                              key={col.key}
                              className="px-3 py-3 text-left text-xs font-bold text-dark-brown/60 uppercase"
                            >
                              {col.label}
                              {col.required && (
                                <span className="text-red ml-1">*</span>
                              )}
                            </th>
                          ))}
                          <th className="px-3 py-3 text-center text-xs font-bold text-dark-brown/60 uppercase w-16">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-dark-brown/5">
                        {teamMembers.map((member, index) => (
                          <tr
                            key={member.id || index}
                            className={`hover:bg-milk/50 ${member.isTeamLeader ? "bg-light-brown/10" : ""}`}
                          >
                            <td className="px-3 py-2 text-dark-brown/40 text-sm">
                              {index + 1}
                            </td>
                            <td className="px-3 py-2 text-center">
                              <button
                                type="button"
                                onClick={() => setTeamLeader(index)}
                                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                                  member.isTeamLeader
                                    ? "bg-dark-brown text-milk"
                                    : "bg-dark-brown/10 text-dark-brown/40 hover:bg-dark-brown/20"
                                }`}
                                title={
                                  member.isTeamLeader
                                    ? "Team Leader"
                                    : "Set as Team Leader"
                                }
                              >
                                👑
                              </button>
                            </td>
                            {MEMBER_COLUMNS.map((col) => (
                              <td key={col.key} className="px-3 py-2">
                                {renderCell(member, index, col)}
                              </td>
                            ))}
                            <td className="px-3 py-2 text-center">
                              <button
                                type="button"
                                onClick={() => removeMember(index)}
                                className="p-1.5 text-red hover:bg-red/10 rounded-lg transition-colors"
                                title="Remove member"
                              >
                                ✕
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Add More Members */}
                  <div className="flex items-center justify-between">
                    <p className="text-dark-brown/60 text-sm font-paragraph">
                      Total Members: {teamMembers.length}
                    </p>
                    <button
                      type="button"
                      onClick={addMember}
                      className="px-4 py-2 bg-dark-brown/5 text-dark-brown rounded-lg hover:bg-dark-brown/10 transition-colors text-sm font-bold flex items-center gap-2"
                    >
                      <span>+</span> Add Member
                    </button>
                  </div>

                  {/* Team Leader Documents */}
                  {getTeamLeader() && (
                    <div className="mt-6 p-6 bg-light-brown/10 rounded-xl border border-light-brown/30">
                      <h4 className="text-lg font-bold text-dark-brown mb-4 flex items-center gap-2">
                        👑 Team Leader Documents
                        <span className="text-sm font-normal text-dark-brown/60">
                          ({getTeamLeader()?.name || getTeamLeader()?.fullName})
                        </span>
                      </h4>
                      <p className="text-dark-brown/60 text-sm mb-4 font-paragraph">
                        Upload ID Card and Bonafide Certificate for the Team
                        Leader
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* ID Card Upload */}
                        <div>
                          <label className="block text-dark-brown font-medium text-sm mb-2">
                            ID Card <span className="text-red">*</span>
                          </label>
                          <div className="relative">
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              onChange={handleIdCardUpload}
                              className="hidden"
                              id="idCardUpload"
                            />
                            <label
                              htmlFor="idCardUpload"
                              className={`flex items-center justify-center gap-3 p-4 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                                leaderIdCard || leaderIdCardUrl
                                  ? "border-green-500 bg-green-50"
                                  : "border-dark-brown/20 hover:border-dark-brown/40 bg-white"
                              }`}
                            >
                              {leaderIdCard ? (
                                <>
                                  <span className="text-green-600">✓</span>
                                  <span className="text-dark-brown text-sm truncate">
                                    {leaderIdCard.name}
                                  </span>
                                </>
                              ) : leaderIdCardUrl ? (
                                <>
                                  <span className="text-green-600">✓</span>
                                  <span className="text-dark-brown text-sm">
                                    ID Card uploaded
                                  </span>
                                </>
                              ) : (
                                <>
                                  <span className="text-2xl">🪪</span>
                                  <span className="text-dark-brown/60 text-sm">
                                    Click to upload ID Card
                                  </span>
                                </>
                              )}
                            </label>
                          </div>
                        </div>

                        {/* Bonafide Upload */}
                        <div>
                          <label className="block text-dark-brown font-medium text-sm mb-2">
                            Bonafide Certificate{" "}
                            <span className="text-red">*</span>
                          </label>
                          <div className="relative">
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              onChange={handleBonafideUpload}
                              className="hidden"
                              id="bonafideUpload"
                            />
                            <label
                              htmlFor="bonafideUpload"
                              className={`flex items-center justify-center gap-3 p-4 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                                leaderBonafide || leaderBonafideUrl
                                  ? "border-green-500 bg-green-50"
                                  : "border-dark-brown/20 hover:border-dark-brown/40 bg-white"
                              }`}
                            >
                              {leaderBonafide ? (
                                <>
                                  <span className="text-green-600">✓</span>
                                  <span className="text-dark-brown text-sm truncate">
                                    {leaderBonafide.name}
                                  </span>
                                </>
                              ) : leaderBonafideUrl ? (
                                <>
                                  <span className="text-green-600">✓</span>
                                  <span className="text-dark-brown text-sm">
                                    Bonafide uploaded
                                  </span>
                                </>
                              ) : (
                                <>
                                  <span className="text-2xl">📄</span>
                                  <span className="text-dark-brown/60 text-sm">
                                    Click to upload Bonafide
                                  </span>
                                </>
                              )}
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-dark-brown mb-4">
                Review Your Team
              </h3>

              {/* Team Info */}
              <div className="p-5 bg-milk rounded-xl border border-dark-brown/10">
                <p className="text-dark-brown/60 text-sm font-paragraph mb-1">
                  Team Name
                </p>
                <p className="text-2xl font-bold text-dark-brown">{teamName}</p>
              </div>

              {/* Competitions */}
              <div className="p-5 bg-milk rounded-xl border border-dark-brown/10">
                <p className="text-dark-brown/60 text-sm font-paragraph mb-4">
                  Selected Competitions
                </p>
                <div className="space-y-3">
                  {selectedCompetitions.map((compId) => {
                    const comp = COMPETITIONS.find((c) => c.id === compId);
                    return (
                      <div
                        key={compId}
                        className="flex items-center justify-between p-3 bg-white rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-light-brown/20 rounded-lg flex items-center justify-center">
                            <span className="text-xl">{comp?.icon}</span>
                          </div>
                          <span className="text-dark-brown font-medium">
                            {comp?.name}
                          </span>
                        </div>
                        <span className="text-dark-brown font-bold">
                          ₹{comp?.price}
                        </span>
                      </div>
                    );
                  })}
                  <div className="pt-3 mt-3 border-t border-dark-brown/10 flex justify-between items-center">
                    <span className="text-dark-brown font-bold">
                      Total Amount
                    </span>
                    <span className="text-2xl font-bold text-dark-brown">
                      ₹{calculateTotal()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Team Leader Info */}
              {getTeamLeader() && (
                <div className="p-5 bg-light-brown/10 rounded-xl border border-light-brown/30">
                  <p className="text-dark-brown/60 text-sm font-paragraph mb-3">
                    Team Leader
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-dark-brown text-milk rounded-full flex items-center justify-center text-xl">
                      👑
                    </div>
                    <div>
                      <p className="text-dark-brown font-bold">
                        {getTeamLeader()?.name || getTeamLeader()?.fullName}
                      </p>
                      <p className="text-dark-brown/60 text-sm font-paragraph">
                        {getTeamLeader()?.email}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-4">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-green-600">✓</span>
                      <span className="text-dark-brown/70">ID Card</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-green-600">✓</span>
                      <span className="text-dark-brown/70">Bonafide</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Team Members Summary */}
              <div className="p-5 bg-milk rounded-xl border border-dark-brown/10">
                <p className="text-dark-brown/60 text-sm font-paragraph mb-4">
                  Team Members ({teamMembers.length})
                </p>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {teamMembers.map((member, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-between text-sm p-3 rounded-lg ${member.isTeamLeader ? "bg-light-brown/20" : "bg-white"}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${member.isTeamLeader ? "bg-dark-brown text-milk" : "bg-dark-brown/10 text-dark-brown"}`}
                        >
                          {member.isTeamLeader ? "👑" : index + 1}
                        </span>
                        <span className="text-dark-brown font-medium">
                          {member.name || member.fullName}
                        </span>
                        {member.isTeamLeader && (
                          <span className="text-xs bg-dark-brown text-milk px-2 py-0.5 rounded-full">
                            Leader
                          </span>
                        )}
                      </div>
                      <span className="text-dark-brown/60 font-paragraph">
                        {member.email}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-dark-brown/10">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="px-6 py-3 bg-dark-brown/5 hover:bg-dark-brown/10 text-dark-brown rounded-xl transition-colors font-medium"
              >
                ← Back
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-3 bg-dark-brown text-milk font-bold rounded-xl hover:bg-mid-brown transition-colors shadow-md hover:shadow-lg"
              >
                Next →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="px-8 py-3 bg-dark-brown text-milk font-bold rounded-xl hover:bg-mid-brown transition-colors shadow-md hover:shadow-lg disabled:opacity-50 flex items-center gap-2"
              >
                {isSaving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-milk/30 border-t-milk rounded-full animate-spin" />
                    {isUploadingDocs ? "Uploading Documents..." : "Saving..."}
                  </>
                ) : isEditing ? (
                  "Update Team"
                ) : (
                  "Create Team"
                )}
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-dark-brown/10 mt-20">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-dark-brown/40 font-paragraph text-sm">
              © 2026 YouthVibe. All rights reserved.
            </p>
            <Link
              to="/manager/dashboard"
              className="text-dark-brown/60 hover:text-dark-brown font-paragraph text-sm transition-colors"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </section>
  );
};

export default TeamRegistrationForm;
