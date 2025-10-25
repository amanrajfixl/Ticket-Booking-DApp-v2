import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface EventTier {
  tierId: number;
  name: string;
  price: string; // in ETH
  maxSupply: number;
  minted: number;
  locked: number;
  description?: string;
}

export interface EventMetadata {
  name: string;
  description: string;
  location: string;
  category: string;
  imageUrl: string;
  bannerUrl?: string;
  tags?: string[];
  organizer: {
    name: string;
    address: string;
  };
}

export interface Event {
  contractAddress: string;
  creator: string;
  eventEndTimestamp: number;
  cancellationDeadline: number;
  metadataUri: string;
  metadata?: EventMetadata;
  tiers: EventTier[];
  isActive: boolean;
  tierCount: number;
  createdAt?: number;
}

interface EventState {
  events: Event[];
  myEvents: Event[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  addEvent: (event: Event) => void;
  setEvents: (events: Event[]) => void;
  setMyEvents: (events: Event[]) => void;
  updateEvent: (contractAddress: string, updates: Partial<Event>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearEvents: () => void;
}

export const useEventStore = create<EventState>()(
  persist(
    (set) => ({
      events: [],
      myEvents: [],
      isLoading: false,
      error: null,

      addEvent: (event) =>
        set((state) => ({
          events: [event, ...state.events],
        })),

      setEvents: (events) => set({ events }),

      setMyEvents: (events) => set({ myEvents: events }),

      updateEvent: (contractAddress, updates) =>
        set((state) => ({
          events: state.events.map((event) =>
            event.contractAddress === contractAddress
              ? { ...event, ...updates }
              : event
          ),
          myEvents: state.myEvents.map((event) =>
            event.contractAddress === contractAddress
              ? { ...event, ...updates }
              : event
          ),
        })),

      setLoading: (loading) => set({ isLoading: loading }),

      setError: (error) => set({ error }),

      clearEvents: () => set({ events: [], myEvents: [] }),
    }),
    {
      name: "event-storage",
      partialize: (state) => ({
        events: state.events,
        myEvents: state.myEvents,
      }),
    }
  )
);
