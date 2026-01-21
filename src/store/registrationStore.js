import { create } from "zustand";
import { persist } from "zustand/middleware";

const DRAFT_EXPIRY_DAYS = 7;

const initialLeaderData = {
  fullName: "",
  email: "",
  phone: "",
  whatsapp: "",
  gender: "",
  collegeName: "",
  // Legacy fields for backward compatibility with single-competition flow
  teamName: "",
  competitionCategory: "",
};

const initialDocuments = {
  idCard: null,
  bonafide: null,
};

const initialState = {
  // Current step (1: Leader Info, 2: Select Competitions, 3: Team Details, 4: Review & Submit)
  currentStep: 1,

  // Leader data (shared across all competitions)
  leaderData: { ...initialLeaderData },
  leaderId: null, // Will be set after first registration

  // Leader documents (shared)
  leaderDocuments: { ...initialDocuments },
  leaderDocumentPreviews: {
    idCard: null,
    bonafide: null,
  },

  // Legacy aliases for backward compatibility
  documents: { ...initialDocuments, teamLogo: null },
  documentPreviews: { idCard: null, bonafide: null, teamLogo: null },
  teamMembers: [], // Legacy - for single competition flow
  originalExcelFile: null, // Legacy
  registrationId: null, // Legacy
  registrationCode: null, // Legacy
  status: "DRAFT", // Legacy
  paymentStatus: "PENDING", // Legacy

  // Multiple competitions/teams
  competitions: [], // Array of competition data

  // Currently editing competition index
  activeCompetitionIndex: 0,

  // Timestamps
  createdAt: null,
  lastEditTimestamp: null,

  // UI State
  isLoading: false,
  errors: {},
};

