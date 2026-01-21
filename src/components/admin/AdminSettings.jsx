import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import {
  getAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  resetAdminPassword,
} from "../../services/api";
import useAuthStore from "../../store/authStore";

const ROLES = [
  {
    value: "SUPER_ADMIN",
    label: "Super Admin",
    color: "bg-purple-100 text-purple-700",
  },
  {
    value: "ORGANIZER",
    label: "Organizer",
    color: "bg-blue-100 text-blue-700",
  },
  { value: "JUDGE", label: "Judge", color: "bg-green-100 text-green-700" },
  {
    value: "VOLUNTEER",
    label: "Volunteer",
    color: "bg-orange-100 text-orange-700",
  },
];

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const { user: currentUser } = useAuthStore();

  const isSuperAdmin = currentUser?.role === "SUPER_ADMIN";

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await getAdminUsers();
      setUsers(res.admins || []);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      toast.error("Failed to load admin users");
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (userData) => {
    setSaving(true);
    try {
      await createAdminUser(userData);
      toast.success(
        `${userData.role === "JUDGE" ? "Judge" : "Admin"} added successfully!`,
      );
      setIsAddModalOpen(false);
      fetchUsers();
    } catch (err) {
      toast.error(err.message || "Failed to add user");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateUser = async (userData) => {
    setSaving(true);
    try {
      await updateAdminUser(editingUser.id, userData);
      toast.success("User updated successfully!");
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.message || "Failed to update user");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete "${userName}"?`))
      return;
    try {
      await deleteAdminUser(userId);
      toast.success("User deleted!");
      fetchUsers();
    } catch (err) {
      toast.error("Failed to delete user");
    }
  };

  const handleResetPassword = async (userId, userName) => {
    const newPassword = window.prompt(
      `Enter new password for "${userName}" (min 8 characters):`,
    );
    if (!newPassword) return;
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    try {
      await resetAdminPassword(userId, newPassword);
      toast.success("Password reset successfully!");
    } catch (err) {
      toast.error("Failed to reset password");
    }
  };

  const handleToggleActive = async (user) => {
    try {
      await updateAdminUser(user.id, { isActive: !user.isActive });
      toast.success(`User ${user.isActive ? "deactivated" : "activated"}!`);
      fetchUsers();
    } catch (err) {
      toast.error("Failed to update user");
    }
  };

  const getRoleInfo = (role) => ROLES.find((r) => r.value === role) || ROLES[3];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-16 h-16 border-4 border-light-brown border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="bg-milk rounded-2xl p-2 flex gap-2">
        <button
          onClick={() => setActiveTab("users")}
          className={`flex-1 py-3 rounded-xl font-bold text-sm uppercase transition-colors ${
            activeTab === "users"
              ? "bg-dark-brown text-milk"
              : "text-dark-brown hover:bg-dark-brown/10"
          }`}
        >
          👥 Admin Users
        </button>
        <button
          onClick={() => setActiveTab("security")}
          className={`flex-1 py-3 rounded-xl font-bold text-sm uppercase transition-colors ${
            activeTab === "security"
              ? "bg-dark-brown text-milk"
              : "text-dark-brown hover:bg-dark-brown/10"
          }`}
        >
          🔒 Security
        </button>
        <button
          onClick={() => setActiveTab("general")}
          className={`flex-1 py-3 rounded-xl font-bold text-sm uppercase transition-colors ${
            activeTab === "general"
              ? "bg-dark-brown text-milk"
              : "text-dark-brown hover:bg-dark-brown/10"
          }`}
        >
          ⚙️ General
        </button>
      </div>

      {/* Users Tab */}
      {activeTab === "users" && (
        <UsersManagement
          users={users}
          currentUser={currentUser}
          isSuperAdmin={isSuperAdmin}
          onAdd={() => setIsAddModalOpen(true)}
          onEdit={setEditingUser}
          onDelete={handleDeleteUser}
          onResetPassword={handleResetPassword}
          onToggleActive={handleToggleActive}
          getRoleInfo={getRoleInfo}
        />
      )}

      {/* Security Tab */}
      {activeTab === "security" && (
        <SecuritySettings currentUser={currentUser} />
      )}

      {/* General Tab */}
      {activeTab === "general" && <GeneralSettings />}

      {/* Add User Modal */}
      {isAddModalOpen && (
        <UserModal
          title="Add Admin User"
          onClose={() => setIsAddModalOpen(false)}
          onSubmit={handleAddUser}
          saving={saving}
          roles={ROLES}
        />
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <UserModal
          title="Edit Admin User"
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSubmit={handleUpdateUser}
          saving={saving}
          roles={ROLES}
          isEdit
        />
      )}
    </div>
  );
};

// Users Management Component
const UsersManagement = ({
  users,
  currentUser,
  isSuperAdmin,
  onAdd,
  onEdit,
  onDelete,
  onResetPassword,
  onToggleActive,
  getRoleInfo,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("");

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = !filterRole || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  // Group users by role
  const groupedUsers = filteredUsers.reduce((acc, user) => {
    if (!acc[user.role]) acc[user.role] = [];
    acc[user.role].push(user);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-milk rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-dark-brown">Admin Users</h2>
          <p className="text-sm text-dark-brown/60">
            {users.length} total user{users.length !== 1 ? "s" : ""} registered
          </p>
        </div>
        <div className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
          />
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-4 py-2 rounded-xl border-2 border-dark-brown/10 font-bold"
          >
            <option value="">All Roles</option>
            {ROLES.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
          {isSuperAdmin && (
            <button
              onClick={onAdd}
              className="px-4 py-2 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold text-sm uppercase rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
            >
              ➕ Add User
            </button>
          )}
        </div>
      </div>

      {/* Users by Role */}
      {Object.entries(groupedUsers).map(([role, roleUsers]) => {
        const roleInfo = getRoleInfo(role);
        return (
          <div key={role} className="space-y-3">
            <div className="flex items-center gap-2 px-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${roleInfo.color}`}
              >
                {roleInfo.label}
              </span>
              <span className="text-sm text-dark-brown/50">
                ({roleUsers.length})
              </span>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {roleUsers.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  currentUser={currentUser}
                  isSuperAdmin={isSuperAdmin}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onResetPassword={onResetPassword}
                  onToggleActive={onToggleActive}
                  getRoleInfo={getRoleInfo}
                />
              ))}
            </div>
          </div>
        );
      })}

      {filteredUsers.length === 0 && (
        <div className="bg-milk rounded-2xl p-12 text-center">
          <span className="text-5xl mb-4 block">👥</span>
          <h3 className="text-xl font-bold text-dark-brown mb-2">
            No Users Found
          </h3>
          <p className="text-dark-brown/50">
            Try adjusting your search or filters
          </p>
        </div>
      )}
    </div>
  );
};

