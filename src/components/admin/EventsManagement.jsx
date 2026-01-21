import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import {
  getAdminEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../../services/api";
import { COMPETITION_CATEGORIES } from "../../constants";

const EventsManagement = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await getAdminEvents();
      setEvents(res.events || []);
    } catch (err) {
      console.error("Failed to fetch events:", err);
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = events.filter(
    (event) =>
      event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.slug.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleAddEvent = () => {
    setEditingEvent(null);
    setIsModalOpen(true);
  };

  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setIsModalOpen(true);
  };

  const handleSaveEvent = async (eventData) => {
    try {
      if (editingEvent) {
        await updateEvent(editingEvent.id, eventData);
        toast.success("Event updated successfully!");
      } else {
        await createEvent(eventData);
        toast.success("Event created successfully!");
      }
      setIsModalOpen(false);
      fetchEvents();
    } catch (err) {
      toast.error(err.message || "Failed to save event");
    }
  };

  const handleToggleActive = async (event) => {
    try {
      await updateEvent(event.id, { isActive: !event.isActive });
      toast.success(`Event ${event.isActive ? "deactivated" : "activated"}`);
      fetchEvents();
    } catch (err) {
      toast.error("Failed to update event status");
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await deleteEvent(eventId);
      toast.success("Event deleted successfully!");
      fetchEvents();
    } catch (err) {
      toast.error("Failed to delete event");
    }
  };

  const getCategoryInfo = (slug) => {
    return COMPETITION_CATEGORIES.find((c) => c.id === slug) || {};
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-16 h-16 border-4 border-light-brown border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="bg-milk rounded-2xl p-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-brown/40">
                🔍
              </span>
              <input
                type="text"
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-dark-brown/10 bg-white font-paragraph focus:outline-none focus:border-light-brown transition-colors"
              />
            </div>
          </div>
          <button
            onClick={handleAddEvent}
            className="px-6 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
          >
            <span>➕</span> Add Event
          </button>
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((event) => {
          const catInfo = getCategoryInfo(event.slug);
          return (
            <div
              key={event.id}
              className={`bg-milk rounded-2xl overflow-hidden hover:shadow-xl transition-all ${
                !event.isActive ? "opacity-60" : ""
              }`}
            >
              {/* Event Header */}
              <div
                className="h-32 relative flex items-end p-4"
                style={{
                  background: `linear-gradient(135deg, ${catInfo.color || "#e3a458"}40, ${catInfo.color || "#e3a458"}20)`,
                }}
              >
                <div className="absolute top-4 right-4 flex gap-2">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-bold ${
                      event.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {event.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{catInfo.icon || "🎭"}</span>
                  <div>
                    <h3 className="font-bold text-dark-brown text-lg leading-tight">
                      {event.name}
                    </h3>
                    <p className="text-sm text-dark-brown/60">{event.slug}</p>
                  </div>
                </div>
              </div>

              {/* Event Details */}
              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-2 bg-dark-brown/5 rounded-lg">
                    <p className="text-2xl font-bold text-dark-brown">
                      {event.registeredTeams || 0}
                    </p>
                    <p className="text-xs text-dark-brown/50">Teams</p>
                  </div>
                  <div className="text-center p-2 bg-dark-brown/5 rounded-lg">
                    <p className="text-2xl font-bold text-dark-brown">
                      {event.maxTeamSize}
                    </p>
                    <p className="text-xs text-dark-brown/50">Max Members</p>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span>💰</span>
                    <span className="text-dark-brown">
                      ₹{event.basePrice} base + ₹{event.pricePerMember}/member
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>👥</span>
                    <span className="text-dark-brown">
                      {event.minTeamSize} - {event.maxTeamSize} members
                    </span>
                  </div>
                  {event.description && (
                    <p className="text-dark-brown/60 text-xs line-clamp-2">
                      {event.description}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-3 border-t border-dark-brown/10">
                  <button
                    onClick={() => handleEditEvent(event)}
                    className="flex-1 py-2 bg-dark-brown/10 text-dark-brown font-bold text-sm rounded-xl hover:bg-dark-brown/20 transition-colors"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleToggleActive(event)}
                    className={`flex-1 py-2 font-bold text-sm rounded-xl transition-colors ${
                      event.isActive
                        ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                        : "bg-green-100 text-green-700 hover:bg-green-200"
                    }`}
                  >
                    {event.isActive ? "⏸️ Deactivate" : "▶️ Activate"}
                  </button>
                  <button
                    onClick={() => handleDeleteEvent(event.id)}
                    className="px-3 py-2 bg-red-100 text-red-700 font-bold text-sm rounded-xl hover:bg-red-200 transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredEvents.length === 0 && (
        <div className="bg-milk rounded-2xl p-12 text-center">
          <span className="text-5xl mb-4 block">🎭</span>
          <h3 className="text-xl font-bold text-dark-brown mb-2">
            No Events Found
          </h3>
          <p className="text-dark-brown/50 mb-6">
            {searchQuery
              ? "No events match your search"
              : "Get started by adding your first event"}
          </p>
          {!searchQuery && (
            <button
              onClick={handleAddEvent}
              className="px-6 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all"
            >
              Add First Event
            </button>
          )}
        </div>
      )}

      {/* Add/Edit Event Modal */}
      {isModalOpen && (
        <EventModal
          event={editingEvent}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveEvent}
        />
      )}
    </div>
  );
};

// Event Modal Component
const EventModal = ({ event, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: event?.name || "",
    slug: event?.slug || "",
    description: event?.description || "",
    basePrice: event?.basePrice || 500,
    pricePerMember: event?.pricePerMember || 50,
    minTeamSize: event?.minTeamSize || 2,
    maxTeamSize: event?.maxTeamSize || 20,
    isActive: event?.isActive ?? true,
  });
  const [saving, setSaving] = useState(false);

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

    // Validate slug format
    if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      toast.error(
        "Slug must contain only lowercase letters, numbers, and hyphens",
      );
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
      <div className="bg-milk rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-dark-brown uppercase tracking-tight">
            {event ? "Edit Event" : "Add Event"}
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-dark-brown/10 flex items-center justify-center hover:bg-dark-brown/20 transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="e.g., Dance Competition 2026"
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
              <p className="text-xs text-dark-brown/50 mt-1">
                Lowercase letters, numbers, and hyphens only
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the event..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown resize-none"
            />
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

          <div className="flex items-center gap-3 p-4 bg-dark-brown/5 rounded-xl">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="w-5 h-5 rounded"
            />
            <label className="font-medium text-dark-brown">
              Event is active and accepting registrations
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
            >
              {saving ? "Saving..." : event ? "Update Event" : "Create Event"}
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

export default EventsManagement;
