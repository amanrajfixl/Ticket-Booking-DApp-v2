import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface UserTicket {
  tokenId: string; // Can be base tier or auction-derived
  eventAddress: string;
  tierId: number;
  quantity: number;
  purchasePrice: string; // in ETH
  purchaseDate: number;
  eventName?: string;
  eventDate?: number;
  eventLocation?: string;
  eventImageUrl?: string;
  tierName?: string;
  tierDescription?: string;
  canCancel: boolean;
  cancellationDeadline?: number;
}

interface TicketState {
  tickets: UserTicket[];
  isLoading: boolean;

  // Actions
  addTicket: (ticket: UserTicket) => void;
  removeTicket: (
    eventAddress: string,
    tokenId: string,
    quantity: number
  ) => void;
  setTickets: (tickets: UserTicket[]) => void;
  updateTicket: (
    eventAddress: string,
    tokenId: string,
    updates: Partial<UserTicket>
  ) => void;
  setLoading: (loading: boolean) => void;
  clearTickets: () => void;
}

export const useTicketStore = create<TicketState>()(
  persist(
    (set) => ({
      tickets: [],
      isLoading: false,

      addTicket: (ticket) =>
        set((state) => ({
          tickets: [ticket, ...state.tickets],
        })),

      removeTicket: (eventAddress, tokenId, quantity) =>
        set((state) => ({
          tickets: state.tickets
            .map((t) => {
              if (t.eventAddress === eventAddress && t.tokenId === tokenId) {
                const newQty = t.quantity - quantity;
                return newQty > 0 ? { ...t, quantity: newQty } : null;
              }
              return t;
            })
            .filter((t) => t !== null) as UserTicket[],
        })),

      setTickets: (tickets) => set({ tickets }),

      updateTicket: (eventAddress, tokenId, updates) =>
        set((state) => ({
          tickets: state.tickets.map((t) =>
            t.eventAddress === eventAddress && t.tokenId === tokenId
              ? { ...t, ...updates }
              : t
          ),
        })),

      setLoading: (loading) => set({ isLoading: loading }),

      clearTickets: () => set({ tickets: [] }),
    }),
    {
      name: "ticket-storage",
      partialize: (state) => ({
        tickets: state.tickets,
      }),
    }
  )
);
