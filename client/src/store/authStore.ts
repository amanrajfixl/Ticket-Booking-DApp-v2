import { create } from "zustand";
import { persist } from "zustand/middleware";
import { BrowserProvider } from "ethers";
import { toast } from "sonner";
import api from "@/lib/api";

interface User {
  id: string;
  walletAddress: string;
  username: string;
  email?: string;
  bio?: string;
  avatar?: string;
  role: "attendee" | "organizer" | "admin";
  isVerified: boolean;
  socialLinks?: {
    twitter?: string;
    linkedin?: string;
    website?: string;
  };
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authenticateWallet: (walletAddress: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  fetchMe: () => Promise<void>;
  setIsAuthenticated: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      authenticateWallet: async (walletAddress: string) => {
        try {
          set({ isLoading: true });

          if (!window.ethereum) {
            toast.error("Please install MetaMask");
            set({ isLoading: false });
            throw new Error("Please install MetaMask");
          }

          toast.loading("Requesting signature...", { id: "auth" });

          // Get nonce
          const { data: nonceData } = await api.post("/auth/nonce", {
            walletAddress,
          });

          // Sign message
          const provider = new BrowserProvider(window.ethereum);
          const signer = await provider.getSigner();

          let signature;
          try {
            signature = await signer.signMessage(nonceData.data.message);
          } catch (signError: any) {
            // Handle user rejection
            if (
              signError.code === "ACTION_REJECTED" ||
              signError.code === 4001
            ) {
              toast.error("User rejected the request", { id: "auth" });
              set({ isLoading: false });
              throw new Error("User rejected the request");
            }
            throw signError;
          }

          toast.loading("Verifying signature...", { id: "auth" });

          // Verify signature
          const { data: authData } = await api.post("/auth/verify", {
            walletAddress,
            signature,
          });

          set({
            user: authData.data.user,
            token: authData.data.token,
            isAuthenticated: true,
            isLoading: false,
          });

          toast.success(`Welcome ${authData.data.user.username || "back"}!`, {
            id: "auth",
          });
        } catch (error: any) {
          console.error("Wallet authentication error:", error);
          set({ isLoading: false });

          // Don't show error toast if already shown
          if (error.message !== "User rejected the request") {
            const errorMessage =
              error.response?.data?.message ||
              error.message ||
              "Authentication failed";
            toast.error(errorMessage, { id: "auth" });
          }

          throw error;
        }
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        toast.success("Logged out successfully");
      },

      updateProfile: async (data: Partial<User>) => {
        try {
          toast.loading("Updating profile...", { id: "profile" });

          const response = await api.put("/users/profile", data);

          set({ user: response.data.data });
          toast.success("Profile updated successfully", { id: "profile" });
        } catch (error: any) {
          console.error("Update profile error:", error);
          const errorMessage =
            error.response?.data?.message ||
            error.message ||
            "Failed to update profile";
          toast.error(errorMessage, { id: "profile" });
          throw error;
        }
      },

      fetchMe: async () => {
        try {
          const token = get().token;
          if (!token) {
            set({ user: null, isAuthenticated: false });
            return;
          }

          const response = await api.get("/auth/me");

          set({ user: response.data.data, isAuthenticated: true });
        } catch (error: any) {
          console.error("Fetch me error:", error);
          // Clear auth on 401 errors
          if (error.response?.status === 401) {
            set({ user: null, token: null, isAuthenticated: false });
          }
        }
      },

      setIsAuthenticated: (value: boolean) => {
        set({ isAuthenticated: value });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
