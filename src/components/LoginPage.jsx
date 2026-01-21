// Login Page Component - OTP-based authentication for team leaders & Password for admins
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import useAuthStore from "../store/authStore";
import { adminLogin } from "../services/api";

const LoginPage = ({ isAdmin = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const from =
    location.state?.from?.pathname || (isAdmin ? "/admin" : "/dashboard");

  const {
    otpSent,
    otpEmail,
    isLoading,
    error,
    sendOtp,
    verifyOtp,
    resetOtpFlow,
    clearError,
    setUser,
    setToken,
  } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle admin login
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please enter email and password");
      return;
    }

    setLoading(true);
    try {
      const response = await adminLogin(email, password);
      if (response.success) {
        setToken(response.token);
        setUser({ ...response.admin, type: "admin" });
        toast.success("Login successful!");
        navigate("/admin", { replace: true });
      }
    } catch (err) {
      toast.error(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  // Handle email submit
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email");
      return;
    }

    const success = await sendOtp(email);
    if (success) {
      toast.success("OTP sent to your email!");
    } else {
      toast.error(error || "Failed to send OTP");
    }
  };

  // Handle OTP verification
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    if (!otp.trim()) {
      toast.error("Please enter the OTP");
      return;
    }

    const success = await verifyOtp(otpEmail, otp);
    if (success) {
      toast.success("Login successful!");
      navigate(from, { replace: true });
    } else {
      toast.error(error || "Invalid OTP");
    }
  };

  // Handle OTP input change - only allow numbers
  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    setOtp(value);
    clearError();
  };

  // Handle back to email
  const handleBack = () => {
    resetOtpFlow();
    setOtp("");
  };

  return (
    <div className="min-h-screen bg-main-bg flex items-center justify-center px-4">
      <Toaster position="top-center" />

      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-20 w-72 h-72 bg-light-brown/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-mid-brown/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <img
              src="/images/yv.png"
              alt="YouthVibe"
              className="h-16 mx-auto mb-4"
            />
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-milk uppercase tracking-tight">
            {isAdmin ? "Admin Login" : "Team Leader Login"}
          </h1>
          <p className="text-milk/60 mt-2">
            {isAdmin ? "Access admin dashboard" : "Access your team dashboard"}
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-dark-brown/30 border border-milk/10 rounded-2xl p-6 md:p-8 backdrop-blur-sm">
          {isAdmin ? (
            // Admin Login Form (Email + Password)
            <form onSubmit={handleAdminLogin} className="space-y-6">
              <div>
                <label className="block text-milk/80 text-sm font-bold uppercase tracking-wide mb-2">
                  Admin Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  className="w-full px-4 py-3 bg-main-bg/50 border border-milk/20 rounded-xl text-milk placeholder:text-milk/40 focus:outline-none focus:ring-2 focus:ring-light-brown/50 transition-all"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-milk/80 text-sm font-bold uppercase tracking-wide mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-4 py-3 bg-main-bg/50 border border-milk/20 rounded-xl text-milk placeholder:text-milk/40 focus:outline-none focus:ring-2 focus:ring-light-brown/50 transition-all"
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading || !email.trim() || !password.trim()}
                className="w-full py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase tracking-wide rounded-xl hover:shadow-lg hover:shadow-light-brown/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Logging in...
                  </>
                ) : (
                  "Login"
                )}
              </button>
            </form>
          ) : !otpSent ? (
            // Email Form
            <form onSubmit={handleEmailSubmit} className="space-y-6">
              <div>
                <label className="block text-milk/80 text-sm font-bold uppercase tracking-wide mb-2">
                  Registered Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError();
                  }}
                  placeholder="Enter your registered email"
                  className="w-full px-4 py-3 bg-main-bg/50 border border-milk/20 rounded-xl text-milk placeholder:text-milk/40 focus:outline-none focus:ring-2 focus:ring-light-brown/50 transition-all"
                  disabled={isLoading}
                />
                <p className="text-milk/50 text-xs mt-2">
                  Enter the email you used during registration
                </p>
              </div>

              {error && (
                <div className="text-red text-sm bg-red/10 border border-red/20 rounded-lg px-4 py-3">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || !email.trim()}
                className="w-full py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase tracking-wide rounded-xl hover:shadow-lg hover:shadow-light-brown/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Sending OTP...
                  </>
                ) : (
                  "Send OTP"
                )}
              </button>
            </form>
          ) : (
            // OTP Verification Form
            <form onSubmit={handleOtpSubmit} className="space-y-6">
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-light-brown/10 rounded-full mb-4">
                  <svg
                    className="w-8 h-8 text-light-brown"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <p className="text-milk/80 text-sm">
                  We sent a 6-digit code to
                </p>
                <p className="text-light-brown font-medium">{otpEmail}</p>
              </div>

              <div>
                <label className="block text-milk/80 text-sm font-bold uppercase tracking-wide mb-2">
                  Enter OTP
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={handleOtpChange}
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  className="w-full px-4 py-4 bg-main-bg/50 border border-milk/20 rounded-xl text-milk text-center text-2xl tracking-[0.5em] font-mono placeholder:text-milk/40 placeholder:text-base placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-light-brown/50 transition-all"
                  disabled={isLoading}
                  autoFocus
                />
              </div>

              {error && (
                <div className="text-red text-sm bg-red/10 border border-red/20 rounded-lg px-4 py-3">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || otp.length !== 6}
                className="w-full py-3 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase tracking-wide rounded-xl hover:shadow-lg hover:shadow-light-brown/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Verifying...
                  </>
                ) : (
                  "Verify & Login"
                )}
              </button>

              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={handleBack}
                  className="text-milk/60 hover:text-milk transition-colors"
                  disabled={isLoading}
                >
                  ← Change Email
                </button>
                <button
                  type="button"
                  onClick={() => sendOtp(otpEmail)}
                  className="text-light-brown hover:text-light-brown/80 transition-colors"
                  disabled={isLoading}
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          {/* Demo Note */}
          <div className="mt-6 pt-6 border-t border-milk/10">
            <p className="text-milk/50 text-xs text-center">
              <span className="text-light-brown">Demo Mode:</span> Enter any
              email and use any 6-digit code to login
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link
            to="/"
            className="text-milk/60 hover:text-milk text-sm transition-colors"
          >
            ← Back to Home
          </Link>
        </div>

        {/* Register Link */}
        <div className="text-center mt-4">
          <p className="text-milk/60 text-sm">
            Don't have a team?{" "}
            <Link to="/register" className="text-light-brown hover:underline">
              Register Now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
