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
  
  // Per-competition data: { competitionId: { members: [], uploadedFile: null, leaderIdCard: null, leaderBonafide: null, leaderIdCardUrl: "", leaderBonafideUrl: "" } }
  const [competitionData, setCompetitionData] = useState({});
  const [activeCompetition, setActiveCompetition] = useState(null);
  
  const [parseErrors, setParseErrors] = useState([]);
  const [showParseErrors, setShowParseErrors] = useState(false);
  const [editingCell, setEditingCell] = useState(null);

  // Team logo
  const [teamLogo, setTeamLogo] = useState(null);
  const [teamLogoUrl, setTeamLogoUrl] = useState("");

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
        const compIds = result.team.competitions?.map((c) => c.competition) || [];
        setSelectedCompetitions(compIds);
        
        // Initialize competition data structure
        const newCompData = {};
        compIds.forEach(compId => {
          newCompData[compId] = {
            members: [],
            uploadedFile: null,
            leaderIdCard: null,
            leaderBonafide: null,
            leaderIdCardUrl: "",
            leaderBonafideUrl: "",
          };
        });
        
        // Distribute existing members to their competitions
        if (result.team.members?.length > 0) {
          result.team.members.forEach(m => {
            const compId = m.competitionId || compIds[0]; // Fallback to first competition
            if (newCompData[compId]) {
              const memberData = {
                ...m,
                fullName: m.name || m.fullName,
                isLeader: m.isTeamLeader || m.isLeader || false,
              };
              newCompData[compId].members.push(memberData);
              
              // Load leader documents
              if (memberData.isLeader) {
                newCompData[compId].leaderIdCardUrl = m.idCardUrl || "";
                newCompData[compId].leaderBonafideUrl = m.bonafideUrl || "";
              }
            }
          });
        }
        
        setCompetitionData(newCompData);
        if (compIds.length > 0) {
          setActiveCompetition(compIds[0]);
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

  // Excel Dropzone - Per competition
  const onDropExcel = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0 || !activeCompetition) return;
    const file = acceptedFiles[0];
    setIsParsingExcel(true);
    setParseErrors([]);

    try {
      const result = await parseExcelFile(file);
      const members = result.members.map((m, idx) => ({
        ...m,
        name: m.fullName,
        isLeader: m.isLeader || idx === 0, // First member is leader by default if not specified
      }));
      
      // Ensure exactly one leader
      const hasLeader = members.some(m => m.isLeader);
      if (!hasLeader && members.length > 0) {
        members[0].isLeader = true;
      }
      
      setCompetitionData(prev => ({
        ...prev,
        [activeCompetition]: {
          ...prev[activeCompetition],
          members,
          uploadedFile: file,
        }
      }));

      if (result.hasErrors) {
        setParseErrors(result.errors);
        setShowParseErrors(true);
        toast.error(`Found ${result.errors.length} validation issues`);
      } else {
        const leader = members.find(m => m.isLeader);
        toast.success(
          `Loaded ${result.totalRows} members. Leader: ${leader?.fullName || 'First member'}`,
        );
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsParsingExcel(false);
    }
  }, [activeCompetition]);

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

  const handleDownloadTemplate = (competitionName = "") => {
    generateSampleTemplate(competitionName);
    toast.success("Template downloaded!");
  };

  const toggleCompetition = (compId) => {
    const existing = existingCompetitions.find((c) => c.competition === compId);
    if (existing?.paymentStatus === "SUCCESS") {
      toast.error("Cannot remove paid competition");
      return;
    }
    
    setSelectedCompetitions((prev) => {
      const isRemoving = prev.includes(compId);
      if (isRemoving) {
        // Remove competition data
        setCompetitionData(prevData => {
          const newData = { ...prevData };
          delete newData[compId];
          return newData;
        });
        // Update active competition if needed
        if (activeCompetition === compId) {
          const remaining = prev.filter(c => c !== compId);
          setActiveCompetition(remaining[0] || null);
        }
        return prev.filter((c) => c !== compId);
      } else {
        // Add new competition data structure
        setCompetitionData(prevData => ({
          ...prevData,
          [compId]: {
            members: [],
            uploadedFile: null,
            leaderIdCard: null,
            leaderBonafide: null,
            leaderIdCardUrl: "",
            leaderBonafideUrl: "",
          }
        }));
        if (!activeCompetition) {
          setActiveCompetition(compId);
        }
        return [...prev, compId];
      }
    });
  };

  const calculateTotal = () => {
    return selectedCompetitions.reduce((sum, compId) => {
      const comp = COMPETITIONS.find((c) => c.id === compId);
      return sum + (comp?.price || 0);
    }, 0);
  };

  const addMember = () => {
    if (!activeCompetition) return;
    const currentMembers = competitionData[activeCompetition]?.members || [];
    const isFirst = currentMembers.length === 0;
    
    setCompetitionData(prev => ({
      ...prev,
      [activeCompetition]: {
        ...prev[activeCompetition],
        members: [
          ...currentMembers,
          {
            id: Date.now(),
            name: "",
            fullName: "",
            email: "",
            phone: "",
            whatsapp: "",
            gender: "male",
            role: "",
            isLeader: isFirst, // First member is leader by default
          },
        ],
      }
    }));
    
    toast.success(
      isFirst ? "First member added as Leader" : "New member row added",
    );
  };

  const removeMember = (index) => {
    if (!activeCompetition) return;
    const currentMembers = competitionData[activeCompetition]?.members || [];
    
    if (currentMembers.length <= 1) {
      toast.error("At least one team member is required");
      return;
    }
    
    const removedMember = currentMembers[index];
    const updated = currentMembers.filter((_, i) => i !== index);
    
    // If removed member was leader, assign first member as leader
    if (removedMember.isLeader && updated.length > 0) {
      updated[0].isLeader = true;
      toast.success("Leader reassigned to first member");
    }
    
    setCompetitionData(prev => ({
      ...prev,
      [activeCompetition]: {
        ...prev[activeCompetition],
        members: updated,
      }
    }));
  };

  const setCompetitionLeader = (index) => {
    if (!activeCompetition) return;
    const currentMembers = competitionData[activeCompetition]?.members || [];
    
    const updated = currentMembers.map((member, i) => ({
      ...member,
      isLeader: i === index,
    }));
    
    setCompetitionData(prev => ({
      ...prev,
      [activeCompetition]: {
        ...prev[activeCompetition],
        members: updated,
      }
    }));
    
    toast.success(
      `${currentMembers[index]?.name || "Member"} is now the Leader for this competition`,
    );
  };

  const updateMember = (index, field, value) => {
    if (!activeCompetition) return;
    const currentMembers = competitionData[activeCompetition]?.members || [];
    
    const updated = currentMembers.map((member, i) => {
      if (i === index) {
        const updatedMember = { ...member, [field]: value };
        if (field === "name") updatedMember.fullName = value;
        if (field === "fullName") updatedMember.name = value;
        return updatedMember;
      }
      return member;
    });
    
    setCompetitionData(prev => ({
      ...prev,
      [activeCompetition]: {
        ...prev[activeCompetition],
        members: updated,
      }
    }));
  };

  const handleClearMembers = () => {
    if (!activeCompetition) return;
    
    setCompetitionData(prev => ({
      ...prev,
      [activeCompetition]: {
        members: [],
        uploadedFile: null,
        leaderIdCard: null,
        leaderBonafide: null,
        leaderIdCardUrl: prev[activeCompetition]?.leaderIdCardUrl || "",
        leaderBonafideUrl: prev[activeCompetition]?.leaderBonafideUrl || "",
      }
    }));
    setParseErrors([]);
    toast.success("Members cleared for this competition");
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

  // Accepted file types for documents
  const ACCEPTED_DOC_TYPES = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
    'application/pdf': ['.pdf'],
  };
  const ACCEPTED_DOC_EXTENSIONS = '.jpg,.jpeg,.png,.webp,.pdf';
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  // Helper to format file size
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  // Validate file type and size
  const validateDocumentFile = (file, docType) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    
    if (!allowedTypes.includes(file.type)) {
      toast.error(`${docType}: Only JPG, PNG, WebP, or PDF files are accepted`);
      return false;
    }
    
    if (file.size > MAX_FILE_SIZE) {
      toast.error(`${docType}: File size must be less than 5MB (yours: ${formatFileSize(file.size)})`);
      return false;
    }
    
    return true;
  };

  // Handle document upload for competition leader
  const handleIdCardUpload = (e) => {
    if (!activeCompetition) return;
    const file = e.target.files?.[0];
    if (file && validateDocumentFile(file, 'ID Card')) {
      setCompetitionData(prev => ({
        ...prev,
        [activeCompetition]: {
          ...prev[activeCompetition],
          leaderIdCard: file,
        }
      }));
      toast.success(`ID Card selected: ${file.name}`);
    }
    // Reset input to allow re-selecting same file
    e.target.value = '';
  };

  const handleBonafideUpload = (e) => {
    if (!activeCompetition) return;
    const file = e.target.files?.[0];
    if (file && validateDocumentFile(file, 'Bonafide')) {
      setCompetitionData(prev => ({
        ...prev,
        [activeCompetition]: {
          ...prev[activeCompetition],
          leaderBonafide: file,
        }
      }));
      toast.success(`Bonafide selected: ${file.name}`);
    }
    // Reset input to allow re-selecting same file
    e.target.value = '';
  };

  // Remove uploaded document
  const removeLeaderDocument = (docType) => {
    if (!activeCompetition) return;
    setCompetitionData(prev => ({
      ...prev,
      [activeCompetition]: {
        ...prev[activeCompetition],
        [docType]: null,
        [docType + 'Url']: '',
      }
    }));
    toast.success(`${docType === 'leaderIdCard' ? 'ID Card' : 'Bonafide'} removed`);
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
      // Validate each competition has members and leader with documents
      for (const compId of selectedCompetitions) {
        const comp = COMPETITIONS.find(c => c.id === compId);
        const data = competitionData[compId];
        const members = data?.members || [];
        
        if (members.length === 0) {
          toast.error(`${comp?.name || compId}: Add at least one member`);
          setActiveCompetition(compId);
          return false;
        }

        const hasLeader = members.some((m) => m.isLeader);
        if (!hasLeader) {
          toast.error(`${comp?.name || compId}: Assign a Leader`);
          setActiveCompetition(compId);
          return false;
        }

        // Validate each member
        for (let i = 0; i < members.length; i++) {
          const m = members[i];
          const name = m.name || m.fullName;
          if (!name?.trim()) {
            toast.error(`${comp?.name || compId} - Member ${i + 1}: Name is required`);
            setActiveCompetition(compId);
            return false;
          }
          if (!m.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email)) {
            toast.error(`${comp?.name || compId} - Member ${i + 1}: Valid email is required`);
            setActiveCompetition(compId);
            return false;
          }
          if (!m.phone?.trim()) {
            toast.error(`${comp?.name || compId} - Member ${i + 1}: Phone is required`);
            setActiveCompetition(compId);
            return false;
          }
          if (!m.whatsapp?.trim()) {
            toast.error(`${comp?.name || compId} - Member ${i + 1}: WhatsApp is required`);
            setActiveCompetition(compId);
            return false;
          }
        }

        // Check leader documents
        if (!data?.leaderIdCard && !data?.leaderIdCardUrl) {
          toast.error(`${comp?.name || compId}: Leader's ID Card is required`);
          setActiveCompetition(compId);
          return false;
        }
        if (!data?.leaderBonafide && !data?.leaderBonafideUrl) {
          toast.error(`${comp?.name || compId}: Leader's Bonafide is required`);
          setActiveCompetition(compId);
          return false;
        }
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

      // Step 2: Upload team logo
      setIsUploadingDocs(true);
      let logoUrl = teamLogoUrl;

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

      if (logoUrl && logoUrl !== teamLogoUrl) {
        await updateTeam(currentTeamId, { teamLogoUrl: logoUrl });
      }

      // Step 3: Upload documents and add members for each competition
      const allMembersForApi = [];
      
      for (const compId of selectedCompetitions) {
        const data = competitionData[compId];
        if (!data) continue;
        
        let idCardUrl = data.leaderIdCardUrl;
        let bonafideUrl = data.leaderBonafideUrl;

        // Upload leader ID card
        if (data.leaderIdCard) {
          console.log(`Uploading ID Card for ${compId} leader:`, currentTeamId);
          const idResult = await uploadManagerFile(
            data.leaderIdCard,
            currentTeamId,
            `id-card-${compId}`,
          );
          if (idResult.success) {
            idCardUrl = idResult.publicUrl;
          } else {
            throw new Error(`Failed to upload ID Card for ${compId}`);
          }
        }

        // Upload leader Bonafide
        if (data.leaderBonafide) {
          console.log(`Uploading Bonafide for ${compId} leader:`, currentTeamId);
          const bfResult = await uploadManagerFile(
            data.leaderBonafide,
            currentTeamId,
            `bonafide-${compId}`,
          );
          if (bfResult.success) {
            bonafideUrl = bfResult.publicUrl;
          } else {
            throw new Error(`Failed to upload Bonafide for ${compId}`);
          }
        }

        // Add members with competition info
        for (const m of data.members) {
          const memberData = {
            name: m.name || m.fullName,
            email: m.email,
            phone: m.phone,
            whatsapp: m.whatsapp,
            gender: (m.gender || "male").toLowerCase(),
            role: m.role || "",
            isTeamLeader: m.isLeader || false,
            competitionId: compId,
          };

          // Only include document URLs for leader
          if (m.isLeader) {
            memberData.idCardUrl = idCardUrl;
            memberData.bonafideUrl = bonafideUrl;
          }

          allMembersForApi.push(memberData);
        }
      }
      
      setIsUploadingDocs(false);

      console.log("Adding team members:", allMembersForApi);
      await addTeamMembersManager(currentTeamId, allMembersForApi);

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

          {/* Step 2: Team Members per Competition */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-dark-brown">
                  Team Members by Competition
                </h3>
                <p className="text-dark-brown/60 text-sm font-paragraph">
                  Upload a separate Excel file for each competition. Mark one leader per competition with ID & Bonafide.
                </p>
              </div>

              {/* Competition Tabs */}
              <div className="flex flex-wrap gap-2 border-b border-dark-brown/10 pb-4">
                {selectedCompetitions.map((compId) => {
                  const comp = COMPETITIONS.find((c) => c.id === compId);
                  const data = competitionData[compId];
                  const memberCount = data?.members?.length || 0;
                  const hasLeader = data?.members?.some(m => m.isLeader);
                  const hasDocs = (data?.leaderIdCard || data?.leaderIdCardUrl) && (data?.leaderBonafide || data?.leaderBonafideUrl);
                  const isComplete = memberCount > 0 && hasLeader && hasDocs;
                  
                  return (
                    <button
                      key={compId}
                      type="button"
                      onClick={() => setActiveCompetition(compId)}
                      className={`px-4 py-2.5 rounded-lg font-medium text-sm transition-all flex items-center gap-2 ${
                        activeCompetition === compId
                          ? "bg-dark-brown text-milk"
                          : "bg-milk text-dark-brown hover:bg-dark-brown/10"
                      }`}
                    >
                      <span>{comp?.icon}</span>
                      <span>{comp?.name}</span>
                      {isComplete ? (
                        <span className="text-green-400">✓</span>
                      ) : memberCount > 0 ? (
                        <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded">{memberCount}</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {/* Active Competition Content */}
              {activeCompetition && (() => {
                const comp = COMPETITIONS.find((c) => c.id === activeCompetition);
                const data = competitionData[activeCompetition] || { members: [] };
                const members = data.members || [];
                const leader = members.find(m => m.isLeader);

                return (
                  <div className="space-y-6">
                    {/* Competition Header */}
                    <div className="flex items-center justify-between p-4 bg-light-brown/10 rounded-xl">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{comp?.icon}</span>
                        <div>
                          <h4 className="text-lg font-bold text-dark-brown">{comp?.name}</h4>
                          <p className="text-dark-brown/60 text-sm">{comp?.minMembers}-{comp?.maxMembers} members required</p>
                        </div>
                      </div>
                      {members.length > 0 && (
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
                    {members.length === 0 && (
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
                              <p className="text-dark-brown/70">Processing Excel file...</p>
                            </div>
                          ) : isDragActive ? (
                            <>
                              <div className="text-6xl mb-4 animate-bounce">📊</div>
                              <p className="text-dark-brown font-medium text-lg">Drop your Excel file here...</p>
                            </>
                          ) : (
                            <>
                              <div className="w-20 h-20 bg-light-brown/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-4xl">📊</span>
                              </div>
                              <p className="text-dark-brown font-bold text-lg mb-2">
                                Upload Excel for {comp?.name}
                              </p>
                              <p className="text-dark-brown/50 mb-2 font-paragraph">
                                Include "Is Leader" column (yes/no) to designate the leader
                              </p>
                              <p className="text-dark-brown/50 mb-6 font-paragraph">
                                Drag & drop or click to browse (.xlsx, .xls)
                              </p>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDownloadTemplate(comp?.name);
                                }}
                                className="px-5 py-2.5 bg-dark-brown text-milk font-bold text-sm rounded-lg hover:bg-mid-brown transition-colors inline-flex items-center gap-2"
                              >
                                <span>📥</span> Download Template for {comp?.name}
                              </button>
                            </>
                          )}
                        </div>

                        <div className="flex items-center">
                          <div className="flex-1 h-px bg-dark-brown/10" />
                          <span className="px-4 text-dark-brown/40 uppercase text-sm font-paragraph">or</span>
                          <div className="flex-1 h-px bg-dark-brown/10" />
                        </div>

                        <button
                          type="button"
                          onClick={addMember}
                          className="w-full py-4 border-2 border-dashed border-dark-brown/20 rounded-xl text-dark-brown font-bold uppercase hover:border-dark-brown/40 hover:bg-dark-brown/5 transition-all flex items-center justify-center gap-2"
                        >
                          <span className="text-xl">+</span> Add Members Manually
                        </button>
                      </div>
                    )}

                    {/* Uploaded File Info */}
                    {data.uploadedFile && (
                      <div className="p-4 bg-light-brown/10 rounded-xl border border-light-brown/30 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                            <span className="text-xl">📊</span>
                          </div>
                          <div>
                            <p className="text-dark-brown font-medium">{data.uploadedFile.name}</p>
                            <p className="text-dark-brown/60 text-sm font-paragraph">{members.length} members loaded</p>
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
                          <p className="text-red font-bold">⚠️ {parseErrors.length} validation issues found</p>
                          <button onClick={() => setShowParseErrors(false)} className="text-red/70 hover:text-red text-sm">Hide</button>
                        </div>
                        <ul className="space-y-1 text-red/80 text-sm max-h-40 overflow-y-auto font-paragraph">
                          {parseErrors.map((error, i) => (
                            <li key={i}>• {error}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Members Table */}
                    {members.length > 0 && (
                      <div className="space-y-4">
                        <div className="overflow-x-auto rounded-xl border border-dark-brown/10">
                          <table className="w-full min-w-[1000px]">
                            <thead>
                              <tr className="bg-milk">
                                <th className="px-3 py-3 text-left text-xs font-bold text-dark-brown/60 uppercase w-10">#</th>
                                <th className="px-3 py-3 text-center text-xs font-bold text-dark-brown/60 uppercase w-20">Leader</th>
                                {MEMBER_COLUMNS.map((col) => (
                                  <th key={col.key} className="px-3 py-3 text-left text-xs font-bold text-dark-brown/60 uppercase">
                                    {col.label}
                                    {col.required && <span className="text-red ml-1">*</span>}
                                  </th>
                                ))}
                                <th className="px-3 py-3 text-center text-xs font-bold text-dark-brown/60 uppercase w-16">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-dark-brown/5">
                              {members.map((member, index) => (
                                <tr
                                  key={member.id || index}
                                  className={`hover:bg-milk/50 ${member.isLeader ? "bg-light-brown/10" : ""}`}
                                >
                                  <td className="px-3 py-2 text-dark-brown/40 text-sm">{index + 1}</td>
                                  <td className="px-3 py-2 text-center">
                                    <button
                                      type="button"
                                      onClick={() => setCompetitionLeader(index)}
                                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                                        member.isLeader
                                          ? "bg-dark-brown text-milk"
                                          : "bg-dark-brown/10 text-dark-brown/40 hover:bg-dark-brown/20"
                                      }`}
                                      title={member.isLeader ? "Competition Leader" : "Set as Leader"}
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
                            Total Members: {members.length}
                          </p>
                          <button
                            type="button"
                            onClick={addMember}
                            className="px-4 py-2 bg-dark-brown/5 text-dark-brown rounded-lg hover:bg-dark-brown/10 transition-colors text-sm font-bold flex items-center gap-2"
                          >
                            <span>+</span> Add Member
                          </button>
                        </div>

                        {/* Leader Documents */}
                        {leader && (
                          <div className="mt-6 p-6 bg-light-brown/10 rounded-xl border border-light-brown/30">
                            <h4 className="text-lg font-bold text-dark-brown mb-4 flex items-center gap-2">
                              👑 {comp?.name} Leader Documents
                              <span className="text-sm font-normal text-dark-brown/60">
                                ({leader?.name || leader?.fullName})
                              </span>
                            </h4>
                            <p className="text-dark-brown/60 text-sm mb-4 font-paragraph">
                              Upload ID Card and Bonafide Certificate for this competition's leader
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* ID Card Upload */}
                              <div>
                                <label className="block text-dark-brown font-medium text-sm mb-2">
                                  ID Card <span className="text-red">*</span>
                                  <span className="text-dark-brown/40 font-normal ml-2">(JPG, PNG, WebP, PDF)</span>
                                </label>
                                <div className="relative">
                                  <input
                                    type="file"
                                    accept={ACCEPTED_DOC_EXTENSIONS}
                                    onChange={handleIdCardUpload}
                                    className="hidden"
                                    id={`idCardUpload-${activeCompetition}`}
                                  />
                                  {data.leaderIdCard || data.leaderIdCardUrl ? (
                                    <div className="p-4 border-2 border-green-500 bg-green-50 rounded-xl">
                                      <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                          {data.leaderIdCard?.type?.includes('pdf') ? (
                                            <span className="text-xl">📄</span>
                                          ) : (
                                            <span className="text-xl">🖼️</span>
                                          )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <p className="text-dark-brown text-sm font-medium truncate">
                                            {data.leaderIdCard?.name || 'ID Card uploaded'}
                                          </p>
                                          {data.leaderIdCard && (
                                            <p className="text-dark-brown/50 text-xs">
                                              {formatFileSize(data.leaderIdCard.size)}
                                            </p>
                                          )}
                                        </div>
                                        <div className="flex gap-2">
                                          <label
                                            htmlFor={`idCardUpload-${activeCompetition}`}
                                            className="p-2 text-dark-brown/60 hover:text-dark-brown hover:bg-white rounded-lg cursor-pointer transition-colors"
                                            title="Replace file"
                                          >
                                            🔄
                                          </label>
                                          <button
                                            type="button"
                                            onClick={() => removeLeaderDocument('leaderIdCard')}
                                            className="p-2 text-red/60 hover:text-red hover:bg-red/10 rounded-lg transition-colors"
                                            title="Remove file"
                                          >
                                            ✕
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <label
                                      htmlFor={`idCardUpload-${activeCompetition}`}
                                      className="flex flex-col items-center gap-2 p-6 border-2 border-dashed border-dark-brown/20 hover:border-dark-brown/40 bg-white rounded-xl cursor-pointer transition-all group"
                                    >
                                      <span className="text-3xl group-hover:scale-110 transition-transform">🪪</span>
                                      <span className="text-dark-brown font-medium text-sm">Upload ID Card</span>
                                      <span className="text-dark-brown/40 text-xs">Max 5MB</span>
                                    </label>
                                  )}
                                </div>
                              </div>

                              {/* Bonafide Upload */}
                              <div>
                                <label className="block text-dark-brown font-medium text-sm mb-2">
                                  Bonafide Certificate <span className="text-red">*</span>
                                  <span className="text-dark-brown/40 font-normal ml-2">(JPG, PNG, WebP, PDF)</span>
                                </label>
                                <div className="relative">
                                  <input
                                    type="file"
                                    accept={ACCEPTED_DOC_EXTENSIONS}
                                    onChange={handleBonafideUpload}
                                    className="hidden"
                                    id={`bonafideUpload-${activeCompetition}`}
                                  />
                                  {data.leaderBonafide || data.leaderBonafideUrl ? (
                                    <div className="p-4 border-2 border-green-500 bg-green-50 rounded-xl">
                                      <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                          {data.leaderBonafide?.type?.includes('pdf') ? (
                                            <span className="text-xl">📄</span>
                                          ) : (
                                            <span className="text-xl">🖼️</span>
                                          )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <p className="text-dark-brown text-sm font-medium truncate">
                                            {data.leaderBonafide?.name || 'Bonafide uploaded'}
                                          </p>
                                          {data.leaderBonafide && (
                                            <p className="text-dark-brown/50 text-xs">
                                              {formatFileSize(data.leaderBonafide.size)}
                                            </p>
                                          )}
                                        </div>
                                        <div className="flex gap-2">
                                          <label
                                            htmlFor={`bonafideUpload-${activeCompetition}`}
                                            className="p-2 text-dark-brown/60 hover:text-dark-brown hover:bg-white rounded-lg cursor-pointer transition-colors"
                                            title="Replace file"
                                          >
                                            🔄
                                          </label>
                                          <button
                                            type="button"
                                            onClick={() => removeLeaderDocument('leaderBonafide')}
                                            className="p-2 text-red/60 hover:text-red hover:bg-red/10 rounded-lg transition-colors"
                                            title="Remove file"
                                          >
                                            ✕
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <label
                                      htmlFor={`bonafideUpload-${activeCompetition}`}
                                      className="flex flex-col items-center gap-2 p-6 border-2 border-dashed border-dark-brown/20 hover:border-dark-brown/40 bg-white rounded-xl cursor-pointer transition-all group"
                                    >
                                      <span className="text-3xl group-hover:scale-110 transition-transform">📜</span>
                                      <span className="text-dark-brown font-medium text-sm">Upload Bonafide</span>
                                      <span className="text-dark-brown/40 text-xs">Max 5MB</span>
                                    </label>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {!activeCompetition && (
                <div className="p-10 text-center bg-milk rounded-xl border-2 border-dashed border-dark-brown/20">
                  <span className="text-4xl mb-4 block">👆</span>
                  <p className="text-dark-brown/60 font-paragraph">Select a competition tab above to add team members</p>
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

              {/* Competition Leaders & Members */}
              {selectedCompetitions.map((compId) => {
                const comp = COMPETITIONS.find((c) => c.id === compId);
                const data = competitionData[compId];
                const members = data?.members || [];
                const leader = members.find(m => m.isLeader);
                const hasDocs = (data?.leaderIdCard || data?.leaderIdCardUrl) && (data?.leaderBonafide || data?.leaderBonafideUrl);

                return (
                  <div key={compId} className="p-5 bg-light-brown/10 rounded-xl border border-light-brown/30">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-2xl">{comp?.icon}</span>
                      <div>
                        <p className="text-dark-brown font-bold">{comp?.name}</p>
                        <p className="text-dark-brown/60 text-sm">{members.length} members</p>
                      </div>
                    </div>

                    {/* Leader Info */}
                    {leader && (
                      <div className="bg-white p-4 rounded-lg mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-dark-brown text-milk rounded-full flex items-center justify-center text-xl">
                            👑
                          </div>
                          <div className="flex-1">
                            <p className="text-dark-brown font-bold">
                              {leader?.name || leader?.fullName}
                            </p>
                            <p className="text-dark-brown/60 text-sm font-paragraph">
                              {leader?.email}
                            </p>
                          </div>
                          <span className="text-xs bg-dark-brown text-milk px-2 py-0.5 rounded-full">
                            Leader
                          </span>
                        </div>
                        <div className="mt-3 flex gap-4">
                          <div className="flex items-center gap-2 text-sm">
                            <span className={hasDocs ? "text-green-600" : "text-red"}>
                              {hasDocs ? "✓" : "✕"}
                            </span>
                            <span className="text-dark-brown/70">ID Card</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <span className={hasDocs ? "text-green-600" : "text-red"}>
                              {hasDocs ? "✓" : "✕"}
                            </span>
                            <span className="text-dark-brown/70">Bonafide</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Other Members */}
                    {members.filter(m => !m.isLeader).length > 0 && (
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {members.filter(m => !m.isLeader).map((member, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between text-sm p-3 rounded-lg bg-white"
                          >
                            <div className="flex items-center gap-3">
                              <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-dark-brown/10 text-dark-brown">
                                {index + 1}
                              </span>
                              <span className="text-dark-brown font-medium">
                                {member.name || member.fullName}
                              </span>
                            </div>
                            <span className="text-dark-brown/60 font-paragraph">
                              {member.email}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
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
                className="px-6 py-3 bg-dark-brown text-milk font-bold rounded-xl hover:bg-mid-brown transition-colors shadow-md hover:shadow-lg active:scale-95 active:shadow-sm"
              >
                Next →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className={`px-8 py-3 font-bold rounded-xl transition-all duration-200 flex items-center gap-3 min-w-[180px] justify-center ${
                  isSaving 
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white cursor-wait shadow-lg shadow-orange-500/30" 
                    : "bg-dark-brown text-milk hover:bg-mid-brown shadow-md hover:shadow-lg active:scale-95 active:shadow-sm"
                }`}
              >
                {isSaving ? (
                  <>
                    <div className="relative w-5 h-5">
                      <div className="absolute inset-0 border-2 border-white/30 rounded-full" />
                      <div className="absolute inset-0 border-2 border-transparent border-t-white rounded-full animate-spin" />
                    </div>
                    <span className="animate-pulse">
                      {isUploadingDocs ? "Uploading..." : "Creating Team..."}
                    </span>
                  </>
                ) : isEditing ? (
                  <>
                    <span>✓</span>
                    <span>Update Team</span>
                  </>
                ) : (
                  <>
                    <span>🚀</span>
                    <span>Create Team</span>
                  </>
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
