import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import {
  getAdminEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  createSubEvent,
  updateSubEvent,
  deleteSubEvent,
  getEventAssetUploadUrl,
} from "../../services/api";

// Simple Markdown Editor Component
const MarkdownEditor = ({ value, onChange, placeholder, rows = 6 }) => {
  const [preview, setPreview] = useState(false);

  const insertMarkdown = (prefix, suffix = "") => {
    const textarea = document.getElementById("md-editor");
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = value || "";
    const before = text.substring(0, start);
    const selected = text.substring(start, end);
    const after = text.substring(end);
    const newText = before + prefix + selected + suffix + after;
    onChange(newText);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 0);
  };

  const renderMarkdown = (text) => {
    if (!text) return "<p class='text-dark-brown/40'>Nothing to preview</p>";
    return text
      .replace(
        /^### (.*$)/gim,
        '<h3 class="text-lg font-bold mt-4 mb-2">$1</h3>',
      )
      .replace(
        /^## (.*$)/gim,
        '<h2 class="text-xl font-bold mt-4 mb-2">$1</h2>',
      )
      .replace(
        /^# (.*$)/gim,
        '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>',
      )
      .replace(/\*\*(.*)\*\*/gim, "<strong>$1</strong>")
      .replace(/\*(.*)\*/gim, "<em>$1</em>")
      .replace(/^- (.*$)/gim, '<li class="ml-4">• $1</li>')
      .replace(/^\d+\. (.*$)/gim, '<li class="ml-4 list-decimal">$1</li>')
      .replace(/\n/gim, "<br/>");
  };

  return (
    <div className="border-2 border-dark-brown/10 rounded-xl overflow-hidden">
      <div className="flex items-center gap-1 p-2 bg-dark-brown/5 border-b border-dark-brown/10">
        <button
          type="button"
          onClick={() => insertMarkdown("**", "**")}
          className="px-2 py-1 text-sm font-bold hover:bg-dark-brown/10 rounded"
          title="Bold"
        >
          B
        </button>
        <button
          type="button"
          onClick={() => insertMarkdown("*", "*")}
          className="px-2 py-1 text-sm italic hover:bg-dark-brown/10 rounded"
          title="Italic"
        >
          I
        </button>
        <button
          type="button"
          onClick={() => insertMarkdown("# ")}
          className="px-2 py-1 text-sm hover:bg-dark-brown/10 rounded"
          title="Heading"
        >
          H1
        </button>
        <button
          type="button"
          onClick={() => insertMarkdown("## ")}
          className="px-2 py-1 text-sm hover:bg-dark-brown/10 rounded"
          title="Heading 2"
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => insertMarkdown("- ")}
          className="px-2 py-1 text-sm hover:bg-dark-brown/10 rounded"
          title="Bullet List"
        >
          • List
        </button>
        <button
          type="button"
          onClick={() => insertMarkdown("1. ")}
          className="px-2 py-1 text-sm hover:bg-dark-brown/10 rounded"
          title="Numbered List"
        >
          1. List
        </button>
        <div className="flex-1" />
        <button
          type="button"
          onClick={() => setPreview(!preview)}
          className={`px-3 py-1 text-sm rounded ${preview ? "bg-dark-brown text-white" : "hover:bg-dark-brown/10"}`}
        >
          {preview ? "Edit" : "Preview"}
        </button>
      </div>
      {preview ? (
        <div
          className="p-4 min-h-[150px] prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(value) }}
        />
      ) : (
        <textarea
          id="md-editor"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className="w-full px-4 py-3 focus:outline-none resize-none font-mono text-sm"
        />
      )}
    </div>
  );
};

