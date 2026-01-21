import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  sendAnnouncementEmail,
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
    return matchesCategory && matchesPriority;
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
                <p className="text-xs text-dark-brown/40">
                  Created: {new Date(announcement.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {announcement.isActive && (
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
    isActive: announcement?.isActive ?? true,
  });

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
            {announcement ? "Edit Announcement" : "New Announcement"}
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-dark-brown/10 flex items-center justify-center hover:bg-dark-brown/20 transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
              placeholder="Announcement title..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Content *
            </label>
            <textarea
              value={formData.content}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, content: e.target.value }))
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown resize-none"
              placeholder="Announcement content..."
              rows={4}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                Category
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