// User Card Component
const UserCard = ({
  user,
  currentUser,
  isSuperAdmin,
  onEdit,
  onDelete,
  onResetPassword,
  onToggleActive,
  getRoleInfo,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const isCurrentUser = currentUser?.id === user.id;
  const roleInfo = getRoleInfo(user.role);

  return (
    <div
      className={`bg-milk rounded-2xl p-5 hover:shadow-lg transition-all relative ${!user.isActive ? "opacity-60" : ""}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-light-brown to-mid-brown flex items-center justify-center text-white text-xl font-bold shadow-lg">
          {user.name?.charAt(0).toUpperCase() || "A"}
        </div>
        {isSuperAdmin && !isCurrentUser && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="w-10 h-10 rounded-full bg-dark-brown/5 flex items-center justify-center hover:bg-dark-brown/10 transition-colors"
            >
              ⋮
            </button>
            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-12 bg-white rounded-xl shadow-2xl p-2 z-50 min-w-[160px]">
                  <button
                    onClick={() => {
                      onEdit(user);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-dark-brown/5 rounded-lg flex items-center gap-2"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => {
                      onToggleActive(user);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-dark-brown/5 rounded-lg flex items-center gap-2"
                  >
                    {user.isActive ? "🔒 Deactivate" : "✅ Activate"}
                  </button>
                  <button
                    onClick={() => {
                      onResetPassword(user.id, user.name);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-dark-brown/5 rounded-lg flex items-center gap-2"
                  >
                    🔑 Reset Password
                  </button>
                  <hr className="my-1 border-dark-brown/10" />
                  <button
                    onClick={() => {
                      onDelete(user.id, user.name);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <div className="mb-3">
        <h4 className="font-bold text-dark-brown text-lg flex items-center gap-2">
          {user.name}
          {isCurrentUser && (
            <span className="text-xs bg-light-brown/20 text-light-brown px-2 py-0.5 rounded-full">
              You
            </span>
          )}
        </h4>
        <p className="text-sm text-dark-brown/60">{user.email}</p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span
          className={`px-2 py-1 rounded-full text-xs font-bold ${roleInfo.color}`}
        >
          {roleInfo.label}
        </span>
        <span
          className={`px-2 py-1 rounded-full text-xs font-bold ${
            user.isActive
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          {user.isActive ? "Active" : "Inactive"}
        </span>
      </div>

      <div className="mt-3 pt-3 border-t border-dark-brown/10">
        <p className="text-xs text-dark-brown/40">
          Created: {new Date(user.createdAt).toLocaleDateString()}
        </p>
      </div>
    </div>
  );
};

// Security Settings Component
const SecuritySettings = ({ currentUser }) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setSaving(true);
    try {
      await resetAdminPassword(currentUser.id, newPassword);
      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error("Failed to change password");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-milk rounded-2xl p-6">
        <h2 className="text-lg font-bold text-dark-brown mb-4">
          Change Password
        </h2>
        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Current Password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
              placeholder="Min 8 characters"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
              required
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
          >
            {saving ? "Changing..." : "Change Password"}
          </button>
        </form>
      </div>

      <div className="bg-milk rounded-2xl p-6">
        <h2 className="text-lg font-bold text-dark-brown mb-4">
          Security Tips
        </h2>
        <ul className="space-y-3 text-dark-brown/70">
          <li className="flex items-start gap-3">
            <span className="text-xl">🔐</span>
            <span>
              Use a strong, unique password with at least 8 characters
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-xl">📧</span>
            <span>
              Keep your email address up to date for password recovery
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-xl">🚫</span>
            <span>Never share your login credentials with others</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-xl">🖥️</span>
            <span>Always log out when using shared computers</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

// General Settings Component
const GeneralSettings = () => {
  return (
    <div className="space-y-6">
      <div className="bg-milk rounded-2xl p-6">
        <h2 className="text-lg font-bold text-dark-brown mb-4">
          Event Information
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 bg-dark-brown/5 rounded-xl">
            <label className="block text-sm font-bold text-dark-brown/50 mb-1">
              Event Name
            </label>
            <p className="text-lg font-bold text-dark-brown">YouthVibe 2026</p>
          </div>
          <div className="p-4 bg-dark-brown/5 rounded-xl">
            <label className="block text-sm font-bold text-dark-brown/50 mb-1">
              Location
            </label>
            <p className="text-lg font-bold text-dark-brown">
              Karpagam College of Engineering
            </p>
          </div>
          <div className="p-4 bg-dark-brown/5 rounded-xl">
            <label className="block text-sm font-bold text-dark-brown/50 mb-1">
              Date
            </label>
            <p className="text-lg font-bold text-dark-brown">February 2026</p>
          </div>
          <div className="p-4 bg-dark-brown/5 rounded-xl">
            <label className="block text-sm font-bold text-dark-brown/50 mb-1">
              Status
            </label>
            <p className="text-lg font-bold text-green-600">
              Registrations Open
            </p>
          </div>
        </div>
      </div>

      <div className="bg-milk rounded-2xl p-6">
        <h2 className="text-lg font-bold text-dark-brown mb-4">
          System Information
        </h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-dark-brown/10">
            <span className="text-dark-brown/70">Version</span>
            <span className="font-bold text-dark-brown">1.0.0</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-dark-brown/10">
            <span className="text-dark-brown/70">Environment</span>
            <span className="font-bold text-dark-brown">Production</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-dark-brown/10">
            <span className="text-dark-brown/70">Database</span>
            <span className="font-bold text-green-600">Connected</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-dark-brown/70">Last Updated</span>
            <span className="font-bold text-dark-brown">
              {new Date().toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-milk rounded-2xl p-6">
        <h2 className="text-lg font-bold text-dark-brown mb-4">Need Help?</h2>
        <p className="text-dark-brown/70 mb-4">
          For technical support or assistance, please contact the development
          team.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="mailto:support@youthvibe.in"
            className="px-4 py-2 bg-dark-brown/10 text-dark-brown font-bold text-sm rounded-xl hover:bg-dark-brown/20 transition-colors"
          >
            📧 support@youthvibe.in
          </a>
        </div>
      </div>
    </div>
  );
};

// User Modal Component
const UserModal = ({
  title,
  user,
  onClose,
  onSubmit,
  saving,
  roles,
  isEdit,
}) => {
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    password: "",
    role: user?.role || "VOLUNTEER",
    isActive: user?.isActive ?? true,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      toast.error("Name and email are required");
      return;
    }
    if (!isEdit && !formData.password) {
      toast.error("Password is required for new users");
      return;
    }
    if (!isEdit && formData.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    const submitData = { ...formData };
    if (isEdit && !submitData.password) {
      delete submitData.password;
    }
    onSubmit(submitData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-milk rounded-3xl p-6 md:p-8 max-w-md w-full">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-dark-brown uppercase tracking-tight">
            {title}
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
              Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Email *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, email: e.target.value }))
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Password {isEdit ? "(leave blank to keep current)" : "*"}
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, password: e.target.value }))
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown"
              placeholder={
                isEdit ? "Leave blank to keep current" : "Min 8 characters"
              }
              {...(!isEdit && { required: true })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-dark-brown/70 mb-1">
              Role *
            </label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, role: e.target.value }))
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-dark-brown/10 focus:outline-none focus:border-light-brown font-bold"
            >
              {roles.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
          </div>

          {isEdit && (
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
                User is active
              </label>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
            >
              {saving ? "Saving..." : isEdit ? "Update User" : "Add User"}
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

export default AdminSettings;
