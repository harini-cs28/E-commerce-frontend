import React, { useState } from "react";
import { useNavigate, Link } from "react-router";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setLoading(true);

    try {
      await axios.post(
        `http://${import.meta.env.VITE_API_BASE_URL}/auth/forgot-password`,
        { email }
      );

      toast.success("If the email exists, a password reset link has been sent");

      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send reset link");
    } finally {
      setLoading(false);
    }
  };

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
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-2">Forgot Password</h2>
        <p className="text-sm text-gray-500 text-center mb-8">Enter your email to receive a password reset link</p>

        <div className="mb-6">
          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
          {loading ? "Sending..." : "Send Reset Link"}
        </button>

        <p className="text-sm text-center text-gray-600 mt-8">
          Remember your password? <Link to="/login" className="text-[#B76E79] font-medium hover:underline">Back to Login</Link>
        </p>
      </form>

      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
};

export default ForgotPassword;