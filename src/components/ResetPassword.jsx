import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";

const ResetPassword = () => {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [validToken, setValidToken] = useState(true);
  const navigate = useNavigate();

  const validatePassword = (pwd) => {
    if (pwd.length < 8) return "Password must be at least 8 characters";
    if (!/[A-Z]/.test(pwd)) return "Password must contain at least one uppercase letter";
    if (!/[a-z]/.test(pwd)) return "Password must contain at least one lowercase letter";
    if (!/[0-9]/.test(pwd)) return "Password must contain at least one number";
    if (!/[^A-Za-z0-9]/.test(pwd)) return "Password must contain at least one special character";
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();

    const error = validatePassword(password);
    if (error) {
      toast.error(error);
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await axios.post(
        `http://${import.meta.env.VITE_API_BASE_URL}/auth/reset-password/${token}`,
        { password, confirmPassword }
      );

      toast.success("Password reset successful! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err) {
      if (err.response?.status === 400) {
        toast.error(err.response.data.message || "Invalid or expired reset token");
        setValidToken(false);
      } else {
        toast.error(err.response?.data?.message || "Failed to reset password");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!validToken) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 relative" style={{ backgroundImage: "url('https://i.pinimg.com/1200x/31/80/97/318097cca3f05daa469f2af119506d1e.jpg')", backgroundSize: "cover", backgroundPosition: "center" }}>
        <div className="absolute inset-0 bg-[#F8F5F2]/70 backdrop-blur-sm"></div>

        <div className="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-md p-10 rounded-3xl shadow-2xl border border-white/40 text-center">
          <h1 className="text-2xl font-extrabold tracking-wide mb-6">
            <span className="text-black">Urban</span>
            <span className="text-[#B76E79]">Style</span>
          </h1>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Invalid or Expired Link</h2>
          <p className="text-gray-500 mb-8">This password reset link is invalid or has expired.</p>
          <Link to="/forgot-password" className="text-[#B76E79] font-medium hover:underline">Request a new reset link</Link>
        </div>

        <ToastContainer position="top-right" autoClose={3000} theme="light" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 relative" style={{ backgroundImage: "url('https://i.pinimg.com/1200x/31/80/97/318097cca3f05daa469f2af119506d1e.jpg')", backgroundSize: "cover", backgroundPosition: "center" }}>
      <div className="absolute inset-0 bg-[#F8F5F2]/70 backdrop-blur-sm"></div>

      <form onSubmit={submit} className="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-md p-10 rounded-3xl shadow-2xl border border-white/40">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-extrabold tracking-wide">
            <span className="text-black">Urban</span>
            <span className="text-[#B76E79]">Style</span>
          </h1>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-2">Reset Password</h2>
        <p className="text-sm text-gray-500 text-center mb-8">Enter your new password below</p>

        <div className="mb-5">
          <input
            type="password"
            placeholder="New password (min 8 chars, upper, lower, number, special)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-4 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#B76E79] transition"
            required
            disabled={loading}
          />
        </div>
        <div className="mb-6">
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full p-4 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#B76E79] transition"
            required
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-xl font-semibold bg-black text-white hover:bg-[#B76E79] hover:text-black transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Resetting..." : "Reset Password"}
        </button>

        <p className="text-sm text-center text-gray-600 mt-8">
          <Link to="/login" className="text-[#B76E79] font-medium hover:underline">Back to Login</Link>
        </p>
      </form>

      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
};

export default ResetPassword;