// File Upload Component for S3
const FileUpload = ({ label, accept, value, onChange, eventId, fileType }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setProgress(10);
    try {
      const { uploadUrl, publicUrl } = await getEventAssetUploadUrl(
        eventId,
        fileType,
        file.name,
        file.type,
      );
      setProgress(30);
      const uploadResponse = await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      setProgress(90);
      if (!uploadResponse.ok) throw new Error("Upload failed");
      setProgress(100);
      onChange(publicUrl);
      toast.success(`${label} uploaded successfully!`);
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(`Failed to upload ${label}`);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div>
      <label className="block text-sm font-bold text-dark-brown/70 mb-1">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="URL or upload a file"
          className="flex-1 px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown text-sm"
        />
        <label className="px-4 py-3 bg-dark-brown/10 text-dark-brown font-bold text-sm rounded-xl hover:bg-dark-brown/20 transition-colors cursor-pointer">
          {uploading ? `${progress}%` : "📤 Upload"}
          <input
            type="file"
            accept={accept}
            onChange={handleFileSelect}
            className="hidden"
            disabled={uploading || !eventId}
          />
        </label>
      </div>
      {value && (
        <div className="mt-2 flex items-center gap-2">
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-light-brown hover:underline truncate max-w-xs"
          >
            {value}
          </a>
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-red-500 text-xs hover:underline"
          >
            Remove
          </button>
        </div>
      )}
      {!eventId && (
        <p className="text-xs text-yellow-600 mt-1">
          💡 Save the competition first to enable file uploads
        </p>
      )}
    </div>
  );
};

