// Manager Authentication Page - Professional design with YouthVibe color palette
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import useAuthStore from "../store/authStore";

const ManagerAuthPage = ({ mode = "login" }) => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(mode === "login");
  const [showPassword, setShowPassword] = useState(false);

  const {
    registerManager,
    loginManager,
    isLoading,
    error,
    clearError,
    isManager,
  } = useAuthStore();

  // Redirect if already logged in
  useEffect(() => {
    if (isManager()) {
      navigate("/manager/dashboard", { replace: true });
    }
  }, [isManager, navigate]);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    whatsapp: "",
    collegeName: "",
    gender: "male",
  });

  // GSAP Animations
  useGSAP(() => {
    gsap.from(".auth-card", {
      opacity: 0,
      y: 40,
      duration: 0.8,
      ease: "power3.out",
    });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    clearError();
  };

  const validateForm = () => {
    if (!formData.email.trim()) {
      toast.error("Email is required");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error("Please enter a valid email");
      return false;
    }
    if (!formData.password) {
      toast.error("Password is required");
      return false;
    }
    if (formData.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return false;
    }

    if (!isLogin) {
      if (!formData.name.trim()) {
        toast.error("Name is required");
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        toast.error("Passwords do not match");
        return false;
      }
      if (!formData.phone.trim()) {
        toast.error("Phone number is required");
        return false;
      }
      if (!formData.collegeName.trim()) {
        toast.error("College name is required");
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (isLogin) {
      const success = await loginManager(formData.email, formData.password);
      if (success) {
        toast.success("Login successful!");
        navigate("/manager/dashboard", { replace: true });
      } else {
        toast.error(error || "Invalid email or password");
      }
    } else {
      const result = await registerManager({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        whatsapp: formData.whatsapp || formData.phone,
        collegeName: formData.collegeName,
        gender: formData.gender,
      });
      if (result.success) {
        toast.success("Account created successfully!");
        navigate("/manager/dashboard", { replace: true });
      } else {
        toast.error(result.error || "Registration failed");
      }
    }
  };

  const switchMode = (newMode) => {
    setIsLogin(newMode);
    setFormData({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      phone: "",
      whatsapp: "",
      collegeName: "",
      gender: "male",
    });
    clearError();
  };

  return (
    <section className="min-h-screen bg-milk">
      <Toaster position="top-right" />

      {/* Background Pattern */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-light-brown/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-mid-brown/10 rounded-full blur-3xl" />
      </div>

      <div className="relative min-h-screen flex items-center justify-center px-6 py-12">
        <div className="auth-card w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-block">
              <img
                src="/images/yv4.png"
                alt="YouthVibe"
                className="h-14 mx-auto mb-2"
              />
              <p className="text-dark-brown/60 text-sm font-paragraph">
                Manager Portal
              </p>
            </Link>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-dark-brown/5 p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-dark-brown">
                {isLogin ? "Welcome Back" : "Create Account"}
              </h2>
              <p className="text-dark-brown/60 font-paragraph mt-2">
                {isLogin
                  ? "Sign in to manage your teams"
                  : "Register as a team manager"}
              </p>
            </div>

            {/* Mode Toggle */}
            <div className="flex bg-milk rounded-xl p-1 mb-6">
              <button
                type="button"
                onClick={() => switchMode(true)}
                className={`flex-1 py-2.5 px-4 rounded-lg font-bold text-sm transition-all ${
                  isLogin
                    ? "bg-dark-brown text-milk shadow-sm"
                    : "text-dark-brown/60 hover:text-dark-brown"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode(false)}
                className={`flex-1 py-2.5 px-4 rounded-lg font-bold text-sm transition-all ${
                  !isLogin
                    ? "bg-dark-brown text-milk shadow-sm"
                    : "text-dark-brown/60 hover:text-dark-brown"
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name - Only for registration */}
              {!isLogin && (
                <div>
                  <label className="block text-dark-brown font-medium text-sm mb-2">
                    Full Name <span className="text-red">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-3 bg-milk border-2 border-dark-brown/10 rounded-xl text-dark-brown placeholder-dark-brown/40 focus:outline-none focus:border-dark-brown transition-colors"
                  />
                </div>
              )}

              {/* Email */}
              <div>
                <label className="block text-dark-brown font-medium text-sm mb-2">
                  Email Address <span className="text-red">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  className="w-full px-4 py-3 bg-milk border-2 border-dark-brown/10 rounded-xl text-dark-brown placeholder-dark-brown/40 focus:outline-none focus:border-dark-brown transition-colors"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-dark-brown font-medium text-sm mb-2">
                  Password <span className="text-red">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-milk border-2 border-dark-brown/10 rounded-xl text-dark-brown placeholder-dark-brown/40 focus:outline-none focus:border-dark-brown transition-colors pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-brown/40 hover:text-dark-brown transition-colors"
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
                {!isLogin && (
                  <p className="text-dark-brown/40 text-xs mt-1 font-paragraph">
                    Minimum 8 characters
                  </p>
                )}
              </div>

              {/* Confirm Password - Only for registration */}
              {!isLogin && (
                <div>
                  <label className="block text-dark-brown font-medium text-sm mb-2">
                    Confirm Password <span className="text-red">*</span>
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-milk border-2 border-dark-brown/10 rounded-xl text-dark-brown placeholder-dark-brown/40 focus:outline-none focus:border-dark-brown transition-colors"
                  />
                </div>
              )}

              {/* Phone & WhatsApp - Only for registration */}
              {!isLogin && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-dark-brown font-medium text-sm mb-2">
                      Phone <span className="text-red">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 9876543210"
                      className="w-full px-4 py-3 bg-milk border-2 border-dark-brown/10 rounded-xl text-dark-brown placeholder-dark-brown/40 focus:outline-none focus:border-dark-brown transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-dark-brown font-medium text-sm mb-2">
                      WhatsApp
                    </label>
                    <input
                      type="tel"
                      name="whatsapp"
                      value={formData.whatsapp}
                      onChange={handleChange}
                      placeholder="Same as phone"
                      className="w-full px-4 py-3 bg-milk border-2 border-dark-brown/10 rounded-xl text-dark-brown placeholder-dark-brown/40 focus:outline-none focus:border-dark-brown transition-colors"
                    />
                  </div>
                </div>
              )}

              {/* College Name - Only for registration */}
              {!isLogin && (
                <div>
                  <label className="block text-dark-brown font-medium text-sm mb-2">
                    College Name <span className="text-red">*</span>
                  </label>
                  <input
                    type="text"
                    name="collegeName"
                    value={formData.collegeName}
                    onChange={handleChange}
                    placeholder="Enter your college name"
                    className="w-full px-4 py-3 bg-milk border-2 border-dark-brown/10 rounded-xl text-dark-brown placeholder-dark-brown/40 focus:outline-none focus:border-dark-brown transition-colors"
                  />
                </div>
              )}

              {/* Gender - Only for registration */}
              {!isLogin && (
                <div>
                  <label className="block text-dark-brown font-medium text-sm mb-2">
                    Gender <span className="text-red">*</span>
                  </label>
                  <div className="flex gap-3">
                    {["male", "female", "other"].map((g) => (
                      <label
                        key={g}
                        className={`flex-1 py-2.5 px-3 rounded-xl text-center cursor-pointer border-2 transition-all ${
                          formData.gender === g
                            ? "bg-dark-brown text-milk border-dark-brown"
                            : "bg-milk text-dark-brown/60 border-dark-brown/10 hover:border-dark-brown/30"
                        }`}
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={g}
                          checked={formData.gender === g}
                          onChange={handleChange}
                          className="sr-only"
                        />
                        <span className="capitalize text-sm font-medium">
                          {g}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-dark-brown text-milk font-bold rounded-xl hover:bg-mid-brown transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-6 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-milk/30 border-t-milk rounded-full animate-spin" />
                    <span>
                      {isLogin ? "Signing in..." : "Creating account..."}
                    </span>
                  </>
                ) : isLogin ? (
                  "Sign In"
                ) : (
                  "Create Account"
                )}
              </button>
            </form>

            {/* Forgot Password */}
            {isLogin && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  className="text-dark-brown/60 hover:text-dark-brown text-sm font-paragraph transition-colors"
                >
                  Forgot your password?
                </button>
              </div>
            )}
          </div>

          {/* Additional Links */}
          <div className="mt-6 text-center space-y-3">
            <Link
              to="/"
              className="block text-dark-brown/60 hover:text-dark-brown font-paragraph text-sm transition-colors"
            >
              ← Back to Home
            </Link>
            <Link
              to="/admin/login"
              className="block text-dark-brown/40 hover:text-dark-brown/60 font-paragraph text-xs transition-colors"
            >
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ManagerAuthPage;
