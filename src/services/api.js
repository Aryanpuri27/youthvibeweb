// API Service for YouthVibe Registration System
// Handles all backend communication
import { competitionsData } from "../../shared/eventsData.js";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const USE_STATIC_EVENTS = true; // serve events/sub-events from seed data instead of backend

const normalizeEvent = (event) => ({
  coordinatorName: "Prasoon Sharma",
  coordinatorPhone: "+91 72520 19809",
  ...event,
});

const buildStaticEvents = () =>
  competitionsData.flatMap((competition) =>
    (competition.subEvents || []).map((sub) =>
      normalizeEvent({
        ...sub,
        competition: {
          name: competition.name,
          slug: competition.slug,
          icon: competition.icon,
          color: competition.color,
          totalPrize: competition.totalPrize,
          basePrice: competition.basePrice,
          posterUrl: competition.posterUrl,
        },
        subEvents: [],
      }),
    ),
  );

/**
 * Generic fetch wrapper with error handling
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const defaultHeaders = {
    "Content-Type": "application/json",
  };

  // Add auth token if available
  const token = localStorage.getItem("authToken");
  if (token) {
    defaultHeaders["Authorization"] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || "Request failed");
    }

    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

// ============================================
// REGISTRATION APIs
// ============================================

/**
 * Create a new registration (draft)
 */
