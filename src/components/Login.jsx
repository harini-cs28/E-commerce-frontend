import React, { useState } from "react";
import { useNavigate } from "react-router";
import axios from "axios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();

    try {
      const { data } = await axios.post("http://localhost:4000/auth/login", {
        email,
        password,
      });

      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("user", JSON.stringify(data.user));
      sessionStorage.setItem("role", data.user.role);

      if (data.user.role === "admin") navigate("/admin");
      else navigate("/");
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-slate-100">
      
      {/* LEFT IMAGE SECTION */}
      <div
        className="hidden md:flex items-center justify-center bg-cover bg-center"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80)",
        }}
      >
        <div className="bg-black/50 p-10 rounded-xl text-white max-w-md">
          <h1 className="text-4xl font-bold mb-4">
            Simplify your shopping experience
          </h1>
          <p className="text-lg opacity-90">
            Manage products, orders and customers securely with ShopEasy.
          </p>
        </div>
      </div>

      {/* RIGHT LOGIN SECTION */}
      <div className="flex items-center justify-center px-6">
        <form
          onSubmit={submit}
          className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome Back 👋
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Login to continue shopping
          </p>

          {/* Email */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B76E79]"
              required
            />
          </div>

          {/* Password */}
          <div className="mb-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B76E79]"
              required
            />
          </div>

          <div className="text-right mb-5">
            <span className="text-sm text-[#B76E79] cursor-pointer hover:underline">
              Forgot password?
            </span>
          </div>

          {/* Button */}
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-black text-white font-semibold hover:bg-[#B76E79] hover:text-black transition"
          >
            Log In
          </button>

          {/* Register */}
          <p className="text-sm text-center text-gray-500 mt-6">
            New user?{" "}
            <span
              className="text-[#B76E79] cursor-pointer font-medium hover:underline"
              onClick={() => navigate("/register")}
            >
              Create account
            </span>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
