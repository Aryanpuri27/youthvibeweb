import React, { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-hot-toast";
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  sendAnnouncementEmail,
  uploadAnnouncementFile,
} from "../../services/api";

const PRIORITY_COLORS = {
  LOW: "bg-gray-100 text-gray-700",
  NORMAL: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

const PRIORITY_BORDER = {
  LOW: "border-gray-400",
  NORMAL: "border-blue-500",
  HIGH: "border-orange-500",
  URGENT: "border-red-500",
};

const TYPE_COLORS = {
  ANNOUNCEMENT: "bg-purple-100 text-purple-700",
  GUIDELINE: "bg-teal-100 text-teal-700",
};

const CATEGORY_OPTIONS = [
  "ALL",
  "MUSIC",
  "DANCE",
  "TECHNICAL",
  "ARTS",
  "FASHION",
  "GAMING",
  "DRAMA",
  "SPORTS",
];

const AnnouncementsManagement = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filterCategory, setFilterCategory] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [filterType, setFilterType] = useState("");
  const [sendingEmail, setSendingEmail] = useState(null);
  const [emailModalAnnouncement, setEmailModalAnnouncement] = useState(null);

  const fetchAnnouncements = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getAnnouncements();
      setAnnouncements(res.announcements || []);
    } catch (err) {
      console.error("Failed to fetch announcements:", err);
      toast.error("Failed to load announcements");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const handleAddAnnouncement = () => {
    setEditingAnnouncement(null);
    setIsModalOpen(true);
  };

  const handleEditAnnouncement = (announcement) => {
    setEditingAnnouncement(announcement);
    setIsModalOpen(true);
  };

  const handleSaveAnnouncement = async (data) => {
    setSaving(true);
    try {
      if (editingAnnouncement) {
        await updateAnnouncement(editingAnnouncement.id, data);
        toast.success("Announcement updated!");
      } else {
        await createAnnouncement(data);
        toast.success("Announcement created!");
      }
      setIsModalOpen(false);
      fetchAnnouncements();
    } catch (err) {
      toast.error(err.message || "Failed to save announcement");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (announcement) => {
    try {
      await updateAnnouncement(announcement.id, {
        isActive: !announcement.isActive,
      });
      toast.success(
        `Announcement ${announcement.isActive ? "deactivated" : "activated"}!`,
      );
      fetchAnnouncements();
    } catch (err) {
      toast.error("Failed to update announcement");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?"))
      return;
    try {
      await deleteAnnouncement(id);
      toast.success("Announcement deleted!");
      fetchAnnouncements();
    } catch (err) {
      toast.error("Failed to delete announcement");
    }
  };

  const handleSendEmail = async (announcement, targetCategory) => {
    setSendingEmail(announcement.id);
    try {
      const res = await sendAnnouncementEmail(announcement.id, targetCategory);
      toast.success(
        res.message || `Email sent to ${res.sentCount} participants!`,
      );
      if (res.failedCount > 0) {
        toast.error(`${res.failedCount} emails failed to send`);
      }
      setEmailModalAnnouncement(null);
    } catch (err) {
      toast.error(err.message || "Failed to send email");
    } finally {
      setSendingEmail(null);
    }
  };

  // Filter announcements
  const filteredAnnouncements = announcements.filter((a) => {
    const matchesCategory = !filterCategory || a.category === filterCategory;
    const matchesPriority = !filterPriority || a.priority === filterPriority;
    const matchesType = !filterType || a.type === filterType;
    return matchesCategory && matchesPriority && matchesType;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-16 h-16 border-4 border-light-brown border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-milk rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h3 className="font-bold text-dark-brown text-lg">
              Manage Announcements
            </h3>
            <p className="text-sm text-dark-brown/60">
              {announcements.length} total,{" "}
              {announcements.filter((a) => a.isActive).length} active
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 rounded-xl border-2 border-dark-brown/10 font-bold text-sm"
            >
              <option value="">All Types</option>
              <option value="ANNOUNCEMENT">Announcements</option>
              <option value="GUIDELINE">Guidelines</option>
            </select>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2 rounded-xl border-2 border-dark-brown/10 font-bold text-sm"
            >
              <option value="">All Categories</option>
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-4 py-2 rounded-xl border-2 border-dark-brown/10 font-bold text-sm"
            >
              <option value="">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="NORMAL">Normal</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
            <button
              onClick={handleAddAnnouncement}
              className="px-6 py-2 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
            >
              📢 New Announcement
            </button>
          </div>
        </div>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {filteredAnnouncements.map((announcement) => (
          <div
            key={announcement.id}
            className={`bg-milk rounded-2xl p-6 border-l-4 transition-all ${
              announcement.isActive ? "" : "opacity-50"
            } ${PRIORITY_BORDER[announcement.priority] || "border-light-brown"}`}
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <h4 className="font-bold text-dark-brown text-lg">
                    {announcement.title}
                  </h4>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase ${TYPE_COLORS[announcement.type] || TYPE_COLORS.ANNOUNCEMENT}`}
                  >
                    {announcement.type || "ANNOUNCEMENT"}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase ${PRIORITY_COLORS[announcement.priority]}`}
                  >
                    {announcement.priority}
                  </span>
                  <span className="px-2 py-0.5 bg-dark-brown/10 text-dark-brown rounded-full text-xs font-bold">
                    {announcement.category || "ALL"}
                  </span>
                  {!announcement.isActive && (
                    <span className="px-2 py-0.5 bg-gray-200 text-gray-600 rounded-full text-xs font-bold">
                      INACTIVE
                    </span>
                  )}
                </div>
                <p className="text-dark-brown/70 text-sm mb-3">
                  {announcement.content}
                </p>
                {/* Show attachment if exists */}
                {announcement.attachmentUrl && (
                  <div className="flex items-center gap-2 mb-3 p-2 bg-white rounded-lg border border-dark-brown/10 w-fit">
                    <span className="text-lg">
                      {announcement.attachmentType === 'pdf' ? '📄' : 
                       announcement.attachmentType?.match(/^(jpg|jpeg|png|webp|gif)$/) ? '🖼️' : '📎'}
                    </span>
                    <a
                      href={announcement.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline font-medium"
                    >
                      {announcement.attachmentName || 'Download Attachment'}
                    </a>
                  </div>
                )}
                <p className="text-xs text-dark-brown/40">
                  Created: {new Date(announcement.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {announcement.isActive && announcement.type !== 'GUIDELINE' && (
                  <button
                    onClick={() => setEmailModalAnnouncement(announcement)}
                    disabled={sendingEmail === announcement.id}
                    className="p-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors disabled:opacity-50"
                    title="Send via Email"
                  >
                    {sendingEmail === announcement.id ? "⏳" : "📧"}
                  </button>
                )}
                <button
                  onClick={() => handleToggleActive(announcement)}
                  className={`p-2 rounded-lg transition-colors ${
                    announcement.isActive
                      ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                      : "bg-green-100 text-green-700 hover:bg-green-200"
                  }`}
                  title={announcement.isActive ? "Deactivate" : "Activate"}
                >
                  {announcement.isActive ? "🔒" : "✅"}
                </button>
                <button
                  onClick={() => handleEditAnnouncement(announcement)}
                  className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                  title="Edit"
                >
                  ✏️
                </button>
                <button
                  onClick={() => handleDelete(announcement.id)}
                  className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredAnnouncements.length === 0 && (
        <div className="bg-milk rounded-2xl p-12 text-center">
          <span className="text-5xl mb-4 block">📢</span>
          <h3 className="text-xl font-bold text-dark-brown mb-2">
            No Announcements
          </h3>
          <p className="text-dark-brown/50 mb-4">
            {announcements.length === 0
              ? "Create your first announcement to keep participants informed"
              : "No announcements match your filters"}
          </p>
          {announcements.length === 0 && (
            <button
              onClick={handleAddAnnouncement}
              className="px-6 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all"
            >
              Create First Announcement
            </button>
          )}
        </div>
      )}

      {/* Announcement Modal */}
      {isModalOpen && (
        <AnnouncementModal
          announcement={editingAnnouncement}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveAnnouncement}
          saving={saving}
        />
      )}

      {/* Send Email Modal */}
      {emailModalAnnouncement && (
        <SendEmailModal
          announcement={emailModalAnnouncement}
          onClose={() => setEmailModalAnnouncement(null)}
          onSend={handleSendEmail}
          sending={sendingEmail === emailModalAnnouncement.id}
        />
      )}
    </div>
  );
};

// Announcement Modal Component
const AnnouncementModal = ({ announcement, onClose, onSave, saving }) => {
  const [formData, setFormData] = useState({
    title: announcement?.title || "",
    content: announcement?.content || "",
    category: announcement?.category || "ALL",
    priority: announcement?.priority || "NORMAL",
    type: announcement?.type || "ANNOUNCEMENT",
    isActive: announcement?.isActive ?? true,
    attachmentUrl: announcement?.attachmentUrl || "",
    attachmentName: announcement?.attachmentName || "",
    attachmentType: announcement?.attachmentType || "",
  });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const getFileIcon = (type) => {
    if (!type) return "📎";
    const t = type.toLowerCase();
    if (t === "pdf") return "📕";
    if (["doc", "docx"].includes(t)) return "📘";
    if (["jpg", "jpeg", "png", "webp", "gif"].includes(t)) return "🖼️";
    if (["xls", "xlsx"].includes(t)) return "📗";
    return "📄";
  };

  const validateFile = (file) => {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (file.size > maxSize) {
      toast.error("File size must be less than 10MB");
      return false;
    }

    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid file type. Allowed: PDF, DOC, DOCX, JPG, PNG, WebP");
      return false;
    }

    return true;
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
    }
  };

  const handleUploadFile = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const result = await uploadAnnouncementFile(selectedFile, (progress) => {
        setUploadProgress(progress);
      });
      if (result.success) {
        setFormData(prev => ({
          ...prev,
          attachmentUrl: result.url,
          attachmentName: result.name,
          attachmentType: result.type,
        }));
        setSelectedFile(null);
        toast.success("File uploaded successfully!");
      }
    } catch (err) {
      toast.error(err.message || "Failed to upload file");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleRemoveAttachment = () => {
    setFormData(prev => ({
      ...prev,
      attachmentUrl: "",
      attachmentName: "",
      attachmentType: "",
    }));
    setSelectedFile(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error("Title and content are required");
      return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-milk rounded-3xl p-6 md:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-dark-brown uppercase tracking-tight">
            {announcement ? "Edit" : "New"} {formData.type === "GUIDELINE" ? "Guideline" : "Announcement"}
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-dark-brown/10 flex items-center justify-center hover:bg-dark-brown/20 transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Selection */}
          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-2">
              Type *
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: "ANNOUNCEMENT" }))}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all ${
                  formData.type === "ANNOUNCEMENT"
                    ? "bg-purple-600 text-white"
                    : "bg-dark-brown/10 text-dark-brown hover:bg-dark-brown/20"
                }`}
              >
                📢 Announcement
              </button>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: "GUIDELINE" }))}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all ${
                  formData.type === "GUIDELINE"
                    ? "bg-teal-600 text-white"
                    : "bg-dark-brown/10 text-dark-brown hover:bg-dark-brown/20"
                }`}
              >
                📋 Guideline
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
              placeholder={formData.type === "GUIDELINE" ? "Guideline title..." : "Announcement title..."}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              {formData.type === "GUIDELINE" ? "Description" : "Content"} *
            </label>
            <textarea
              value={formData.content}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, content: e.target.value }))
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown resize-none"
              placeholder={formData.type === "GUIDELINE" ? "Guideline description..." : "Announcement content..."}
              rows={4}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                {formData.type === "GUIDELINE" ? "Competition/Event" : "Category"}
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, category: e.target.value }))
                }
                className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, priority: e.target.value }))
                }
                className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
              >
                <option value="LOW">Low</option>
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          {/* File Attachment */}
          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-2">
              📎 Attachment {formData.type === "GUIDELINE" ? "(Recommended for guidelines)" : "(Optional)"}
            </label>
            {formData.attachmentUrl ? (
              <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border-2 border-green-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                      <span className="text-2xl">{getFileIcon(formData.attachmentType)}</span>
                    </div>
                    <div>
                      <p className="text-dark-brown font-bold text-sm">{formData.attachmentName}</p>
                      <a 
                        href={formData.attachmentUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-green-600 hover:text-green-700 font-medium"
                      >
                        <span>View file</span>
                        <span>↗</span>
                      </a>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-2 bg-white text-dark-brown text-xs font-bold rounded-lg hover:bg-dark-brown/5 transition-colors border border-dark-brown/10"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveAttachment}
                      className="px-3 py-2 bg-red/10 text-red text-xs font-bold rounded-lg hover:bg-red/20 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            ) : selectedFile ? (
              <div className="p-4 bg-white rounded-xl border-2 border-light-brown">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-light-brown/20 rounded-lg flex items-center justify-center">
                    <span className="text-xl">{getFileIcon(selectedFile.name.split(".").pop())}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-dark-brown font-bold text-sm truncate">{selectedFile.name}</p>
                    <p className="text-dark-brown/50 text-xs">{formatFileSize(selectedFile.size)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="p-1.5 text-dark-brown/40 hover:text-red hover:bg-red/10 rounded-lg transition-colors"
                  >
                    ✕
                  </button>
                </div>
                
                {uploading ? (
                  <div className="space-y-2">
                    <div className="w-full h-2 bg-dark-brown/10 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-light-brown to-mid-brown transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-xs text-dark-brown/60 text-center">Uploading... {uploadProgress}%</p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleUploadFile}
                    className="w-full py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-bold rounded-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <span>☁️</span>
                    <span>Upload to Cloud</span>
                  </button>
                )}
              </div>
            ) : (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative p-6 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                  isDragging 
                    ? "border-light-brown bg-light-brown/10" 
                    : "border-dark-brown/20 hover:border-dark-brown/40 bg-white hover:bg-dark-brown/5"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                  onChange={handleFileSelect}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="text-center">
                  <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-dark-brown/5 flex items-center justify-center">
                    <span className="text-2xl">{isDragging ? "📥" : "📤"}</span>
                  </div>
                  <p className="text-dark-brown font-bold text-sm mb-1">
                    {isDragging ? "Drop file here" : "Drag & drop or click to upload"}
                  </p>
                  <p className="text-dark-brown/50 text-xs">
                    PDF, DOC, DOCX, JPG, PNG, WebP (max 10MB)
                  </p>
                </div>
              </div>
            )}
          </div>

          {announcement && (
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    isActive: e.target.checked,
                  }))
                }
                className="w-5 h-5 accent-light-brown"
              />
              <label
                htmlFor="isActive"
                className="text-sm font-bold text-dark-brown/70"
              >
                Announcement is active
              </label>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
            >
              {saving ? "Saving..." : announcement ? "Update" : "Create"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-dark-brown/10 text-dark-brown font-bold uppercase rounded-xl hover:bg-dark-brown/20 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Send Email Modal Component
const SendEmailModal = ({ announcement, onClose, onSend, sending }) => {
  const [targetCategory, setTargetCategory] = useState(
    announcement.category || "ALL",
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onSend(announcement, targetCategory);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-milk rounded-3xl p-6 md:p-8 max-w-md w-full">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-dark-brown uppercase tracking-tight">
            Send via Email
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-dark-brown/10 flex items-center justify-center hover:bg-dark-brown/20 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="mb-6">
          <div className="p-4 bg-dark-brown/5 rounded-xl mb-4">
            <h4 className="font-bold text-dark-brown mb-1">
              {announcement.title}
            </h4>
            <p className="text-sm text-dark-brown/60 line-clamp-2">
              {announcement.content}
            </p>
          </div>

          <div className="p-4 bg-purple-50 rounded-xl">
            <p className="text-sm text-purple-700 flex items-center gap-2">
              <span>📧</span>
              This will send an email to all registered participants
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-2">
              Send to category:
            </label>
            <select
              value={targetCategory}
              onChange={(e) => setTargetCategory(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
            >
              <option value="ALL">All Participants</option>
              {CATEGORY_OPTIONS.filter((c) => c !== "ALL").map((cat) => (
                <option key={cat} value={cat}>
                  {cat} Participants Only
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={sending}
              className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-purple-700 text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {sending ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Sending...
                </>
              ) : (
                <>📧 Send Email</>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={sending}
              className="px-6 py-3 bg-dark-brown/10 text-dark-brown font-bold uppercase rounded-xl hover:bg-dark-brown/20 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AnnouncementsManagement;