export async function createRegistration(data) {
  return apiRequest("/registrations", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Update registration
 */
export async function updateRegistration(registrationId, data) {
  return apiRequest(`/registrations/${registrationId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/**
 * Get registration by ID
 */
export async function getRegistration(registrationId) {
  return apiRequest(`/registrations/${registrationId}`);
}

/**
 * Get registration by email and competition
 */
export async function getRegistrationByEmail(email, competition) {
  return apiRequest(
    `/registrations/lookup?email=${encodeURIComponent(
      email,
    )}&competition=${competition}`,
  );
}

/**
 * Submit registration for payment
 */
export async function submitRegistration(registrationId) {
  return apiRequest(`/registrations/${registrationId}/submit`, {
    method: "POST",
  });
}

/**
 * Add team members to registration
 */
export async function addTeamMembers(registrationId, members) {
  return apiRequest(`/registrations/${registrationId}/members`, {
    method: "POST",
    body: JSON.stringify({ members }),
  });
}

/**
 * Update team member
 */
export async function updateTeamMember(registrationId, memberId, data) {
  return apiRequest(`/registrations/${registrationId}/members/${memberId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/**
 * Delete team member
 */
export async function deleteTeamMember(registrationId, memberId) {
  return apiRequest(`/registrations/${registrationId}/members/${memberId}`, {
    method: "DELETE",
  });
}

// ============================================
// MANAGER AUTH APIs
// ============================================

/**
 * Register a new manager
 */
export async function managerRegister(data) {
  return apiRequest("/manager/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Manager login
 */
export async function managerLogin(email, password) {
  return apiRequest("/manager/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

/**
 * Get manager profile
 */
export async function getManagerProfile() {
  return apiRequest("/manager/profile");
}

/**
 * Update manager profile
 */
export async function updateManagerProfile(data) {
  return apiRequest("/manager/profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// ============================================
// MANAGER TEAM APIs
// ============================================

/**
 * Get all teams for manager
 */
export async function getManagerTeams() {
  return apiRequest("/manager/teams");
}

/**
 * Create a new team
 */
export async function createTeam(data) {
  return apiRequest("/manager/teams", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Get single team
 */
export async function getTeam(teamId) {
  return apiRequest(`/manager/teams/${teamId}`);
}

/**
 * Update team
 */
export async function updateTeam(teamId, data) {
  return apiRequest(`/manager/teams/${teamId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/**
 * Add competitions to team
 */
export async function addTeamCompetitions(teamId, competitions) {
  return apiRequest(`/manager/teams/${teamId}/competitions`, {
    method: "POST",
    body: JSON.stringify({ competitions }),
  });
}

/**
 * Remove competition from team
 */
export async function removeTeamCompetition(teamId, competitionId) {
  return apiRequest(`/manager/teams/${teamId}/competitions/${competitionId}`, {
    method: "DELETE",
  });
}

/**
 * Add team members (manager)
 */
export async function addTeamMembersManager(teamId, members) {
  return apiRequest(`/manager/teams/${teamId}/members`, {
    method: "POST",
    body: JSON.stringify({ members }),
  });
}

/**
 * Upload file directly to server (which uploads to S3)
 * This bypasses CORS issues with direct S3 uploads
 */
export async function uploadManagerFile(file, teamId, fileType) {
  const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("teamId", teamId);
    formData.append("fileType", fileType);

    const token = localStorage.getItem("authToken");

    const response = await fetch(`${API_BASE_URL}/manager/uploads/file`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Upload failed");
    }

    return { success: true, publicUrl: data.publicUrl };
  } catch (error) {
    console.error("Upload manager file error:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Submit team for payment
 */
export async function submitTeam(teamId) {
  return apiRequest(`/manager/teams/${teamId}/submit`, {
    method: "POST",
  });
}

/**
 * Get payment summary for manager
 */
export async function getPaymentSummary() {
  return apiRequest("/manager/payments/summary");
}

/**
 * Get payment URL for team
 */
export async function getTeamPaymentUrl(teamId) {
  return apiRequest(`/manager/teams/${teamId}/payment-url`, {
    method: "POST",
  });
}

// ============================================
// AUTH / OTP APIs
// ============================================

/**
 * Send OTP to email
 */
export async function sendOtp(email) {
  return apiRequest("/auth/send-otp", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

/**
 * Verify OTP
 */
export async function verifyOtp(email, otp) {
  return apiRequest("/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify({ email, otp }),
  });
}

/**
 * Resend OTP
 */
export async function resendOtp(email) {
  return apiRequest("/auth/resend-otp", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

// ============================================
// PAYMENT APIs (University Portal Redirect)
// ============================================

/**
 * Get university payment redirect URL
 * Registration will be saved with PENDING payment status
 */
export async function getPaymentRedirectUrl(registrationId) {
  return apiRequest(`/payments/get-redirect-url`, {
    method: "POST",
    body: JSON.stringify({ registrationId }),
  });
}

/**
 * Handle payment callback (called when returning from university portal)
 */
export async function handlePaymentCallback(callbackData) {
  return apiRequest("/payments/callback", {
    method: "POST",
    body: JSON.stringify(callbackData),
  });
}

/**
 * Get payment status
 */
export async function getPaymentStatus(registrationId) {
  return apiRequest(`/payments/status/${registrationId}`);
}

// ============================================
// FILE UPLOAD APIs
// ============================================

/**
 * Get pre-signed upload URL
 */
export async function getUploadUrl(registrationId, fileType, contentType) {
  return apiRequest("/uploads/presigned-url", {
    method: "POST",
    body: JSON.stringify({ registrationId, fileType, contentType }),
  });
}

/**
 * Confirm file upload (after successful S3 upload)
 */
export async function confirmUpload(registrationId, fileType, fileKey) {
  return apiRequest(`/registrations/${registrationId}/documents`, {
    method: "POST",
    body: JSON.stringify({ fileType, fileKey }),
  });
}

// ============================================
// RECEIPT APIs
// ============================================

/**
 * Generate receipt
 */
export async function generateReceipt(registrationId) {
  return apiRequest(`/receipts/generate/${registrationId}`, {
    method: "POST",
  });
}

/**
 * Resend receipt email
 */
export async function resendReceipt(registrationId) {
  return apiRequest(`/receipts/resend/${registrationId}`, {
    method: "POST",
  });
}

/**
 * Download receipt
 */
export async function downloadReceipt(registrationId) {
  const response = await fetch(
    `${API_BASE_URL}/receipts/download/${registrationId}`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to download receipt");
  }

  return response.blob();
}

// ============================================
// ADMIN APIs
// ============================================

/**
 * Admin login
 */
export async function adminLogin(email, password) {
  return apiRequest("/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

/**
 * Get all registrations (admin)
 */
export async function getAllRegistrations(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return apiRequest(`/admin/registrations?${queryString}`);
}

/**
 * Get single registration (admin)
 */
export async function getRegistrationAdmin(registrationId) {
  return apiRequest(`/admin/registrations/${registrationId}`);
}

/**
 * Update registration status (admin)
 */
export async function updateRegistrationStatus(registrationId, status) {
  return apiRequest(`/admin/registrations/${registrationId}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

/**
 * Get dashboard stats (admin)
 */
export async function getDashboardStats() {
  return apiRequest("/admin/stats");
}

/**
 * Get recent activity (admin)
 */
export async function getRecentActivity(limit = 10) {
  return apiRequest(`/admin/activity?limit=${limit}`);
}

/**
 * Export registrations to Excel (admin)
 */
export async function exportRegistrations(competition) {
  const response = await fetch(
    `${API_BASE_URL}/admin/export?competition=${competition}`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to export data");
  }

  return response.blob();
}

// ============================================
// ADMIN EVENTS APIs
// ============================================

/**
 * Get all events (public) - includes sub-events
 */
export async function getEvents() {
  if (USE_STATIC_EVENTS) {
    return { events: buildStaticEvents() };
  }
  return apiRequest("/events");
}

/**
 * Get single event with sub-events (public)
 */
export async function getEventBySlug(slug) {
  if (USE_STATIC_EVENTS) {
    const event = buildStaticEvents().find((c) => c.slug === slug);
    if (!event) {
      throw new Error("Event not found");
    }
    return { event };
  }
  return apiRequest(`/events/${slug}`);
}

/**
 * Get all events (admin - includes inactive)
 */
export async function getAdminEvents() {
  return apiRequest("/admin/events");
}

/**
 * Get single event with sub-events (admin)
 */
export async function getAdminEvent(eventId) {
  return apiRequest(`/admin/events/${eventId}`);
}

/**
 * Create event/competition (admin)
 */
export async function createEvent(eventData) {
  return apiRequest("/admin/events", {
    method: "POST",
    body: JSON.stringify(eventData),
  });
}

/**
 * Update event/competition (admin)
 */
export async function updateEvent(eventId, eventData) {
  return apiRequest(`/admin/events/${eventId}`, {
    method: "PUT",
    body: JSON.stringify(eventData),
  });
}

/**
 * Delete event/competition (admin)
 */
export async function deleteEvent(eventId) {
  return apiRequest(`/admin/events/${eventId}`, {
    method: "DELETE",
  });
}

// ============================================
// ADMIN SUB-EVENTS APIs
// ============================================

/**
 * Get all sub-events for an event (admin)
 */
export async function getAdminSubEvents(eventId) {
  return apiRequest(`/admin/events/${eventId}/subevents`);
}

/**
 * Get single sub-event (admin)
 */
export async function getAdminSubEvent(eventId, subEventId) {
  return apiRequest(`/admin/events/${eventId}/subevents/${subEventId}`);
}

/**
 * Create sub-event (admin)
 */
export async function createSubEvent(eventId, subEventData) {
  return apiRequest(`/admin/events/${eventId}/subevents`, {
    method: "POST",
    body: JSON.stringify(subEventData),
  });
}

/**
 * Update sub-event (admin)
 */
export async function updateSubEvent(eventId, subEventId, subEventData) {
  return apiRequest(`/admin/events/${eventId}/subevents/${subEventId}`, {
    method: "PUT",
    body: JSON.stringify(subEventData),
  });
}

/**
 * Delete sub-event (admin)
 */
export async function deleteSubEvent(eventId, subEventId) {
  return apiRequest(`/admin/events/${eventId}/subevents/${subEventId}`, {
    method: "DELETE",
  });
}

/**
 * Get S3 upload URL for event assets (posters, rulebooks)
 */
export async function getEventAssetUploadUrl(
  eventId,
  fileType,
  fileName,
  contentType,
) {
  return apiRequest(`/admin/events/${eventId}/upload-url`, {
    method: "POST",
    body: JSON.stringify({ fileType, fileName, contentType }),
  });
}

// ============================================
// ADMIN USERS APIs
// ============================================

/**
 * Get all admin users
 */
export async function getAdminUsers() {
  return apiRequest("/admin/users");
}

/**
 * Create admin user (super admin)
 */
export async function createAdminUser(userData) {
  return apiRequest("/admin/users", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

/**
 * Update admin user (super admin)
 */
export async function updateAdminUser(userId, userData) {
  return apiRequest(`/admin/users/${userId}`, {
    method: "PUT",
    body: JSON.stringify(userData),
  });
}

/**
 * Delete admin user (super admin)
 */
export async function deleteAdminUser(userId) {
  return apiRequest(`/admin/users/${userId}`, {
    method: "DELETE",
  });
}

/**
 * Reset admin password (super admin)
 */
export async function resetAdminPassword(userId, password) {
  return apiRequest(`/admin/users/${userId}/reset-password`, {
    method: "POST",
    body: JSON.stringify({ password }),
  });
}

// ============================================
// ADMIN PAYMENTS APIs
// ============================================

/**
 * Get all payments (admin)
 */
export async function getAdminPayments(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return apiRequest(`/admin/payments?${queryString}`);
}

/**
 * Verify payment manually (admin)
 */
export async function verifyPaymentManually(
  registrationId,
  transactionId,
  amount,
  notes,
) {
  return apiRequest("/admin/verify-payment", {
    method: "POST",
    body: JSON.stringify({ registrationId, transactionId, amount, notes }),
  });
}

// ============================================
// SCORING APIs (Event-wise)
// ============================================

/**
 * Get teams for scoring by event
 */
export async function getScoringTeams(eventSlug, round = 1) {
  return apiRequest(`/admin/scoring/${eventSlug}?round=${round}`);
}

/**
 * Submit score for a team
 */
export async function submitScore(scoreData) {
  return apiRequest("/admin/scores", {
    method: "POST",
    body: JSON.stringify(scoreData),
  });
}

/**
 * Get leaderboard for an event
 */
export async function getLeaderboard(eventSlug, round = 1) {
  return apiRequest(`/admin/leaderboard/${eventSlug}?round=${round}`);
}

/**
 * Get judge's own scores
 */
export async function getJudgeScores() {
  return apiRequest("/judge/my-scores");
}

/**
 * Get pending teams for judge
 */
export async function getJudgePendingTeams(eventSlug, round = 1) {
  return apiRequest(`/judge/pending/${eventSlug}?round=${round}`);
}

// ============================================
// REQUEST CORRECTION API
// ============================================

/**
 * Request correction for a registration
 */
export async function requestCorrection(registrationId, correctionData) {
  return apiRequest(`/registrations/${registrationId}/correction-request`, {
    method: "POST",
    body: JSON.stringify(correctionData),
  });
}

// =============================================
// ANNOUNCEMENTS
// =============================================

/**
 * Get all announcements (admin)
 */
export async function getAnnouncements() {
  return apiRequest("/admin/announcements");
}

/**
 * Get public announcements
 */
export async function getPublicAnnouncements(category, type) {
  const params = new URLSearchParams();
  if (category) params.append("category", category);
  if (type) params.append("type", type);
  const queryStr = params.toString() ? `?${params.toString()}` : "";
  return apiRequest(`/announcements${queryStr}`);
}

/**
 * Get manager announcements (authenticated)
 */
export async function getManagerAnnouncements(category, type) {
  const params = new URLSearchParams();
  if (category) params.append("category", category);
  if (type) params.append("type", type);
  const queryStr = params.toString() ? `?${params.toString()}` : "";
  return apiRequest(`/manager/announcements${queryStr}`);
}

/**
 * Create announcement
 */
export async function createAnnouncement(data) {
  return apiRequest("/admin/announcements", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Upload announcement attachment
 */
export async function uploadAnnouncementFile(file, onProgress) {
  const formData = new FormData();
  formData.append("file", file);

  const token = localStorage.getItem("authToken");

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE_URL}/admin/announcements/upload`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const progress = Math.round((event.loaded / event.total) * 100);
        onProgress(progress);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        const error = JSON.parse(xhr.responseText || "{}");
        reject(new Error(error.error || "Failed to upload file"));
      }
    };

    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(formData);
  });
}

/**
 * Get fresh presigned URL for announcement attachment
 */
export async function getAnnouncementAttachmentUrl(announcementId) {
  return apiRequest(`/announcements/attachment/${announcementId}`);
}

/**
 * Get presigned download URL for any S3 file
 */
export async function getPresignedDownloadUrl(key) {
  return apiRequest("/uploads/presigned-download", {
    method: "POST",
    body: JSON.stringify({ key }),
  });
}

/**
 * Update announcement
 */
export async function updateAnnouncement(id, data) {
  return apiRequest(`/admin/announcements/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/**
 * Delete announcement
 */
export async function deleteAnnouncement(id) {
  return apiRequest(`/admin/announcements/${id}`, {
    method: "DELETE",
  });
}

/**
 * Send announcement via email to participants
 */
export async function sendAnnouncementEmail(id, category) {
  return apiRequest(`/admin/announcements/${id}/send-email`, {
    method: "POST",
    body: JSON.stringify({ category }),
  });
}

// =============================================
// REPORTS & ANALYTICS
// =============================================

/**
 * Get report statistics
 */
export async function getReportStats(dateRange = "all") {
  return apiRequest(`/admin/reports?dateRange=${dateRange}`);
}

export default {
  // Registration
  createRegistration,
  updateRegistration,
  getRegistration,
  getRegistrationByEmail,
  submitRegistration,
  addTeamMembers,
  updateTeamMember,
  deleteTeamMember,

  // Auth
  sendOtp,
  verifyOtp,
  resendOtp,

  // Payment
  getPaymentRedirectUrl,
  handlePaymentCallback,
  getPaymentStatus,

  // Uploads
  getUploadUrl,
  confirmUpload,

  // Receipts
  generateReceipt,
  resendReceipt,
  downloadReceipt,

  // Admin
  adminLogin,
  getAllRegistrations,
  getRegistrationAdmin,
  updateRegistrationStatus,
  getDashboardStats,
  getRecentActivity,
  exportRegistrations,

  // Admin Events
  getEvents,
  getEventBySlug,
  getAdminEvents,
  getAdminEvent,
  createEvent,
  updateEvent,
  deleteEvent,

  // Admin Sub-Events
  getAdminSubEvents,
  getAdminSubEvent,
  createSubEvent,
  updateSubEvent,
  deleteSubEvent,
  getEventAssetUploadUrl,

  // Admin Users
  getAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  resetAdminPassword,

  // Admin Payments
  getAdminPayments,
  verifyPaymentManually,

  // Scoring
  getScoringTeams,
  submitScore,
  getLeaderboard,
  getJudgeScores,
  getJudgePendingTeams,

  // Announcements
  getAnnouncements,
  getPublicAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  sendAnnouncementEmail,
  getAnnouncementAttachmentUrl,
  getPresignedDownloadUrl,

  // Reports
  getReportStats,

  // Corrections
  requestCorrection,
};
