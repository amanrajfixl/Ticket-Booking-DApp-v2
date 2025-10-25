import { useMemo } from "react";
import type { Event } from "@/store/eventStore";
import type { FilterOptions } from "@/components/events/EventFilters";

export function useEventFilters(
  events: Event[],
  searchQuery: string,
  filters: FilterOptions
) {
  const filteredAndSortedEvents = useMemo(() => {
    let filtered = [...events];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (event) =>
          event.metadata?.name?.toLowerCase().includes(query) ||
          event.metadata?.description?.toLowerCase().includes(query) ||
          event.metadata?.location?.toLowerCase().includes(query) ||
          event.metadata?.category?.toLowerCase().includes(query)
      );
    }

    // Status filter
    const now = Date.now();
    if (filters.status !== "all") {
      filtered = filtered.filter((event) => {
        const eventTime = event.eventEndTimestamp * 1000;
        
        switch (filters.status) {
          case "upcoming":
            return eventTime > now && event.isActive;
          case "past":
            return eventTime < now;
          case "active":
            return event.isActive && eventTime > now;
          default:
            return true;
        }
      });
    }

    // Price range filter
    filtered = filtered.filter((event) => {
      if (!event.tiers.length) return true;
      
      const minPrice = Math.min(
        ...event.tiers.map((t) => parseFloat(t.price))
      );
      
      return (
        minPrice >= filters.priceRange[0] && minPrice <= filters.priceRange[1]
      );
    });

    // Sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case "date-asc":
          return a.eventEndTimestamp - b.eventEndTimestamp;
        case "date-desc":
          return b.eventEndTimestamp - a.eventEndTimestamp;
        case "price-asc": {
          const minPriceA = a.tiers.length
            ? Math.min(...a.tiers.map((t) => parseFloat(t.price)))
            : 0;
          const minPriceB = b.tiers.length
            ? Math.min(...b.tiers.map((t) => parseFloat(t.price)))
            : 0;
          return minPriceA - minPriceB;
        }
        case "price-desc": {
          const minPriceA = a.tiers.length
            ? Math.min(...a.tiers.map((t) => parseFloat(t.price)))
            : 0;
          const minPriceB = b.tiers.length
            ? Math.min(...b.tiers.map((t) => parseFloat(t.price)))
            : 0;
          return minPriceB - minPriceA;
        }
        case "name":
          return (a.metadata?.name || "").localeCompare(
            b.metadata?.name || ""
          );
        default:
          return 0;
      }
    });

    return filtered;
  }, [events, searchQuery, filters]);

  return filteredAndSortedEvents;
}
