import { create } from "zustand";
import { toast } from "sonner";
import api from "@/lib/api";

interface SocialLinks {
  twitter?: string;
  linkedin?: string;
  website?: string;
}

interface Event {
  _id: string;
  name: string;
  date: string;
  location?: string;
}

export interface Profile {
  id: string;
  walletAddress: string;
  username: string;
  email?: string;
  bio?: string;
  avatar?: string;
  role: "attendee" | "organizer" | "admin";
  isVerified: boolean;
  socialLinks?: SocialLinks;
  eventsAttended?: Event[];
  eventsOrganized?: Event[];
}

interface ProfileState {
  profile: Profile | null;
  isLoading: boolean;
  error: string | null;
  fetchProfile: (identifier: string) => Promise<void>;
  clearProfile: () => void;
}

export const useProfileStore = create<ProfileState>((set) => ({
  profile: null,
  isLoading: false,
  error: null,

  fetchProfile: async (identifier: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/users/profile/${identifier}`);
      set({ profile: response.data.data, isLoading: false });
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Failed to fetch profile";
      set({ error: errorMessage, isLoading: false, profile: null });
      toast.error(errorMessage);
    }
  },

  clearProfile: () => {
    set({ profile: null, error: null, isLoading: false });
  },
}));
