
import { useState } from "react";

import {
  UserRound,
  ShieldCheck,
  Bell,
  Palette,
  Save,
  Pencil,
  X,
  Lock,
  Settings as SettingsIcon,
  Eye,
  EyeOff,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

import "./Settings.css";

function Settings() {
  const { user, updateUser } = useAuth();

  // Profile states
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Edit profile
  const handleEdit = () => {
    setFullName(user?.full_name || "");
    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  // Cancel profile editing
  const handleCancel = () => {
    setFullName(user?.full_name || "");
    setError("");
    setIsEditing(false);
  };

  // Update profile
  const handleProfileUpdate = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (fullName.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.put("/auth/profile", {
        fullName: fullName.trim(),
      });

      updateUser(response.data.user);

      setSuccess("Your profile has been updated successfully.");
      setIsEditing(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Change password
  const handleChangePassword = async (event) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword.length > 72) {
      setPasswordError("New password must not exceed 72 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from the current password."
      );
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await api.put("/auth/change-password", {
        currentPassword,
        newPassword,
      });

      setPasswordSuccess(
        response.data.message || "Password changed successfully."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(
        err.response?.data?.message ||
          "Unable to change password. Please try again."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  // Clear password form
  const handleClearPasswordForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
    setPasswordSuccess("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const roleName = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "User";

  return (
    <div className="settings-page">

      {/* PAGE HEADER */}
      <div className="settings-header">
        <div>
          <div className="settings-eyebrow">
            <SettingsIcon size={15} />
            ACCOUNT PREFERENCES
          </div>

          <h1>Settings</h1>

          <p>
            Manage your account, security and personal preferences.
          </p>
        </div>
      </div>

      <div className="settings-content">

        {/* PROFILE SECTION */}
        <section className="settings-card">

          <div className="settings-card-header">
            <div className="settings-title-group">
              <div className="settings-icon">
                <UserRound size={20} />
              </div>

              <div>
                <h2>Profile Information</h2>
                <p>View and manage your account details.</p>
              </div>
            </div>

            {!isEditing && (
              <button
                type="button"
                className="settings-edit-button"
                onClick={handleEdit}
              >
                <Pencil size={15} />
                Edit Profile
              </button>
            )}
          </div>

          {success && (
            <div className="settings-message settings-success">
              {success}
            </div>
          )}

          {error && (
            <div className="settings-message settings-error">
              {error}
            </div>
          )}

          {isEditing ? (
            <form
              className="profile-form"
              onSubmit={handleProfileUpdate}
            >
              <div className="settings-field">
                <label htmlFor="fullName">Full Name</label>

                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Enter your full name"
                  maxLength={100}
                  required
                />
              </div>

              <div className="settings-field">
                <label htmlFor="profileEmail">Email Address</label>

                <input
                  id="profileEmail"
                  type="email"
                  value={user?.email || ""}
                  readOnly
                  disabled
                />

                <small>Email address cannot be changed here.</small>
              </div>

              <div className="settings-field">
                <label htmlFor="profileRole">Account Role</label>

                <input
                  id="profileRole"
                  type="text"
                  value={roleName}
                  readOnly
                  disabled
                />
              </div>

              <div className="settings-form-actions">
                <button
                  type="button"
                  className="settings-cancel-button"
                  onClick={handleCancel}
                  disabled={loading}
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="submit"
                  className="settings-save-button"
                  disabled={loading}
                >
                  <Save size={16} />
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-details">

              <div className="settings-detail">
                <span>Full Name</span>
                <strong>{user?.full_name || "Not available"}</strong>
              </div>

              <div className="settings-detail">
                <span>Email Address</span>
                <strong>{user?.email || "Not available"}</strong>
              </div>

              <div className="settings-detail">
                <span>Account Role</span>
                <strong>
                  <span className="role-label">{roleName}</span>
                </strong>
              </div>

            </div>
          )}
        </section>

        {/* SECURITY SECTION */}
        <section className="settings-card">

          <div className="settings-card-header">
            <div className="settings-title-group">
              <div className="settings-icon">
                <ShieldCheck size={20} />
              </div>

              <div>
                <h2>Security</h2>
                <p>Manage your password and account security.</p>
              </div>
            </div>
          </div>

          <form
            className="password-form"
            onSubmit={handleChangePassword}
          >

            {passwordSuccess && (
              <div className="settings-message settings-success">
                {passwordSuccess}
              </div>
            )}

            {passwordError && (
              <div className="settings-message settings-error">
                {passwordError}
              </div>
            )}

            {/* CURRENT PASSWORD */}
            <div className="settings-field">
              <label htmlFor="currentPassword">
                Current Password
              </label>

              <div className="password-input-wrapper">
                <input
                  id="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(event) =>
                    setCurrentPassword(event.target.value)
                  }
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-visibility-button"
                  onClick={() =>
                    setShowCurrentPassword(!showCurrentPassword)
                  }
                  aria-label={
                    showCurrentPassword ? "Hide password" : "Show password"
                  }
                >
                  {showCurrentPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* NEW PASSWORD */}
            <div className="settings-field">
              <label htmlFor="newPassword">
                New Password
              </label>

              <div className="password-input-wrapper">
                <input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(event) =>
                    setNewPassword(event.target.value)
                  }
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                />

                <button
                  type="button"
                  className="password-visibility-button"
                  onClick={() =>
                    setShowNewPassword(!showNewPassword)
                  }
                  aria-label={
                    showNewPassword ? "Hide password" : "Show password"
                  }
                >
                  {showNewPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="settings-field">
              <label htmlFor="confirmPassword">
                Confirm New Password
              </label>

              <div className="password-input-wrapper">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Confirm your new password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                />

                <button
                  type="button"
                  className="password-visibility-button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="settings-form-actions">

              <button
                type="button"
                className="settings-cancel-button"
                onClick={handleClearPasswordForm}
                disabled={passwordLoading}
              >
                <X size={16} />
                Clear
              </button>

              <button
                type="submit"
                className="settings-save-button"
                disabled={passwordLoading}
              >
                <Lock size={16} />
                {passwordLoading
                  ? "Updating..."
                  : "Update Password"}
              </button>

            </div>
          </form>
        </section>

        {/* NOTIFICATIONS SECTION */}
        <section className="settings-card">

          <div className="settings-card-header">
            <div className="settings-title-group">
              <div className="settings-icon">
                <Bell size={20} />
              </div>

              <div>
                <h2>Notifications</h2>
                <p>Manage how you receive account updates.</p>
              </div>
            </div>
          </div>

          <div className="settings-placeholder">
            Notification preferences will be available here.
          </div>
        </section>

        {/* APPEARANCE SECTION */}
        <section className="settings-card">

          <div className="settings-card-header">
            <div className="settings-title-group">
              <div className="settings-icon">
                <Palette size={20} />
              </div>

              <div>
                <h2>Appearance</h2>
                <p>Customize your application experience.</p>
              </div>
            </div>
          </div>

          <div className="settings-placeholder">
            Theme and display preferences will be available here.
          </div>
        </section>

        {/* ADMIN SECTION */}
        {user?.role === "admin" && (
          <section className="settings-card">

            <div className="settings-card-header">
              <div className="settings-title-group">
                <div className="settings-icon">
                  <SettingsIcon size={20} />
                </div>

                <div>
                  <h2>Administration</h2>
                  <p>Manage platform-level configurations.</p>
                </div>
              </div>
            </div>

            <div className="admin-settings-list">

              <div className="settings-feature-row">
                <div className="settings-feature-info">
                  <strong>User Management</strong>
                  <p>Manage user accounts and access roles.</p>
                </div>

                <span className="coming-soon-label">
                  Coming next
                </span>
              </div>

              <div className="settings-feature-row">
                <div className="settings-feature-info">
                  <strong>Company Policies</strong>
                  <p>Manage policies used by the AI resolution service.</p>
                </div>

                <span className="coming-soon-label">
                  Coming next
                </span>
              </div>

            </div>
          </section>
        )}

      </div>
    </div>
  );
}

export default Settings;
