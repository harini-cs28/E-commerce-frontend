import React, { useState } from "react";
import { useNavigate } from "react-router";
import axios from "axios";

const Register = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e) => {
    e.preventDefault();

    try {
      const { data } = await axios.post(
        "http://localhost:4000/auth/register",
        { name, email, password }
      );

      alert(data.message);
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-slate-50">

      {/* LEFT BRAND PANEL */}
      <div className="hidden md:flex flex-col justify-center px-16 bg-gradient-to-br from-black via-gray-900 to-black text-white">

        
        <div className="mb-6 animate-float text-3xl font-extrabold tracking-wide">
        <span className="text-[#B76E79]">✨</span>{" "}
        <span className="text-white">Urban</span>
        <span className="text-[#B76E79]">Style</span>
        </div>

        {/* Heading */}
        <h1 className="text-4xl font-extrabold mb-4 leading-tight">
          Everyday style,{" "}
          <span className="text-[#B76E79]">elevated.</span>
        </h1>

        {/* Subtext */}
        <p className="text-lg text-white/80 leading-relaxed max-w-md">
          Curated fashion, shoes, and beauty
          for modern living.
        </p>
      </div>

      {/* RIGHT REGISTER FORM */}
      <div className="flex items-center justify-center px-6">
        <form
          onSubmit={submit}
          className="w-full max-w-md bg-white p-10 rounded-2xl shadow-xl"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-1">
            Create Account
          </h2>

          <p className="text-sm text-gray-500 mb-8">
            Sign up to start shopping
          </p>

          {/* NAME */}
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700">
              Name
            </label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#B76E79]"
              required
            />
          </div>

          {/* EMAIL */}
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#B76E79]"
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="mb-6">
            <label className="text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-[#B76E79]"
              required
            />
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-black text-white font-semibold tracking-wide hover:bg-[#B76E79] hover:text-black transition"
          >
            Create Account
          </button>

          {/* LOGIN LINK */}
          <p className="text-sm text-center text-gray-500 mt-6">
            Already have an account?{" "}
            <span
              onClick={() => navigate("/login")}
              className="text-[#B76E79] font-medium cursor-pointer hover:underline"
            >
              Login
            </span>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
