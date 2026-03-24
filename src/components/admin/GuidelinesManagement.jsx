import React, { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-hot-toast";
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  uploadAnnouncementFile,
} from "../../services/api";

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

const CATEGORY_ICONS = {
  ALL: "🌐",
  MUSIC: "🎵",
  DANCE: "💃",
  TECHNICAL: "💻",
  ARTS: "🎨",
  FASHION: "👗",
  GAMING: "🎮",
  DRAMA: "🎭",
  SPORTS: "🏆",
};

const GuidelinesManagement = () => {
  const [guidelines, setGuidelines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingGuideline, setEditingGuideline] = useState(null);
  const [filterCategory, setFilterCategory] = useState("ALL");

  const loadGuidelines = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAnnouncements();
      // Filter only guidelines
      const guidelinesOnly = (data.announcements || []).filter(
        (a) => a.type === "GUIDELINE"
      );
      setGuidelines(guidelinesOnly);
    } catch (error) {
      toast.error("Failed to load guidelines");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGuidelines();
  }, [loadGuidelines]);

  const handleSave = async (formData) => {
    setSaving(true);
    try {
      const dataWithType = { ...formData, type: "GUIDELINE" };
      if (editingGuideline) {
        await updateAnnouncement(editingGuideline.id, dataWithType);
        toast.success("Guideline updated!");
      } else {
        await createAnnouncement(dataWithType);
        toast.success("Guideline created!");
      }
      setShowModal(false);
      setEditingGuideline(null);
      loadGuidelines();
    } catch (error) {
      toast.error(error.message || "Failed to save guideline");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this guideline?")) return;
    try {
      await deleteAnnouncement(id);
      toast.success("Guideline deleted!");
      loadGuidelines();
    } catch (error) {
      toast.error("Failed to delete guideline");
    }
  };

  const filteredGuidelines =
    filterCategory === "ALL"
      ? guidelines
      : guidelines.filter((g) => g.category === filterCategory || g.category === "ALL");

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-light-brown border-t-dark-brown rounded-full animate-spin mx-auto mb-4" />
          <p className="text-dark-brown/60">Loading guidelines...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-brown">📋 Guidelines</h1>
          <p className="text-dark-brown/60 text-sm mt-1">
            Upload event-specific guidelines and rules for participants
          </p>
        </div>
        <button
          onClick={() => {
            setEditingGuideline(null);
            setShowModal(true);
          }}
          className="px-5 py-2.5 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
        >
          <span>+</span>
          <span>Add Guideline</span>
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORY_OPTIONS.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
              filterCategory === cat
                ? "bg-teal-600 text-white"
                : "bg-white text-dark-brown/60 hover:bg-dark-brown/5 border border-dark-brown/10"
            }`}
          >
            <span>{CATEGORY_ICONS[cat]}</span>
            <span>{cat === "ALL" ? "All Events" : cat}</span>
          </button>
        ))}
      </div>

      {/* Guidelines Grid */}
      {filteredGuidelines.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-dark-brown/10">
          <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">📋</span>
          </div>
          <h3 className="text-xl font-bold text-dark-brown mb-2">
            No Guidelines Yet
          </h3>
          <p className="text-dark-brown/60 mb-6">
            Create guidelines for each competition to help participants understand the rules.
          </p>
          <button
            onClick={() => {
              setEditingGuideline(null);
              setShowModal(true);
            }}
            className="px-6 py-3 bg-teal-600 text-white font-bold rounded-xl hover:bg-teal-700 transition-colors"
          >
            Create First Guideline
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredGuidelines.map((guideline) => (
            <div
              key={guideline.id}
              className="bg-white rounded-2xl p-6 border-2 border-teal-200 hover:shadow-md transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center">
                      <span className="text-2xl">{CATEGORY_ICONS[guideline.category] || "📋"}</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-dark-brown">
                        {guideline.title}
                      </h3>
                      <span className="text-sm text-dark-brown/50">
                        {guideline.category === "ALL" ? "All Events" : guideline.category}
                      </span>
                    </div>
                    {!guideline.isActive && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-full">
                        INACTIVE
                      </span>
                    )}
                  </div>
                  <p className="text-dark-brown/70 text-sm line-clamp-2 mb-3">
                    {guideline.content}
                  </p>
                  {guideline.attachmentUrl && (
                    <a
                      href={guideline.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-teal-50 text-teal-700 rounded-lg text-sm font-medium hover:bg-teal-100 transition-colors"
                    >
                      <span>📄</span>
                      <span>{guideline.attachmentName || "View Attachment"}</span>
                      <span>↗</span>
                    </a>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingGuideline(guideline);
                      setShowModal(true);
                    }}
                    className="px-4 py-2 bg-dark-brown/5 text-dark-brown rounded-lg text-sm font-medium hover:bg-dark-brown/10 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(guideline.id)}
                    className="px-4 py-2 bg-red/10 text-red rounded-lg text-sm font-medium hover:bg-red/20 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <GuidelineModal
          guideline={editingGuideline}
          onClose={() => {
            setShowModal(false);
            setEditingGuideline(null);
          }}
          onSave={handleSave}
          saving={saving}
        />
      )}
    </div>
  );
};

// Guideline Modal Component
const GuidelineModal = ({ guideline, onClose, onSave, saving }) => {
  const [formData, setFormData] = useState({
    title: guideline?.title || "",
    content: guideline?.content || "",
    category: guideline?.category || "ALL",
    priority: guideline?.priority || "NORMAL",
    isActive: guideline?.isActive ?? true,
    attachmentUrl: guideline?.attachmentUrl || "",
    attachmentName: guideline?.attachmentName || "",
    attachmentType: guideline?.attachmentType || "",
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
    return "📄";
  };

  const validateFile = (file) => {
    const maxSize = 10 * 1024 * 1024;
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
        setFormData((prev) => ({
          ...prev,
          attachmentUrl: result.url,
          attachmentName: result.name,
          attachmentType: result.type,
        }));
        setSelectedFile(null);
        toast.success("File uploaded!");
      }
    } catch (err) {
      toast.error(err.message || "Failed to upload file");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleRemoveAttachment = () => {
    setFormData((prev) => ({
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
      toast.error("Title and description are required");
      return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-milk rounded-3xl p-6 md:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
              <span className="text-xl">📋</span>
            </div>
            <h2 className="text-xl font-bold text-dark-brown">
              {guideline ? "Edit Guideline" : "New Guideline"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-dark-brown/10 flex items-center justify-center hover:bg-dark-brown/20 transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Competition/Event Selection */}
          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-2">
              Competition/Event *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORY_OPTIONS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, category: cat }))}
                  className={`py-2.5 px-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1 ${
                    formData.category === cat
                      ? "bg-teal-600 text-white"
                      : "bg-dark-brown/5 text-dark-brown/60 hover:bg-dark-brown/10"
                  }`}
                >
                  <span>{CATEGORY_ICONS[cat]}</span>
                  <span className="text-xs">{cat === "ALL" ? "All" : cat}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-teal-400"
              placeholder="e.g., Dance Competition Rules & Requirements"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Description *
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-teal-400 resize-none"
              placeholder="Describe the rules, requirements, and guidelines..."
              rows={4}
              required
            />
          </div>

          {/* File Attachment */}
          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-2">
              📎 Attachment (Recommended)
            </label>
            {formData.attachmentUrl ? (
              <div className="p-4 bg-gradient-to-r from-teal-50 to-emerald-50 rounded-xl border-2 border-teal-300">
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
                        className="inline-flex items-center gap-1 text-xs text-teal-600 hover:text-teal-700 font-medium"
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
              <div className="p-4 bg-white rounded-xl border-2 border-teal-400">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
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
                        className="h-full bg-gradient-to-r from-teal-500 to-teal-600 transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-xs text-dark-brown/60 text-center">Uploading... {uploadProgress}%</p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleUploadFile}
                    className="w-full py-2.5 bg-gradient-to-r from-teal-500 to-teal-600 text-white text-sm font-bold rounded-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <span>☁️</span>
                    <span>Upload File</span>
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
                    ? "border-teal-500 bg-teal-50"
                    : "border-dark-brown/20 hover:border-teal-400 bg-white hover:bg-teal-50/50"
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
                  <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-teal-100 flex items-center justify-center">
                    <span className="text-2xl">{isDragging ? "📥" : "📤"}</span>
                  </div>
                  <p className="text-dark-brown font-bold text-sm mb-1">
                    {isDragging ? "Drop file here" : "Drag & drop or click to upload"}
                  </p>
                  <p className="text-dark-brown/50 text-xs">PDF, DOC, DOCX, JPG, PNG (max 10MB)</p>
                </div>
              </div>
            )}
          </div>

          {guideline && (
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData((prev) => ({ ...prev, isActive: e.target.checked }))}
                className="w-5 h-5 accent-teal-600"
              />
              <label htmlFor="isActive" className="text-sm font-bold text-dark-brown/70">
                Guideline is active
              </label>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
            >
              {saving ? "Saving..." : guideline ? "Update Guideline" : "Create Guideline"}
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

export default GuidelinesManagement;