export const useRegistrationStore = create(
  persist(
    (set, get) => ({
      ...initialState,

      // Set current step
      setCurrentStep: (step) => set({ currentStep: step }),

      // Update leader data
      updateLeaderData: (field, value) =>
        set((state) => ({
          leaderData: { ...state.leaderData, [field]: value },
          lastEditTimestamp: new Date().toISOString(),
        })),

      // Set all leader data at once
      setLeaderData: (data) =>
        set((state) => ({
          leaderData: { ...state.leaderData, ...data },
          lastEditTimestamp: new Date().toISOString(),
        })),

      // Set leader document
      setLeaderDocument: (type, file, preview) =>
        set((state) => ({
          leaderDocuments: { ...state.leaderDocuments, [type]: file },
          leaderDocumentPreviews: {
            ...state.leaderDocumentPreviews,
            [type]: preview,
          },
          lastEditTimestamp: new Date().toISOString(),
        })),

      // Remove leader document
      removeLeaderDocument: (type) =>
        set((state) => ({
          leaderDocuments: { ...state.leaderDocuments, [type]: null },
          leaderDocumentPreviews: {
            ...state.leaderDocumentPreviews,
            [type]: null,
          },
          lastEditTimestamp: new Date().toISOString(),
        })),

      // Legacy document methods for backward compatibility
      setDocument: (type, file, preview) => {
        if (type === "idCard" || type === "bonafide") {
          set((state) => ({
            leaderDocuments: { ...state.leaderDocuments, [type]: file },
            leaderDocumentPreviews: {
              ...state.leaderDocumentPreviews,
              [type]: preview,
            },
            documents: { ...state.documents, [type]: file },
            documentPreviews: { ...state.documentPreviews, [type]: preview },
            lastEditTimestamp: new Date().toISOString(),
          }));
        } else {
          set((state) => ({
            documents: { ...state.documents, [type]: file },
            documentPreviews: { ...state.documentPreviews, [type]: preview },
            lastEditTimestamp: new Date().toISOString(),
          }));
          const index = get().activeCompetitionIndex;
          if (get().competitions[index]) {
            get().setCompetitionDocument(index, type, file, preview);
          }
        }
      },

      removeDocument: (type) => {
        if (type === "idCard" || type === "bonafide") {
          set((state) => ({
            leaderDocuments: { ...state.leaderDocuments, [type]: null },
            leaderDocumentPreviews: {
              ...state.leaderDocumentPreviews,
              [type]: null,
            },
            documents: { ...state.documents, [type]: null },
            documentPreviews: { ...state.documentPreviews, [type]: null },
            lastEditTimestamp: new Date().toISOString(),
          }));
        } else {
          set((state) => ({
            documents: { ...state.documents, [type]: null },
            documentPreviews: { ...state.documentPreviews, [type]: null },
            lastEditTimestamp: new Date().toISOString(),
          }));
          const index = get().activeCompetitionIndex;
          if (get().competitions[index]) {
            get().removeCompetitionDocument(index, type);
          }
        }
      },

      // ==================== COMPETITION MANAGEMENT ====================

      // Add a new competition
      addCompetition: (category) =>
        set((state) => ({
          competitions: [
            ...state.competitions,
            {
              id: Date.now().toString(),
              teamName: "",
              competitionCategory: category,
              teamMembers: [],
              documents: {
                teamLogo: null,
                performanceVideo: null,
                projectDoc: null,
              },
              documentPreviews: {
                teamLogo: null,
                performanceVideo: null,
                projectDoc: null,
              },
              competitionDetails: {},
              originalExcelFile: null,
              registrationId: null,
              registrationCode: null,
              status: "DRAFT",
              paymentStatus: "PENDING",
            },
          ],
          activeCompetitionIndex: state.competitions.length,
          lastEditTimestamp: new Date().toISOString(),
        })),

      // Remove a competition
      removeCompetition: (index) =>
        set((state) => {
          const newCompetitions = state.competitions.filter(
            (_, i) => i !== index,
          );
          return {
            competitions: newCompetitions,
            activeCompetitionIndex: Math.min(
              state.activeCompetitionIndex,
              newCompetitions.length - 1,
            ),
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Set active competition
      setActiveCompetition: (index) => set({ activeCompetitionIndex: index }),

      // Update competition data
      updateCompetition: (index, field, value) =>
        set((state) => {
          const newCompetitions = [...state.competitions];
          newCompetitions[index] = {
            ...newCompetitions[index],
            [field]: value,
          };
          return {
            competitions: newCompetitions,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Update competition details (category-specific fields)
      updateCompetitionDetails: (index, details) =>
        set((state) => {
          const newCompetitions = [...state.competitions];
          newCompetitions[index] = {
            ...newCompetitions[index],
            competitionDetails: {
              ...newCompetitions[index].competitionDetails,
              ...details,
            },
          };
          return {
            competitions: newCompetitions,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Set competition document
      setCompetitionDocument: (compIndex, type, file, preview) =>
        set((state) => {
          const newCompetitions = [...state.competitions];
          newCompetitions[compIndex] = {
            ...newCompetitions[compIndex],
            documents: {
              ...newCompetitions[compIndex].documents,
              [type]: file,
            },
            documentPreviews: {
              ...newCompetitions[compIndex].documentPreviews,
              [type]: preview,
            },
          };
          return {
            competitions: newCompetitions,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Remove competition document
      removeCompetitionDocument: (compIndex, type) =>
        set((state) => {
          const newCompetitions = [...state.competitions];
          newCompetitions[compIndex] = {
            ...newCompetitions[compIndex],
            documents: {
              ...newCompetitions[compIndex].documents,
              [type]: null,
            },
            documentPreviews: {
              ...newCompetitions[compIndex].documentPreviews,
              [type]: null,
            },
          };
          return {
            competitions: newCompetitions,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Set team members for a competition
      setCompetitionTeamMembers: (compIndex, members) =>
        set((state) => {
          const newCompetitions = [...state.competitions];
          newCompetitions[compIndex] = {
            ...newCompetitions[compIndex],
            teamMembers: members,
          };
          return {
            competitions: newCompetitions,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Update single team member in a competition
      updateCompetitionTeamMember: (compIndex, memberIndex, field, value) =>
        set((state) => {
          const newCompetitions = [...state.competitions];
          const newMembers = [...newCompetitions[compIndex].teamMembers];
          newMembers[memberIndex] = {
            ...newMembers[memberIndex],
            [field]: value,
          };
          newCompetitions[compIndex] = {
            ...newCompetitions[compIndex],
            teamMembers: newMembers,
          };
          return {
            competitions: newCompetitions,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Add team member to a competition
      addCompetitionTeamMember: (compIndex) =>
        set((state) => {
          const newCompetitions = [...state.competitions];
          newCompetitions[compIndex] = {
            ...newCompetitions[compIndex],
            teamMembers: [
              ...newCompetitions[compIndex].teamMembers,
              {
                id: Date.now(),
                fullName: "",
                email: "",
                phone: "",
                whatsapp: "",
                gender: "",
                department: "",
                studentId: "",
              },
            ],
          };
          return {
            competitions: newCompetitions,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Remove team member from a competition
      removeCompetitionTeamMember: (compIndex, memberIndex) =>
        set((state) => {
          const newCompetitions = [...state.competitions];
          newCompetitions[compIndex] = {
            ...newCompetitions[compIndex],
            teamMembers: newCompetitions[compIndex].teamMembers.filter(
              (_, i) => i !== memberIndex,
            ),
          };
          return {
            competitions: newCompetitions,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Set Excel file for a competition
      setCompetitionExcelFile: (compIndex, file) =>
        set((state) => {
          const newCompetitions = [...state.competitions];
          newCompetitions[compIndex] = {
            ...newCompetitions[compIndex],
            originalExcelFile: file,
          };
          return {
            competitions: newCompetitions,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // ==================== LEGACY METHODS (for backward compatibility) ====================

      // Legacy: Set team members (works with top-level teamMembers for backward compatibility)
      setTeamMembers: (members) =>
        set({
          teamMembers: members,
          lastEditTimestamp: new Date().toISOString(),
        }),

      // Legacy: Update single team member
      updateTeamMember: (memberIndex, field, value) =>
        set((state) => {
          const newMembers = [...state.teamMembers];
          newMembers[memberIndex] = {
            ...newMembers[memberIndex],
            [field]: value,
          };
          return {
            teamMembers: newMembers,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Legacy: Add team member
      addTeamMember: () =>
        set((state) => ({
          teamMembers: [
            ...state.teamMembers,
            {
              id: Date.now(),
              fullName: "",
              email: "",
              phone: "",
              whatsapp: "",
              gender: "",
              department: "",
              studentId: "",
            },
          ],
          lastEditTimestamp: new Date().toISOString(),
        })),

      // Legacy: Remove team member
      removeTeamMember: (memberIndex) =>
        set((state) => ({
          teamMembers: state.teamMembers.filter((_, i) => i !== memberIndex),
          lastEditTimestamp: new Date().toISOString(),
        })),

      // Legacy: Set original Excel file
      setOriginalExcelFile: (file) =>
        set({
          originalExcelFile: file,
          lastEditTimestamp: new Date().toISOString(),
        }),

      // ==================== REGISTRATION & STATUS ====================

      // Set leader ID (returned from server after first registration)
      setLeaderId: (id) =>
        set({
          leaderId: id,
          lastEditTimestamp: new Date().toISOString(),
        }),

      // Set registration info for a specific competition
      setCompetitionRegistrationInfo: (compIndex, info) =>
        set((state) => {
          const newCompetitions = [...state.competitions];
          newCompetitions[compIndex] = {
            ...newCompetitions[compIndex],
            registrationId: info.registrationId || null,
            registrationCode: info.registrationCode || null,
            status: info.status || "DRAFT",
          };
          return {
            competitions: newCompetitions,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Legacy: Set registration info (for active competition)
      setRegistrationInfo: (info) => {
        const index = get().activeCompetitionIndex;
        if (get().competitions[index]) {
          get().setCompetitionRegistrationInfo(index, info);
        }
        set({
          createdAt: info.createdAt || new Date().toISOString(),
          lastEditTimestamp: new Date().toISOString(),
        });
      },

      // Set loading state
      setLoading: (isLoading) => set({ isLoading }),

      // Set errors
      setErrors: (errors) => set({ errors }),

      // Clear specific error
      clearError: (field) =>
        set((state) => {
          const newErrors = { ...state.errors };
          delete newErrors[field];
          return { errors: newErrors };
        }),

      // Submit registration for a specific competition
      submitCompetitionRegistration: (compIndex) =>
        set((state) => {
          const newCompetitions = [...state.competitions];
          newCompetitions[compIndex] = {
            ...newCompetitions[compIndex],
            status: "SUBMITTED",
          };
          return {
            competitions: newCompetitions,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Legacy: Submit registration (for active competition)
      submitRegistration: async () => {
        const index = get().activeCompetitionIndex;
        if (get().competitions[index]) {
          get().submitCompetitionRegistration(index);
        }
      },

      // Update payment status for a specific competition
      updateCompetitionPaymentStatus: (compIndex, status) =>
        set((state) => {
          const newCompetitions = [...state.competitions];
          newCompetitions[compIndex] = {
            ...newCompetitions[compIndex],
            paymentStatus: status,
            status:
              status === "SUCCESS" ? "PAID" : newCompetitions[compIndex].status,
          };
          return {
            competitions: newCompetitions,
            lastEditTimestamp: new Date().toISOString(),
          };
        }),

      // Legacy: Update payment status (for active competition)
      updatePaymentStatus: (status) => {
        const index = get().activeCompetitionIndex;
        if (get().competitions[index]) {
          get().updateCompetitionPaymentStatus(index, status);
        }
      },

      // Check if draft is expired
      isDraftExpired: () => {
        const state = get();
        if (!state.lastEditTimestamp) return false;

        const lastEdit = new Date(state.lastEditTimestamp);
        const now = new Date();
        const diffDays = (now - lastEdit) / (1000 * 60 * 60 * 24);

        return diffDays > DRAFT_EXPIRY_DAYS;
      },

      // Reset entire form
      resetForm: () =>
        set({
          ...initialState,
          createdAt: null,
          lastEditTimestamp: null,
        }),

      // Save draft (triggers persist)
      saveDraft: () =>
        set({
          lastEditTimestamp: new Date().toISOString(),
        }),

      // Check if form has draft data
      hasDraftData: () => {
        const state = get();
        return (
          state.leaderData.email !== "" ||
          state.leaderData.fullName !== "" ||
          state.teamMembers.length > 0 ||
          state.competitions.length > 0 ||
          state.documents.idCard !== null ||
          state.leaderDocuments.idCard !== null
        );
      },

      // Get all selected competition categories
      getSelectedCategories: () => {
        const state = get();
        return state.competitions.map((c) => c.competitionCategory);
      },

      // Check if a category is already selected
      isCategorySelected: (category) => {
        const state = get();
        return state.competitions.some(
          (c) => c.competitionCategory === category,
        );
      },

      // ==================== VALIDATION ====================

      // Validate leader form
      validateLeaderForm: () => {
        const state = get();
        const errors = {};
        const { leaderData } = state;

        if (!leaderData.fullName.trim())
          errors.fullName = "Full name is required";
        if (!leaderData.email.trim()) errors.email = "Email is required";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(leaderData.email)) {
          errors.email = "Invalid email format";
        }
        if (!leaderData.phone.trim()) errors.phone = "Phone number is required";
        else if (
          !/^\+?[\d\s-]{10,15}$/.test(leaderData.phone.replace(/\s/g, ""))
        ) {
          errors.phone = "Invalid phone number";
        }
        if (!leaderData.whatsapp.trim())
          errors.whatsapp = "WhatsApp number is required";
        else if (
          !/^\+?[\d\s-]{10,15}$/.test(leaderData.whatsapp.replace(/\s/g, ""))
        ) {
          errors.whatsapp = "Invalid WhatsApp number";
        }
        if (!leaderData.gender) errors.gender = "Gender is required";
        if (!leaderData.collegeName.trim())
          errors.collegeName = "College name is required";
        // Legacy validation for single-competition flow
        if (!leaderData.teamName?.trim())
          errors.teamName = "Team name is required";
        if (!leaderData.competitionCategory)
          errors.competitionCategory = "Competition category is required";

        set({ errors });
        return Object.keys(errors).length === 0;
      },

      // Validate leader documents
      validateLeaderDocuments: () => {
        const state = get();
        const errors = { ...state.errors };

        if (!state.documents.idCard && !state.leaderDocuments.idCard)
          errors.idCard = "University ID card is required";
        if (!state.documents.bonafide && !state.leaderDocuments.bonafide)
          errors.bonafide = "Bonafide certificate is required";

        set({ errors });
        return !errors.idCard && !errors.bonafide;
      },

      // Legacy: Validate documents
      validateDocuments: () => get().validateLeaderDocuments(),

      // Validate competition selection
      validateCompetitionSelection: () => {
        const state = get();
        const errors = { ...state.errors };

        if (state.competitions.length === 0) {
          errors.competitions = "Please select at least one competition";
        } else {
          delete errors.competitions;
        }

        set({ errors });
        return state.competitions.length > 0;
      },

      // Validate a specific competition
      validateCompetition: (compIndex) => {
        const state = get();
        const competition = state.competitions[compIndex];
        const errors = { ...state.errors };
        const compErrors = {};

        if (!competition) return false;

        if (!competition.teamName.trim()) {
          compErrors.teamName = "Team name is required";
        }

        if (competition.teamMembers.length < 2) {
          compErrors.teamMembers = "At least 2 team members are required";
        } else if (competition.teamMembers.length > 40) {
          compErrors.teamMembers = "Maximum 40 team members allowed";
        } else {
          const whatsappNumbers = new Set();
          const emails = new Set();
          let hasDuplicates = false;
          let hasMissingFields = false;

          competition.teamMembers.forEach((member) => {
            if (!member.fullName || !member.email || !member.whatsapp) {
              hasMissingFields = true;
            }
            if (whatsappNumbers.has(member.whatsapp)) {
              hasDuplicates = true;
            }
            if (emails.has(member.email)) {
              hasDuplicates = true;
            }
            whatsappNumbers.add(member.whatsapp);
            emails.add(member.email);
          });

          if (hasDuplicates) {
            compErrors.teamMembers =
              "Duplicate email or WhatsApp numbers found";
          } else if (hasMissingFields) {
            compErrors.teamMembers =
              "All team members must have name, email, and WhatsApp";
          }
        }

        errors[`competition_${compIndex}`] = compErrors;
        set({ errors });

        return Object.keys(compErrors).length === 0;
      },

      // Legacy: Validate team members (uses top-level teamMembers for backward compatibility)
      validateTeamMembers: () => {
        const state = get();
        const errors = { ...state.errors };

        if (state.teamMembers.length < 2) {
          errors.teamMembers = "At least 2 team members are required";
        } else if (state.teamMembers.length > 40) {
          errors.teamMembers = "Maximum 40 team members allowed";
        } else {
          const whatsappNumbers = new Set();
          const emails = new Set();
          let hasDuplicates = false;
          let hasMissingFields = false;

          state.teamMembers.forEach((member) => {
            if (!member.fullName || !member.email || !member.whatsapp) {
              hasMissingFields = true;
            }
            if (whatsappNumbers.has(member.whatsapp)) {
              hasDuplicates = true;
            }
            if (emails.has(member.email)) {
              hasDuplicates = true;
            }
            whatsappNumbers.add(member.whatsapp);
            emails.add(member.email);
          });

          if (hasDuplicates) {
            errors.teamMembers = "Duplicate email or WhatsApp numbers found";
          } else if (hasMissingFields) {
            errors.teamMembers =
              "All team members must have name, email, and WhatsApp";
          } else {
            delete errors.teamMembers;
          }
        }

        set({ errors });
        return !errors.teamMembers;
      },

      // Validate all competitions
      validateAllCompetitions: () => {
        const state = get();
        let allValid = true;

        state.competitions.forEach((_, index) => {
          if (!get().validateCompetition(index)) {
            allValid = false;
          }
        });

        return allValid;
      },

      // Get gender ratio for a specific competition
      getCompetitionGenderRatio: (compIndex) => {
        const state = get();
        const competition = state.competitions[compIndex];
        const counts = { male: 0, female: 0, other: 0 };

        if (!competition) return counts;

        competition.teamMembers.forEach((member) => {
          const gender = member.gender?.toLowerCase();
          if (gender === "male") counts.male++;
          else if (gender === "female") counts.female++;
          else counts.other++;
        });

        return counts;
      },

      // Legacy: Get gender ratio (uses top-level teamMembers)
      getGenderRatio: () => {
        const state = get();
        const counts = { male: 0, female: 0, other: 0 };

        state.teamMembers.forEach((member) => {
          const gender = member.gender?.toLowerCase();
          if (gender === "male") counts.male++;
          else if (gender === "female") counts.female++;
          else counts.other++;
        });

        return counts;
      },

      // Get total entry fee for all competitions
      getTotalEntryFee: (categoryFees = {}) => {
        const state = get();
        return state.competitions.reduce((total, comp) => {
          return total + (categoryFees[comp.competitionCategory] || 0);
        }, 0);
      },

      // Get competition summary for review
      getCompetitionsSummary: () => {
        const state = get();
        return state.competitions.map((comp, index) => ({
          index,
          teamName: comp.teamName,
          category: comp.competitionCategory,
          memberCount: comp.teamMembers.length,
          status: comp.status,
          paymentStatus: comp.paymentStatus,
          registrationCode: comp.registrationCode,
        }));
      },
    }),
    {
      name: "youthvibe-registration-v2",
      partialize: (state) => ({
        currentStep: state.currentStep,
        leaderData: state.leaderData,
        leaderId: state.leaderId,
        leaderDocumentPreviews: state.leaderDocumentPreviews,
        // Legacy fields
        documentPreviews: state.documentPreviews,
        teamMembers: state.teamMembers,
        registrationId: state.registrationId,
        registrationCode: state.registrationCode,
        status: state.status,
        // Multi-competition fields
        competitions: state.competitions.map((comp) => ({
          ...comp,
          documents: {}, // Don't persist file objects
        })),
        activeCompetitionIndex: state.activeCompetitionIndex,
        createdAt: state.createdAt,
        lastEditTimestamp: state.lastEditTimestamp,
      }),
    },
  ),
);

export default useRegistrationStore;
