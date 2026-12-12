import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { User, Lock, Save, AlertCircle } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";

const AdminProfile = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const validatePassword = (pwd) => {
    if (pwd.length < 8) return "Password must be at least 8 characters";
    if (!/[A-Z]/.test(pwd)) return "Password must contain at least one uppercase letter";
    if (!/[a-z]/.test(pwd)) return "Password must contain at least one lowercase letter";
    if (!/[0-9]/.test(pwd)) return "Password must contain at least one number";
    if (!/[^A-Za-z0-9]/.test(pwd)) return "Password must contain at least one special character";
    return null;
  };

  const fetchProfile = async () => {
    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setProfile({
          name: data.user.name || "",
          email: data.user.email || "",
          phone: data.user.phone || "",
        });
      }
    } catch (err) {
      console.log(err);
      toast.error("Failed to load profile");
    }
  };

  useEffect(() => {
    if (token) fetchProfile();
  }, [token]);

  const handleProfileChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: profile.name, phone: profile.phone })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Profile updated successfully");
      } else {
        toast.error(data.message || "Failed to update profile");
      }
    } catch (err) {
      toast.error("Error updating profile");
    }
    setLoading(false);
  };

  const changePassword = async (e) => {
    e.preventDefault();

    const error = validatePassword(passwordForm.newPassword);
    if (error) {
      toast.error(error);
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`http://${import.meta.env.VITE_API_BASE_URL}/auth/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
          confirmPassword: passwordForm.confirmPassword
        })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Password changed successfully");
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        toast.error(data.message || "Failed to change password");
      }
    } catch (err) {
      toast.error("Error changing password");
    }
    setLoading(false);
  };

  return (
    <div className="px-12 py-10 bg-white min-h-screen">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-black">Admin Profile</h1>
          <p className="text-gray-500 mt-1">Manage your admin account settings</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex-1 py-4 px-6 text-center font-medium transition ${
                activeTab === "profile"
                  ? "text-[#B76E79] border-b-2 border-[#B76E79]"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <User className="inline-block mr-2" size={16} /> Profile
            </button>
            <button
              onClick={() => setActiveTab("password")}
              className={`flex-1 py-4 px-6 text-center font-medium transition ${
                activeTab === "password"
                  ? "text-[#B76E79] border-b-2 border-[#B76E79]"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Lock className="inline-block mr-2" size={16} /> Change Password
            </button>
          </div>

          <div className="p-8">
            {activeTab === "profile" && (
              <form onSubmit={updateProfile} className="space-y-6">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Full Name</label>
                  <input
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={profile.email}
                    className="w-full border border-gray-200 rounded-xl p-3 bg-gray-50 cursor-not-allowed"
                    disabled
                  />
                  <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Phone</label>
                  <input
                    name="phone"
                    type="tel"
                    value={profile.phone}
                    onChange={handleProfileChange}
                    className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                    placeholder="Enter phone number"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-[#B76E79] to-[#d9a1aa] text-white py-3 rounded-xl font-semibold hover:scale-[1.02] transition disabled:opacity-50"
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </form>
            )}

            {activeTab === "password" && (
              <form onSubmit={changePassword} className="space-y-6">
                <div className="bg-[#FFF5F5] border border-[#FFE0E0] rounded-xl p-4 mb-6">
                  <AlertCircle className="text-[#E53E3E] inline-block mr-2" size={18} />
                  <span className="text-sm text-[#C53030]">
                    Use a strong, unique password. Minimum 8 characters with uppercase, lowercase, number, and special character.
                  </span>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Current Password</label>
                  <input
                    name="currentPassword"
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">New Password</label>
                  <input
                    name="newPassword"
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Confirm New Password</label>
                  <input
                    name="confirmPassword"
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-[#B76E79] focus:border-transparent outline-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-black text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition disabled:opacity-50"
                >
                  {loading ? "Changing..." : "Change Password"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
};

export default AdminProfile;