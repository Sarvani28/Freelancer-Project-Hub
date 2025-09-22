import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("client");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    toast.dismiss();

    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Login failed");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", data.token || "");
      localStorage.setItem("userId", data.user?.id || "");
      localStorage.setItem("role", data.user?.role || "");
      localStorage.setItem("full_name", data.user?.full_name || "");

      onLogin({
        token: data.token,
        id: data.user?.id,
        role: data.user?.role,
        full_name: data.user?.full_name,
      });

      toast.success("Login successful!");

      if (data.user?.role?.toLowerCase() === "freelancer") {
        navigate("/freelancer-dashboard");
      } else if (data.user?.role?.toLowerCase() === "client") {
        navigate("/client-dashboard");
      } else {
        navigate("/");
      }
    } catch (err) {
      toast.error("Network error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        draggable={true}
        pauseOnHover={false}
      />
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{
          background:
            "linear-gradient(135deg, rgba(255, 255, 255, 0.8), rgba(204, 204, 255, 0.6))",
        }}
      >
        <div
          className="max-w-md w-full p-10 rounded-3xl"
          style={{
            background: "rgba(255,255,255,0.3)",
            boxShadow: "0 8px 32px 0 rgba(31,38,135,0.37)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.3)",
          }}
        >
          <h2 className="text-3xl font-extrabold text-center mb-8 text-gray-900">
            Connect & Collaborate
          </h2>

          {/* Role Selection */}
          <div className="flex justify-center gap-6 mb-6">
            <button
              type="button"
              onClick={() => setRole("client")}
              className={`px-6 py-2 rounded-xl font-semibold ${
                role === "client"
                  ? "bg-indigo-600 text-white shadow-lg"
                  : "bg-gray-200 text-gray-700"
              } transition`}
              aria-pressed={role === "client"}
            >
              Client
            </button>
            <button
              type="button"
              onClick={() => setRole("freelancer")}
              className={`px-6 py-2 rounded-xl font-semibold ${
                role === "freelancer"
                  ? "bg-indigo-600 text-white shadow-lg"
                  : "bg-gray-200 text-gray-700"
              } transition`}
              aria-pressed={role === "freelancer"}
            >
              Freelancer
            </button>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6" aria-label="Login form">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email ID
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="you@example.com"
                disabled={loading}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter your password"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition ${
                loading ? "opacity-60 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Logging In..." : "Log In"}
            </button>
          </form>

          <p className="text-center text-gray-700 mt-4">
            Don't have an account?{" "}
            <Link to="/role-selection" className="hover:underline font-semibold">
              Sign Up
            </Link>
          </p>

          {/* Google Login Button (not implemented) */}
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              className="flex items-center gap-3 px-4 py-2 border rounded shadow cursor-pointer hover:bg-gray-100 transition"
              onClick={() => alert("Google login not yet implemented")}
              aria-label="Login with Google"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 533.5 544.3"
                className="h-6 w-6"
              >
                <path
                  fill="#4285f4"
                  d="M533.5 278.4c0-18.4-1.6-36-4.7-53.1H272v100.7h146.7c-6.3 33.7-25.1 62.3-53.5 81.4v67h86.5c50.7-47 79.8-115.3 79.8-196z"
                />
                <path
                  fill="#34a853"
                  d="M272 544.3c72.6 0 133.6-24 178.2-65.1l-86.5-67c-24 16.2-54.6 25.7-91.7 25.7-70.7 0-130.6-47.7-152.1-111.5H32.8v69.9C77.7 485.2 167 544.3 272 544.3z"
                />
                <path
                  fill="#fbbc05"
                  d="M119.9 324.4c-4.8-14.5-7.6-30.1-7.6-46 0-15.9 2.8-31.5 7.6-46V163h-87.1C12.8 204.8 0 243.3 0 278.4s12.8 73.6 32.8 115.3l87.1-69.3z"
                />
                <path
                  fill="#ea4335"
                  d="M272 109.4c39.4 0 74.6 13.5 102.3 39.8l76.8-76.8C398.9 25.9 345.9 0 272 0 167 0 77.7 59.1 32.8 163L120 232.3c21.8-63.7 81.7-111.5 152-111.5z"
                />
              </svg>
              <span className="font-semibold">Continue with Google</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
