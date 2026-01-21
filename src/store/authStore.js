// Auth Store - Manages team leader/manager and admin authentication
import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  sendOtp as apiSendOtp,
  verifyOtp as apiVerifyOtp,
  managerLogin as apiManagerLogin,
  managerRegister as apiManagerRegister,
  getManagerProfile as apiGetManagerProfile,
} from "../services/api";

const useAuthStore = create(
  persist(
    (set, get) => ({
      // Auth state
      isAuthenticated: false,
      user: null,
      token: null,
      otpSent: false,
      otpEmail: "",
      isLoading: false,
      error: null,

      // Set loading state
      setLoading: (isLoading) => set({ isLoading }),

      // Set error
      setError: (error) => set({ error }),

      // Clear error
      clearError: () => set({ error: null }),

      // Set token directly
      setToken: (token) => {
        localStorage.setItem("authToken", token);
        set({ token, isAuthenticated: true });
      },

      // Set user directly
      setUser: (user) => set({ user, isAuthenticated: true }),

      // Manager registration
      registerManager: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiManagerRegister(data);
          if (response.success) {
            localStorage.setItem("authToken", response.token);
            set({
              isAuthenticated: true,
              user: {
                id: response.manager.id,
                email: response.manager.email,
                name: response.manager.name,
                collegeName: response.manager.collegeName,
                type: "manager",
              },
              token: response.token,
              isLoading: false,
              error: null,
            });
            return { success: true, manager: response.manager };
          }
          throw new Error("Registration failed");
        } catch (error) {
          set({
            isLoading: false,
            error: error.message || "Registration failed",
          });
          return { success: false, error: error.message };
        }
      },

      // Manager login
      loginManager: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiManagerLogin(email, password);
          if (response.success) {
            localStorage.setItem("authToken", response.token);
            set({
              isAuthenticated: true,
              user: {
                id: response.manager.id,
                email: response.manager.email,
                name: response.manager.name,
                collegeName: response.manager.collegeName,
                phone: response.manager.phone,
                type: "manager",
              },
              token: response.token,
              isLoading: false,
              error: null,
            });
            return true;
          }
          throw new Error("Login failed");
        } catch (error) {
          set({
            isLoading: false,
            error: error.message || "Invalid email or password",
          });
          return false;
        }
      },

      // Get manager profile
      getManagerProfile: async () => {
        try {
          const response = await apiGetManagerProfile();
          if (response.manager) {
            set((state) => ({
              user: {
                ...state.user,
                ...response.manager,
                type: "manager",
              },
            }));
            return response.manager;
          }
        } catch (error) {
          console.error("Failed to get manager profile:", error);
        }
        return null;
      },

      // Send OTP to email (legacy)
      sendOtp: async (email) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiSendOtp(email);
          if (response.success) {
            set({
              otpSent: true,
              otpEmail: email,
              isLoading: false,
              error: null,
            });
            return true;
          }
          throw new Error("Failed to send OTP");
        } catch (error) {
          set({
            isLoading: false,
            error: error.message || "Failed to send OTP",
          });
          return false;
        }
      },

      // Verify OTP and authenticate (legacy)
      verifyOtp: async (email, otp) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiVerifyOtp(email, otp);
          if (response.success) {
            localStorage.setItem("authToken", response.token);
            set({
              isAuthenticated: true,
              user: {
                email: response.email,
                type: "user",
                registrations: response.registrations,
              },
              token: response.token,
              otpSent: false,
              otpEmail: "",
              isLoading: false,
              error: null,
            });
            return true;
          }
          throw new Error("Invalid OTP");
        } catch (error) {
          set({
            isLoading: false,
            error: error.message || "OTP verification failed",
          });
          return false;
        }
      },

      // Reset OTP flow
      resetOtpFlow: () =>
        set({
          otpSent: false,
          otpEmail: "",
          error: null,
        }),

      // Logout
      logout: () => {
        localStorage.removeItem("authToken");
        set({
          isAuthenticated: false,
          user: null,
          token: null,
          otpSent: false,
          otpEmail: "",
          error: null,
        });
      },

      // Check if user is a manager
      isManager: () => {
        const { user } = get();
        return user?.type === "manager";
      },

      // Check if session is valid
      isSessionValid: () => {
        const { isAuthenticated, token } = get();
        if (!isAuthenticated || !token) return false;
        // In production, you'd check token expiry
        return true;
      },
    }),
    {
      name: "youthvibe-auth",
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        token: state.token,
      }),
    },
  ),
);

export default useAuthStore;
