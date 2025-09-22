import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function ProfileImageUpload({ image, onChange, onRemove }) {
  const fileInputRef = useRef(null);
  return (
    <div className="flex flex-col items-center mb-8 space-y-2">
      <label
        htmlFor="profile-upload"
        className="cursor-pointer w-28 h-28 rounded-full overflow-hidden bg-indigo-100 flex items-center justify-center border-4 border-indigo-300 hover:border-indigo-600 transition relative"
        title="Upload profile image"
      >
        {image ? (
          <img src={image} alt="Profile" className="w-full h-full object-cover" />
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 text-indigo-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A12.042 12.042 0 0112 15c2.761 0 5.288.917 7.121 2.436M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        )}
        <input id="profile-upload" type="file" accept="image/*" className="hidden" onChange={onChange} ref={fileInputRef} />
      </label>
      {image && (
        <div className="flex space-x-4">
          <button type="button" onClick={() => fileInputRef.current.click()} className="px-4 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition">
            Edit
          </button>
          <button type="button" onClick={onRemove} className="px-4 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition">
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

function FloatingInput({ label, name, value, onChange, type = "text", required = false }) {
  return (
    <div className="relative z-0 w-full group">
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder=" "
        required={required}
        autoComplete={type === "email" ? "email" : "off"}
        className="block py-2.5 px-0 w-full text-gray-900 bg-transparent border-b-2 border-gray-300 appearance-none focus:outline-none focus:ring-0 peer focus:border-indigo-600"
      />
      <label
        htmlFor={name}
        className="absolute left-0 top-3 text-gray-500 duration-300 transform -translate-y-6 scale-75 origin-[0] peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-indigo-600"
      >
        {label}
      </label>
    </div>
  );
}

function PasswordInput({ label, name, value, onChange, onKeyDown, showPassword, toggleVisibility }) {
  return (
    <div className="relative z-0 w-full group">
      <input
        type={showPassword ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder=" "
        required
        minLength={6}
        autoComplete="new-password"
        className="block py-2.5 px-0 w-full text-gray-900 bg-transparent border-b-2 border-gray-300 appearance-none focus:outline-none focus:ring-0 peer focus:border-indigo-600"
      />
      <label
        htmlFor={name}
        className="absolute left-0 top-3 text-gray-500 duration-300 transform -translate-y-6 scale-75 origin-[0] peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-indigo-600"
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
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13.875 18.825A10.05 10.05 0 0112 19.5c-5.523 0-10-4.477-10-10a9.96 9.96 0 012.924-7.19M15.414 15.414a3 3 0 01-4.243-4.243M9.88 9.88A3 3 0 0114.12 14.12M13.875 5.175A10.05 10.05 0 0112 4.5c-5.523 0-10 4.477-10 10a9.96 9.96 0 005.924 8.734"
            />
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

function EmailVerificationStep({ form, handleChange, handleVerify, error, message, setMessage, setError, resendVerificationCodeApi, setForm }) {
  const [timeLeft, setTimeLeft] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [loadingResend, setLoadingResend] = useState(false);

  useEffect(() => {
    if (timeLeft === 0) {
      setCanResend(true);
      return;
    }
    setCanResend(false);
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  useEffect(() => () => setTimeLeft(30), []);

  const handleResendClick = async () => {
    if (!canResend || loadingResend) return;

    setError("");
    setMessage("");
    setLoadingResend(true);

    try {
      await resendVerificationCodeApi(form.email);
      toast.success("Verification code resent successfully");
      setMessage("A new verification code has been sent to your email.");
      setForm((prev) => ({ ...prev, verificationCode: "" })); // Reset code input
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
      <h2 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">Verify Your Email</h2>
      {message && <p className="text-gray-700 mb-4 text-center">{message}</p>}
      <form onSubmit={handleVerify} noValidate>
        <input
          type="text"
          name="verificationCode"
          value={form.verificationCode}
          onChange={handleChange}
          placeholder="Verification Code"
          required
          autoComplete="off"
          className="block py-2.5 px-0 w-full rounded-xl text-gray-900 bg-gray-100 placeholder-gray-400 placeholder-opacity-70 focus:outline-none focus:ring-2 focus:ring-indigo-600 mb-4"
        />
        {error && <p className="text-red-600 font-semibold text-center">{error}</p>}
        <button
          type="submit"
          className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-xl text-white font-bold text-lg transition mb-4"
        >
          Verify
        </button>
      </form>
      <div className="text-center text-indigo-600 select-none">
        {canResend ? (
          <button
            onClick={handleResendClick}
            disabled={loadingResend}
            className={`underline hover:text-indigo-800 ${
              loadingResend ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {loadingResend ? "Resending..." : "Resend it"}
          </button>
        ) : (
          <span className="text-gray-500 cursor-default select-none">Resend in {timeLeft}s</span>
        )}
      </div>
    </>
  );
}

export default function FreelancerSignup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullname: "",
    email: "",
    password: "",
    confirmPassword: "",
    skills: "",
    bio: "",
    verificationCode: "",
    profile_picture: "",
  });

  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);

  const bioRef = useRef(null);

  useEffect(() => {
    if (bioRef.current) {
      bioRef.current.style.height = "auto";
      bioRef.current.style.height = bioRef.current.scrollHeight + "px";
    }
  }, [form.bio]);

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
      setForm((prev) => ({ ...prev, profile_picture: reader.result }));
      setImageLoading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleImageRemove = () => {
    setForm((prev) => ({ ...prev, profile_picture: "" }));
  };

  const preventLeadingSpace = (e) => {
    if (e.target.selectionStart === 0 && e.key === " ") e.preventDefault();
  };

  async function resendVerificationCodeApi(email) {
    const res = await fetch("http://localhost:5000/api/freelancer/resend-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.message || "Failed to resend code");
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (imageLoading) {
      setError("Image is still loading. Please wait.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      toast.error("Passwords do not match");
      return;
    }
    const skillsArray = form.skills.split(",").map((s) => s.trim()).filter(Boolean);

    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/freelancer/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullname: form.fullname,
          email: form.email,
          password: form.password,
          bio: form.bio,
          skills: skillsArray,
          profile_picture: form.profile_picture,
        }),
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
      const res = await fetch("http://localhost:5000/api/freelancer/verify", {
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
      toast.success("Signup successful!");
      setStep(3);
      setTimeout(() => navigate("/login"), 3000);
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
        style={{ background: "linear-gradient(135deg, #f7fafc, #edf2f7)" }}
      >
        <div className="bg-white rounded-3xl p-10 max-w-md w-full shadow-xl">
          {step === 1 && (
            <>
              <h2 className="text-4xl font-extrabold mb-8 text-center text-gray-900">Freelancer Signup</h2>
              <ProfileImageUpload image={form.profile_picture} onChange={handleImageChange} onRemove={handleImageRemove} />
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <FloatingInput label="Full Name" name="fullname" value={form.fullname} onChange={handleChange} required />
                <FloatingInput label="Skills (comma separated)" name="skills" value={form.skills} onChange={handleChange} required />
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
                <FloatingInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
                <PasswordInput
                  label="Password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  onKeyDown={preventLeadingSpace}
                  showPassword={showPassword}
                  toggleVisibility={() => setShowPassword(!showPassword)}
                />
                <PasswordInput
                  label="Confirm Password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  onKeyDown={preventLeadingSpace}
                  showPassword={showConfirmPassword}
                  toggleVisibility={() => setShowConfirmPassword(!showConfirmPassword)}
                />
                {error && <p className="text-red-600 font-semibold text-center">{error}</p>}
                {message && <p className="text-green-600 font-semibold text-center">{message}</p>}
                <button
                  type="submit"
                  disabled={loading || imageLoading}
                  className={`w-full bg-indigo-600 hover:bg-indigo-700 py-3 rounded-xl text-white font-bold transition ${
                    loading || imageLoading ? "opacity-60 cursor-not-allowed" : ""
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
              setForm={setForm}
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
