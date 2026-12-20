import { useEffect, useState } from "react";
import { User, Save, Lock, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

import api from "../../services/api";

interface AdminProfile {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  isActive: boolean;
}

const AdminSettings = () => {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/admin/profile");

        setProfile(response.data.admin);
        setFormData({
          fullName: response.data.admin.fullName,
          email: response.data.admin.email,
          phone: response.data.admin.phone,
        });
      } catch (error) {
        console.error("Failed to fetch profile:", error);
        setError("Unable to load administrator profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleProfileUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.patch("/admin/profile", formData);

      setProfile(response.data.admin);
      updateUser(response.data.admin);

      setSuccess("Profile updated successfully.");
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-slate-500">Loading settings...</div>
    );
  }

  const handlePasswordChange = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (passwordData.newPassword.length < 8) {
      setPasswordError("Password must contain at least 8 characters.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    try {
      setChangingPassword(true);

      const response = await api.patch("/admin/change-password", passwordData);

      setPasswordSuccess(response.data.message);

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error: any) {
      setPasswordError(
        error.response?.data?.message || "Failed to change password.",
      );
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your administrator profile and account preferences.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
            <User size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Profile Information
            </h2>
            <p className="text-sm text-slate-500">
              Update your personal account information.
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileUpdate} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Full Name
            </label>

            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  fullName: e.target.value,
                })
              }
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email Address
            </label>

            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  email: e.target.value,
                })
              }
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Phone Number
            </label>

            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  phone: e.target.value,
                })
              }
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500"
            />
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={saving || !profile}
              className="flex items-center gap-2 rounded-lg bg-purple-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-800 disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
            <Lock size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">Change Password</h2>
            <p className="text-sm text-slate-500">
              Update your administrator account password.
            </p>
          </div>
        </div>

        {passwordError && (
          <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {passwordError}
          </div>
        )}

        {passwordSuccess && (
          <div className="mb-4 rounded-lg bg-green-50 p-4 text-sm text-green-700">
            {passwordSuccess}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-5">
          {[
            {
              label: "Current Password",
              field: "currentPassword" as const,
            },
            {
              label: "New Password",
              field: "newPassword" as const,
            },
            {
              label: "Confirm New Password",
              field: "confirmPassword" as const,
            },
          ].map((item) => (
            <div key={item.field}>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                {item.label}
              </label>

              <div className="relative">
                <input
                  type={showPasswords ? "text" : "password"}
                  required
                  minLength={item.field === "currentPassword" ? undefined : 8}
                  value={passwordData[item.field]}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      [item.field]: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 pr-12 text-sm outline-none focus:border-purple-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPasswords(!showPasswords)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPasswords ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>
          ))}

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={changingPassword}
              className="flex items-center gap-2 rounded-lg bg-purple-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-800 disabled:opacity-50"
            >
              <Lock size={17} />
              {changingPassword ? "Updating..." : "Change Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminSettings;