// Judging Criteria Editor
const JudgingCriteriaEditor = ({ value = [], onChange }) => {
  const addCriteria = () => onChange([...value, { name: "", weight: 0 }]);
  const updateCriteria = (index, field, val) => {
    const updated = [...value];
    updated[index] = {
      ...updated[index],
      [field]: field === "weight" ? Number(val) : val,
    };
    onChange(updated);
  };
  const removeCriteria = (index) =>
    onChange(value.filter((_, i) => i !== index));
  const totalWeight = value.reduce((sum, c) => sum + (c.weight || 0), 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-bold text-dark-brown/70">
          Judging Criteria
        </label>
        <span
          className={`text-xs ${totalWeight === 100 ? "text-green-600" : "text-yellow-600"}`}
        >
          Total: {totalWeight}% {totalWeight !== 100 && "(should be 100%)"}
        </span>
      </div>
      {value.map((criteria, index) => (
        <div key={index} className="flex items-center gap-2">
          <input
            type="text"
            value={criteria.name}
            onChange={(e) => updateCriteria(index, "name", e.target.value)}
            placeholder="Criteria name"
            className="flex-1 px-3 py-2 rounded-lg border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown text-sm"
          />
          <input
            type="number"
            value={criteria.weight}
            onChange={(e) => updateCriteria(index, "weight", e.target.value)}
            min="0"
            max="100"
            className="w-20 px-3 py-2 rounded-lg border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown text-sm text-center"
          />
          <span className="text-sm text-dark-brown/50">%</span>
          <button
            type="button"
            onClick={() => removeCriteria(index)}
            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={addCriteria}
        className="w-full py-2 border-2 border-dashed border-dark-brown/20 text-dark-brown/60 rounded-xl hover:border-dark-brown/40 hover:text-dark-brown transition-colors text-sm"
      >
        + Add Criteria
      </button>
    </div>
  );
};

// Main Component
const EventsManagement = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isSubEventModalOpen, setIsSubEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [editingSubEvent, setEditingSubEvent] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [view, setView] = useState("grid");

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getAdminEvents();
      setEvents(res.events || []);
    } catch (err) {
      console.error("Failed to fetch events:", err);
      toast.error("Failed to load competitions");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filteredEvents = events.filter(
    (event) =>
      event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.slug.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleAddEvent = () => {
    setEditingEvent(null);
    setIsEventModalOpen(true);
  };
  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setIsEventModalOpen(true);
  };

  const handleSaveEvent = async (eventData) => {
    try {
      if (editingEvent) {
        await updateEvent(editingEvent.id, eventData);
        toast.success("Competition updated!");
      } else {
        await createEvent(eventData);
        toast.success("Competition created!");
      }
      setIsEventModalOpen(false);
      fetchEvents();
    } catch (error) {
      toast.error(error.message || "Failed to save");
    }
  };

  const handleToggleActive = async (event) => {
    try {
      await updateEvent(event.id, { isActive: !event.isActive });
      toast.success(
        `Competition ${event.isActive ? "deactivated" : "activated"}`,
      );
      fetchEvents();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm("Delete this competition and ALL its events?")) return;
    try {
      await deleteEvent(eventId);
      toast.success("Competition deleted!");
      setSelectedEvent(null);
      fetchEvents();
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleAddSubEvent = (event) => {
    setSelectedEvent(event);
    setEditingSubEvent(null);
    setIsSubEventModalOpen(true);
  };
  const handleEditSubEvent = (event, subEvent) => {
    setSelectedEvent(event);
    setEditingSubEvent(subEvent);
    setIsSubEventModalOpen(true);
  };

  const handleSaveSubEvent = async (subEventData) => {
    try {
      if (editingSubEvent) {
        await updateSubEvent(
          selectedEvent.id,
          editingSubEvent.id,
          subEventData,
        );
        toast.success("Event updated!");
      } else {
        await createSubEvent(selectedEvent.id, subEventData);
        toast.success("Event created!");
      }
      setIsSubEventModalOpen(false);
      fetchEvents();
    } catch (err) {
      toast.error(err.message || "Failed to save");
    }
  };

  const handleDeleteSubEvent = async (eventId, subEventId) => {
    if (!window.confirm("Delete this event?")) return;
    try {
      await deleteSubEvent(eventId, subEventId);
      toast.success("Event deleted!");
      fetchEvents();
    } catch {
      toast.error("Failed to delete");
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-16 h-16 border-4 border-light-brown border-t-transparent rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-milk rounded-2xl p-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-dark-brown">
              Competitions & Events
            </h1>
            <p className="text-dark-brown/60 text-sm">
              Manage competitions, events, posters, and rulebooks
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-dark-brown/5 rounded-lg p-1">
              <button
                onClick={() => setView("grid")}
                className={`px-3 py-1.5 rounded text-sm ${view === "grid" ? "bg-white shadow text-dark-brown" : "text-dark-brown/60"}`}
              >
                Grid
              </button>
              <button
                onClick={() => setView("list")}
                className={`px-3 py-1.5 rounded text-sm ${view === "list" ? "bg-white shadow text-dark-brown" : "text-dark-brown/60"}`}
              >
                List
              </button>
            </div>
            <button
              onClick={handleAddEvent}
              className="px-6 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
            >
              <span>➕</span> Add Competition
            </button>
          </div>
        </div>
        <div className="mt-4 relative max-w-md">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-brown/40">
            🔍
          </span>
          <input
            type="text"
            placeholder="Search competitions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-dark-brown/10 bg-white font-paragraph focus:outline-none focus:border-light-brown transition-colors"
          />
        </div>
      </div>

      {/* Grid View */}
      {view === "grid" ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <div
              key={event.id}
              className={`bg-milk rounded-2xl overflow-hidden hover:shadow-xl transition-all ${!event.isActive ? "opacity-60" : ""}`}
            >
              <div
                className="h-40 relative flex items-end p-4 bg-cover bg-center"
                style={{
                  backgroundImage: event.posterUrl
                    ? `linear-gradient(to top, rgba(0,0,0,0.8), transparent), url(${event.posterUrl})`
                    : `linear-gradient(135deg, ${event.color || "#e3a458"}40, ${event.color || "#e3a458"}20)`,
                }}
              >
                <div className="absolute top-4 right-4 flex gap-2">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-bold ${event.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}
                  >
                    {event.isActive ? "Active" : "Inactive"}
                  </span>
                  <span className="px-2 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                    {event.subEvents?.length || 0} events
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{event.icon || "🎭"}</span>
                  <div>
                    <h3 className="font-bold text-white text-lg leading-tight drop-shadow">
                      {event.name}
                    </h3>
                    <p className="text-sm text-white/70">
                      {event.tagline || event.slug}
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-4 space-y-3">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-dark-brown/5 rounded-lg">
                    <p className="text-lg font-bold text-dark-brown">
                      {event.registeredTeams || 0}
                    </p>
                    <p className="text-xs text-dark-brown/50">Teams</p>
                  </div>
                  <div className="p-2 bg-dark-brown/5 rounded-lg">
                    <p className="text-lg font-bold text-dark-brown">
                      {event.subEvents?.length || 0}
                    </p>
                    <p className="text-xs text-dark-brown/50">Events</p>
                  </div>
                  <div className="p-2 bg-dark-brown/5 rounded-lg">
                    <p className="text-lg font-bold text-mid-brown">
                      {event.totalPrize || "TBD"}
                    </p>
                    <p className="text-xs text-dark-brown/50">Prize</p>
                  </div>
                </div>
                <div className="flex gap-2 pt-3 border-t border-dark-brown/10">
                  <button
                    onClick={() => handleEditEvent(event)}
                    className="flex-1 py-2 bg-dark-brown/10 text-dark-brown font-bold text-sm rounded-xl hover:bg-dark-brown/20"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleAddSubEvent(event)}
                    className="flex-1 py-2 bg-blue-100 text-blue-700 font-bold text-sm rounded-xl hover:bg-blue-200"
                  >
                    ➕ Event
                  </button>
                  <button
                    onClick={() =>
                      setSelectedEvent(
                        selectedEvent?.id === event.id ? null : event,
                      )
                    }
                    className="px-3 py-2 bg-dark-brown/10 text-dark-brown font-bold text-sm rounded-xl hover:bg-dark-brown/20"
                  >
                    👁️
                  </button>
                </div>
              </div>
              {selectedEvent?.id === event.id &&
                event.subEvents?.length > 0 && (
                  <div className="border-t border-dark-brown/10 p-4 bg-dark-brown/5 space-y-2">
                    <p className="text-xs font-bold text-dark-brown/60 uppercase mb-3">
                      Sub-Events
                    </p>
                    {event.subEvents.map((subEvent) => (
                      <div
                        key={subEvent.id}
                        className="flex items-center justify-between p-3 bg-white rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          {subEvent.posterUrl ? (
                            <img
                              src={subEvent.posterUrl}
                              alt=""
                              className="w-10 h-10 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-dark-brown/10 flex items-center justify-center">
                              🎯
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-dark-brown text-sm">
                              {subEvent.name}
                            </p>
                            <p className="text-xs text-dark-brown/50">
                              {subEvent.minMembers}-{subEvent.maxMembers}{" "}
                              members • ₹{subEvent.registrationFee}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {subEvent.rulebookUrl && (
                            <a
                              href={subEvent.rulebookUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg text-sm"
                              title="Download Rulebook"
                            >
                              📄
                            </a>
                          )}
                          <button
                            onClick={() => handleEditSubEvent(event, subEvent)}
                            className="p-2 text-dark-brown hover:bg-dark-brown/10 rounded-lg"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() =>
                              handleDeleteSubEvent(event.id, subEvent.id)
                            }
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-milk rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-dark-brown/5">
              <tr>
                <th className="text-left p-4 font-bold text-dark-brown">
                  Competition
                </th>
                <th className="text-center p-4 font-bold text-dark-brown">
                  Events
                </th>
                <th className="text-center p-4 font-bold text-dark-brown">
                  Teams
                </th>
                <th className="text-center p-4 font-bold text-dark-brown">
                  Prize
                </th>
                <th className="text-center p-4 font-bold text-dark-brown">
                  Status
                </th>
                <th className="text-right p-4 font-bold text-dark-brown">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.map((event) => (
                <tr
                  key={event.id}
                  className="border-t border-dark-brown/10 hover:bg-dark-brown/5"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{event.icon || "🎭"}</span>
                      <div>
                        <p className="font-bold text-dark-brown">
                          {event.name}
                        </p>
                        <p className="text-xs text-dark-brown/50">
                          {event.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-center font-bold">
                    {event.subEvents?.length || 0}
                  </td>
                  <td className="p-4 text-center font-bold">
                    {event.registeredTeams || 0}
                  </td>
                  <td className="p-4 text-center font-bold text-mid-brown">
                    {event.totalPrize || "TBD"}
                  </td>
                  <td className="p-4 text-center">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-bold ${event.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}
                    >
                      {event.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEditEvent(event)}
                        className="p-2 hover:bg-dark-brown/10 rounded-lg"
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleAddSubEvent(event)}
                        className="p-2 hover:bg-blue-100 rounded-lg text-blue-600"
                        title="Add Event"
                      >
                        ➕
                      </button>
                      <button
                        onClick={() => handleToggleActive(event)}
                        className="p-2 hover:bg-yellow-100 rounded-lg"
                        title={event.isActive ? "Deactivate" : "Activate"}
                      >
                        {event.isActive ? "⏸️" : "▶️"}
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(event.id)}
                        className="p-2 hover:bg-red-100 rounded-lg text-red-500"
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredEvents.length === 0 && (
        <div className="bg-milk rounded-2xl p-12 text-center">
          <span className="text-5xl mb-4 block">🎭</span>
          <h3 className="text-xl font-bold text-dark-brown mb-2">
            No Competitions Found
          </h3>
          <p className="text-dark-brown/50 mb-6">
            {searchQuery
              ? "No competitions match your search"
              : "Get started by adding your first competition"}
          </p>
          {!searchQuery && (
            <button
              onClick={handleAddEvent}
              className="px-6 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg"
            >
              Add First Competition
            </button>
          )}
        </div>
      )}

      {isEventModalOpen && (
        <EventModal
          event={editingEvent}
          onClose={() => setIsEventModalOpen(false)}
          onSave={handleSaveEvent}
        />
      )}
      {isSubEventModalOpen && selectedEvent && (
        <SubEventModal
          parentEvent={selectedEvent}
          subEvent={editingSubEvent}
          onClose={() => setIsSubEventModalOpen(false)}
          onSave={handleSaveSubEvent}
        />
      )}
    </div>
  );
};

// Event Modal
const EventModal = ({ event, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: event?.name || "",
    slug: event?.slug || "",
    tagline: event?.tagline || "",
    description: event?.description || "",
    icon: event?.icon || "🎭",
    color: event?.color || "#e3a458",
    posterUrl: event?.posterUrl || "",
    totalPrize: event?.totalPrize || "",
    basePrice: event?.basePrice || 500,
    pricePerMember: event?.pricePerMember || 50,
    minTeamSize: event?.minTeamSize || 2,
    maxTeamSize: event?.maxTeamSize || 20,
    isActive: event?.isActive ?? true,
    sortOrder: event?.sortOrder || 0,
  });
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : type === "number"
            ? parseFloat(value) || 0
            : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.slug.trim()) {
      toast.error("Name and slug are required");
      return;
    }
    if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      toast.error("Slug must be lowercase letters, numbers, hyphens only");
      return;
    }
    setSaving(true);
    try {
      await onSave(formData);
    } finally {
      setSaving(false);
    }
  };

  const emojiOptions = [
    "🎭",
    "🎵",
    "💃",
    "🎨",
    "💻",
    "🎮",
    "👗",
    "🏆",
    "📸",
    "🎤",
    "🎬",
    "⚽",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-milk rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-dark-brown/10">
          <h2 className="text-xl font-bold text-dark-brown uppercase">
            {event ? "Edit Competition" : "Add Competition"}
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-dark-brown/10 flex items-center justify-center hover:bg-dark-brown/20"
          >
            ✕
          </button>
        </div>
        <div className="flex border-b border-dark-brown/10">
          {["basic", "pricing", "media"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-bold uppercase ${activeTab === tab ? "text-dark-brown border-b-2 border-dark-brown" : "text-dark-brown/50"}`}
            >
              {tab}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          {activeTab === "basic" && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Dance"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Slug *
                  </label>
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    placeholder="e.g., dance"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                    required
                    disabled={!!event}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  name="tagline"
                  value={formData.tagline}
                  onChange={handleChange}
                  placeholder="e.g., Move. Express. Conquer."
                  className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown resize-none"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Icon
                  </label>
                  <div className="flex flex-wrap gap-2 p-3 border-2 border-dark-brown/10 rounded-xl">
                    {emojiOptions.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, icon: emoji }))
                        }
                        className={`text-2xl p-2 rounded-lg ${formData.icon === emoji ? "bg-light-brown/20" : "hover:bg-dark-brown/10"}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Theme Color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      name="color"
                      value={formData.color}
                      onChange={handleChange}
                      className="w-12 h-12 rounded-xl cursor-pointer"
                    />
                    <input
                      type="text"
                      name="color"
                      value={formData.color}
                      onChange={handleChange}
                      className="flex-1 px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-dark-brown/5 rounded-xl">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="w-5 h-5 rounded"
                />
                <label className="font-medium text-dark-brown">
                  Competition is active and visible
                </label>
              </div>
            </div>
          )}
          {activeTab === "pricing" && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Total Prize Pool
                  </label>
                  <input
                    type="text"
                    name="totalPrize"
                    value={formData.totalPrize}
                    onChange={handleChange}
                    placeholder="e.g., ₹85,000"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    name="sortOrder"
                    value={formData.sortOrder}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Base Price (₹)
                  </label>
                  <input
                    type="number"
                    name="basePrice"
                    value={formData.basePrice}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Price Per Member (₹)
                  </label>
                  <input
                    type="number"
                    name="pricePerMember"
                    value={formData.pricePerMember}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Min Team Size
                  </label>
                  <input
                    type="number"
                    name="minTeamSize"
                    value={formData.minTeamSize}
                    onChange={handleChange}
                    min="1"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Max Team Size
                  </label>
                  <input
                    type="number"
                    name="maxTeamSize"
                    value={formData.maxTeamSize}
                    onChange={handleChange}
                    min="1"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
              </div>
            </div>
          )}
          {activeTab === "media" && (
            <div className="space-y-4">
              <FileUpload
                label="Competition Poster"
                accept="image/*"
                value={formData.posterUrl}
                onChange={(url) =>
                  setFormData((prev) => ({ ...prev, posterUrl: url }))
                }
                eventId={event?.id}
                fileType="poster"
              />
              <div className="p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-700">
                  💡 <strong>Tip:</strong> Upload a high-quality poster
                  (recommended: 800x600px)
                </p>
              </div>
            </div>
          )}
        </form>
        <div className="flex gap-3 p-6 border-t border-dark-brown/10">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="flex-1 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg disabled:opacity-50"
          >
            {saving ? "Saving..." : event ? "Update" : "Create"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 bg-dark-brown/10 text-dark-brown font-bold uppercase rounded-xl hover:bg-dark-brown/20"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// Sub-Event Modal
const SubEventModal = ({ parentEvent, subEvent, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: subEvent?.name || "",
    slug: subEvent?.slug || "",
    tagline: subEvent?.tagline || "",
    description: subEvent?.description || "",
    posterUrl: subEvent?.posterUrl || "",
    rulebookUrl: subEvent?.rulebookUrl || "",
    minMembers: subEvent?.minMembers || 1,
    maxMembers: subEvent?.maxMembers || 10,
    registrationFee: subEvent?.registrationFee || 200,
    prizePool: subEvent?.prizePool || "",
    date: subEvent?.date
      ? new Date(subEvent.date).toISOString().split("T")[0]
      : "",
    time: subEvent?.time || "",
    venue: subEvent?.venue || "",
    coordinatorName: subEvent?.coordinatorName || "",
    coordinatorPhone: subEvent?.coordinatorPhone || "",
    guidelines: subEvent?.guidelines || "",
    judgingCriteria: subEvent?.judgingCriteria || [],
    isActive: subEvent?.isActive ?? true,
    sortOrder: subEvent?.sortOrder || 0,
  });
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : type === "number"
            ? parseFloat(value) || 0
            : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.slug.trim()) {
      toast.error("Name and slug are required");
      return;
    }
    if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      toast.error("Slug must be lowercase letters, numbers, hyphens only");
      return;
    }
    setSaving(true);
    try {
      await onSave(formData);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-milk rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-dark-brown/10">
          <div>
            <h2 className="text-xl font-bold text-dark-brown uppercase">
              {subEvent ? "Edit Event" : "Add Event"}
            </h2>
            <p className="text-sm text-dark-brown/60">
              {parentEvent.icon} {parentEvent.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-dark-brown/10 flex items-center justify-center hover:bg-dark-brown/20"
          >
            ✕
          </button>
        </div>
        <div className="flex border-b border-dark-brown/10">
          {["basic", "details", "guidelines", "media"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-bold uppercase ${activeTab === tab ? "text-dark-brown border-b-2 border-dark-brown" : "text-dark-brown/50"}`}
            >
              {tab}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          {activeTab === "basic" && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Event Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Solo Dance"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Slug *
                  </label>
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    placeholder="e.g., solo-dance"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  name="tagline"
                  value={formData.tagline}
                  onChange={handleChange}
                  placeholder="e.g., One Stage. Infinite Possibilities."
                  className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown resize-none"
                />
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Min Members
                  </label>
                  <input
                    type="number"
                    name="minMembers"
                    value={formData.minMembers}
                    onChange={handleChange}
                    min="1"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Max Members
                  </label>
                  <input
                    type="number"
                    name="maxMembers"
                    value={formData.maxMembers}
                    onChange={handleChange}
                    min="1"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Registration Fee (₹)
                  </label>
                  <input
                    type="number"
                    name="registrationFee"
                    value={formData.registrationFee}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-dark-brown/5 rounded-xl">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="w-5 h-5 rounded"
                />
                <label className="font-medium text-dark-brown">
                  Event is active
                </label>
              </div>
            </div>
          )}
          {activeTab === "details" && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Prize Pool
                  </label>
                  <input
                    type="text"
                    name="prizePool"
                    value={formData.prizePool}
                    onChange={handleChange}
                    placeholder="e.g., ₹15,000"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Venue
                  </label>
                  <input
                    type="text"
                    name="venue"
                    value={formData.venue}
                    onChange={handleChange}
                    placeholder="e.g., Main Auditorium"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Time
                  </label>
                  <input
                    type="text"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    placeholder="e.g., 10:00 AM"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Coordinator Name
                  </label>
                  <input
                    type="text"
                    name="coordinatorName"
                    value={formData.coordinatorName}
                    onChange={handleChange}
                    placeholder="e.g., Priya Sharma"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-dark-brown/70 mb-1">
                    Coordinator Phone
                  </label>
                  <input
                    type="text"
                    name="coordinatorPhone"
                    value={formData.coordinatorPhone}
                    onChange={handleChange}
                    placeholder="e.g., +91 98765 43210"
                    className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
                  />
                </div>
              </div>
              <JudgingCriteriaEditor
                value={formData.judgingCriteria}
                onChange={(criteria) =>
                  setFormData((prev) => ({
                    ...prev,
                    judgingCriteria: criteria,
                  }))
                }
              />
            </div>
          )}
          {activeTab === "guidelines" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-dark-brown/70 mb-2">
                  Event Guidelines (Markdown)
                </label>
                <MarkdownEditor
                  value={formData.guidelines}
                  onChange={(val) =>
                    setFormData((prev) => ({ ...prev, guidelines: val }))
                  }
                  placeholder="## Rules&#10;- Rule 1&#10;- Rule 2"
                  rows={12}
                />
              </div>
              <div className="p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-700">
                  💡 Use # for headings, **bold**, - for bullets
                </p>
              </div>
            </div>
          )}
          {activeTab === "media" && (
            <div className="space-y-4">
              <FileUpload
                label="Event Poster"
                accept="image/*"
                value={formData.posterUrl}
                onChange={(url) =>
                  setFormData((prev) => ({ ...prev, posterUrl: url }))
                }
                eventId={parentEvent?.id}
                fileType="subevent-poster"
              />
              <FileUpload
                label="Rulebook (PDF)"
                accept=".pdf,application/pdf"
                value={formData.rulebookUrl}
                onChange={(url) =>
                  setFormData((prev) => ({ ...prev, rulebookUrl: url }))
                }
                eventId={parentEvent?.id}
                fileType="subevent-rulebook"
              />
              <div className="p-4 bg-green-50 rounded-xl">
                <p className="text-sm text-green-700">
                  📄 Upload a PDF rulebook for participants to download
                </p>
              </div>
            </div>
          )}
        </form>
        <div className="flex gap-3 p-6 border-t border-dark-brown/10">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="flex-1 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg disabled:opacity-50"
          >
            {saving ? "Saving..." : subEvent ? "Update" : "Create"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 bg-dark-brown/10 text-dark-brown font-bold uppercase rounded-xl hover:bg-dark-brown/20"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventsManagement;
