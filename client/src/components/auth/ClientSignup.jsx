import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function EmailVerificationStep({
  form,
  handleChange,
  handleVerify,
  error,
  message,
  setMessage,
  setError,
  resendVerificationCodeApi,
}) {
  const [timeLeft, setTimeLeft] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [loadingResend, setLoadingResend] = useState(false);

  useEffect(() => {
    if (timeLeft === 0) {
      setCanResend(true);
      return;
    }
    setCanResend(false);
    const timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  useEffect(() => () => setTimeLeft(30), []);

  const handleResendClick = async () => {
    if (!canResend || loadingResend) return;
    setError("");
    setLoadingResend(true);
    try {
      await resendVerificationCodeApi(form.email);
      toast.success("Verification code resent successfully");
      setMessage("A new verification code has been sent to your email.");
      setTimeLeft(30);
    } catch (err) {
      toast.error(err.message || "Failed to resend verification code");
      setError(err.message);
    } finally {
      setLoadingResend(false);
    }
  };

  return (
    <>
      <h2 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">
        Verify Your Email
      </h2>
      <p className="text-gray-700 mb-4">{message}</p>
      <form onSubmit={handleVerify} noValidate>
        <input
          type="text"
          name="verificationCode"
          value={form.verificationCode}
          onChange={handleChange}
          placeholder="Verification Code"
          required
          className="block py-2.5 px-0 w-full rounded-xl text-gray-900 bg-gray-100 placeholder-gray-400 placeholder-opacity-70 focus:outline-none focus:ring-2 focus:ring-indigo-600 mb-4"
          autoComplete="off"
        />
        {error && <p className="text-red-600 font-semibold text-center">{error}</p>}
        <button
          type="submit"
          className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-xl text-white font-bold text-lg transition mb-4"
        >
          Verify
        </button>
      </form>

      <p className="text-center text-indigo-600 cursor-pointer select-none">
        {canResend ? (
          <span
            onClick={handleResendClick}
            className={`underline hover:text-indigo-800 ${
              loadingResend ? "opacity-50 cursor-not-allowed" : ""
            }`}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !loadingResend) {
                handleResendClick();
              }
            }}
          >
            {loadingResend ? "Resending..." : "Resend it"}
          </span>
        ) : (
          <span className="text-gray-500 cursor-default select-none">
            Resend in {timeLeft}s
          </span>
        )}
      </p>
    </>
  );
}
// Main Client Signup Component
export default function ClientSignup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    verificationCode: "",
    bio: "",
    profile: "", 
  });

  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);

  const bioRef = useRef(null);
  const fileInputRef = useRef(null);

  // Autosize bio textarea
  useEffect(() => {
    if (bioRef.current) {
      bioRef.current.style.height = "auto";
      bioRef.current.style.height = bioRef.current.scrollHeight + "px";
    }
  }, [form.bio]);

  // Handle image upload and convert to base64 string
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file");
      return;
    }

    setImageLoading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, profile: reader.result }));
      setImageLoading(false);
    };
    reader.readAsDataURL(file);
  };

  // Remove uploaded image
  const handleImageRemove = () => {
    setForm((prev) => ({ ...prev, profile: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };

  // Trigger file input click for editing image
  const handleImageEdit = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  async function resendVerificationCodeApi(email) {
    const res = await fetch("http://localhost:5000/api/client/resend-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.message || "Failed to resend code");
    }
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (imageLoading) {
      setError("Image is still loading. Please wait.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      const msg = "Passwords do not match";
      setError(msg);
      toast.error(msg);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/client/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMessage(data.message);
      toast.success("Verification code sent");
      setStep(2);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("http://localhost:5000/api/client/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          verificationCode: form.verificationCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMessage(data.message);
      toast.success("Signup Successful");
      setStep(3);
      setTimeout(() => navigate("/login"), 1000);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    }
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ background: "linear-gradient(135deg, #E8F0FE, #FFFFFF)" }}
      >
        <div className="bg-white rounded-3xl shadow-xl max-w-md w-full p-10">
          {step === 1 && (
            <>
              <h2 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">
                Client
              </h2>

              {/* Circular Image Upload with Edit and Delete */}
              <div className="flex flex-col items-center mb-8 space-y-2">
                <label
                  htmlFor="profile-upload"
                  className="cursor-pointer w-28 h-28 rounded-full overflow-hidden bg-indigo-100 flex items-center justify-center border-4 border-indigo-300 hover:border-indigo-600 transition relative"
                  title="Upload profile image"
                >
                  {form.profile ? (
                    <img
                      src={form.profile}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-12 w-12 text-indigo-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5.121 17.804A12.042 12.042 0 0112 15c2.761 0 5.288.917 7.121 2.436M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  )}
                  <input
                    type="file"
                    id="profile-upload"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                    ref={fileInputRef}
                  />
                </label>

                {/* Show Edit/Delete only if image uploaded */}
                {form.profile && (
                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={handleImageEdit}
                      className="px-4 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={handleImageRemove}
                      className="px-4 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div className="relative z-0 w-full group">
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    className="block py-2.5 px-0 w-full text-gray-900 bg-transparent border-b-2 border-gray-300 appearance-none focus:outline-none focus:ring-0 focus:border-indigo-600 peer placeholder-transparent"
                    placeholder="Full Name"
                    autoComplete="name"
                  />
                  <label
                    htmlFor="name"
                    className="absolute text-gray-500 duration-300 transform -translate-y-6 scale-75 top-3 left-0 origin-[0] peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-indigo-600"
                  >
                    Full Name
                  </label>
                </div>

                <div className="relative z-0 w-full group">
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="block py-2.5 px-0 w-full text-gray-900 bg-transparent border-b-2 border-gray-300 appearance-none focus:outline-none focus:ring-0 focus:border-indigo-600 peer placeholder-transparent"
                    placeholder="Email"
                    autoComplete="email"
                  />
                  <label
                    htmlFor="email"
                    className="absolute text-gray-500 duration-300 transform -translate-y-6 scale-75 top-3 left-0 origin-[0] peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-indigo-600"
                  >
                    Email
                  </label>
                </div>

                <div className="relative z-0 w-full group">
                  <textarea
                    ref={bioRef}
                    name="bio"
                    value={form.bio}
                    onChange={handleChange}
                    rows={1}
                    maxLength={300}
                    placeholder="Bio"
                    className="block resize-none py-2.5 px-0 w-full text-gray-900 bg-transparent border-b-2 border-gray-300 appearance-none focus:outline-none focus:ring-0 focus:border-indigo-600 peer placeholder-transparent"
                  />
                  <label
                    htmlFor="bio"
                    className="absolute text-gray-500 duration-300 transform -translate-y-6 scale-75 top-3 left-0 origin-[0] peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-indigo-600"
                  >
                    Bio (max 300 chars)
                  </label>
                </div>

                <PasswordInput
                  label="Password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  showPassword={showPassword}
                  toggleVisibility={() => setShowPassword(!showPassword)}
                />
                <PasswordInput
                  label="Confirm Password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  showPassword={showConfirmPassword}
                  toggleVisibility={() => setShowConfirmPassword(!showConfirmPassword)}
                />
                {error && <p className="text-red-600 font-semibold">{error}</p>}
                <button
                  type="submit"
                  disabled={loading || imageLoading}
                  className={`w-full py-3 rounded-xl text-white font-bold transition ${
                    loading || imageLoading ? "bg-indigo-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700"
                  }`}
                >
                  {loading ? "Signing Up..." : "Sign Up"}
                </button>
              </form>
            </>
          )}
          {step === 2 && (
            <EmailVerificationStep
              form={form}
              handleChange={handleChange}
              handleVerify={handleVerify}
              error={error}
              message={message}
              setMessage={setMessage}
              setError={setError}
              resendVerificationCodeApi={resendVerificationCodeApi}
            />
          )}
          {step === 3 && (
            <div className="text-center text-green-700 font-semibold text-lg">
              <h2>Signup Complete!</h2>
              <p>You will be redirected to login shortly.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function PasswordInput({ label, name, value, onChange, showPassword, toggleVisibility }) {
  return (
    <div className="relative z-0 w-full group">
      <input
        type={showPassword ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        placeholder=" "
        required
        minLength={6}
        className="block py-2.5 px-0 w-full text-gray-900 bg-transparent border-b-2 border-gray-300 appearance-none focus:outline-none focus:ring-0 focus:border-indigo-600 peer placeholder-transparent"
        autoComplete="new-password"
      />
      <label
        htmlFor={name}
        className="absolute text-gray-500 duration-300 transform -translate-y-6 scale-75 top-3 left-0 origin-[0] peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-indigo-600"
      >
        {label}
      </label>
      <button
        type="button"
        onClick={toggleVisibility}
        className="absolute right-0 top-1/2 -translate-y-1/2 pr-3 text-gray-600 hover:text-indigo-600 focus:outline-none"
        aria-label={showPassword ? "Hide password" : "Show password"}
      >
        {showPassword ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19.5c-5.523 0-10-4.477-10-10a9.96 9.96 0 012.924-7.19M15.414 15.414a3 3 0 01-4.243-4.243M9.88 9.88A3 3 0 0114.12 14.12M13.875 5.175A10.05 10.05 0 0112 4.5c-5.523 0-10 4.477-10 10a9.96 9.96 0 005.924 8.734" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        )}
      </button>
    </div>
  );
}
