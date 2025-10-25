import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EventList } from "@/components/events/EventList";
import {
  EventFilters,
  type FilterOptions,
} from "@/components/events/EventFilters";
import { EventPagination } from "@/components/events/EventPagination";
import { useAuthStore } from "@/store/authStore";
import { useAccount } from "wagmi";
import { useGetEvents } from "@/hooks/useEventFactory";
import { useLoadEvents } from "@/hooks/useLoadEvents";
import { useEventStore } from "@/store/eventStore";
import { useEventFilters } from "@/hooks/useEventFilters";

const EVENTS_PER_PAGE = 20;

const DEFAULT_FILTERS: FilterOptions = {
  status: "all",
  sortBy: "date-desc",
  priceRange: [0, 10],
};

export default function Events() {
  const { user } = useAuthStore();
  const { isConnected } = useAccount();
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterOptions>(DEFAULT_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);

  const canCreateEvent =
    isConnected && (user?.role === "organizer" || user?.role === "admin");

  // Load events from blockchain
  const { events: eventAddresses, isLoading: isLoadingAddresses } =
    useGetEvents();
  const { events: loadedEvents, isLoading: isLoadingDetails } =
    useLoadEvents(eventAddresses);
  const { events, setEvents } = useEventStore();

  // Update store when events are loaded
  useEffect(() => {
    if (loadedEvents.length > 0) {
      setEvents(loadedEvents);
    }
  }, [loadedEvents, setEvents]);

  // Apply filters and search
  const filteredEvents = useEventFilters(events, searchQuery, filters);

  // Pagination
  const totalPages = Math.ceil(filteredEvents.length / EVENTS_PER_PAGE);
  const paginatedEvents = useMemo(() => {
    const startIndex = (currentPage - 1) * EVENTS_PER_PAGE;
    const endIndex = startIndex + EVENTS_PER_PAGE;
    return filteredEvents.slice(startIndex, endIndex);
  }, [filteredEvents, currentPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filters]);

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchQuery("");
  };

  const isLoading = isLoadingAddresses || isLoadingDetails;

  return (
    <div className="min-h-screen pt-24 pb-12 sm:px-20">
      <div className="container px-4 md:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Discover Events</h1>
            <p className="text-muted-foreground mt-2">
              Browse blockchain-powered events and secure your tickets
            </p>
          </div>

          {canCreateEvent && (
            <Button asChild>
              <Link to="/create-event">
                <Plus className="h-4 w-4 mr-2" />
                Create Event
              </Link>
            </Button>
          )}
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search events by name, location, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <EventFilters
            filters={filters}
            onFiltersChange={setFilters}
            onReset={handleResetFilters}
          />
        </div>

        {/* Results count */}
        {!isLoading && (
          <div className="mb-4 text-sm text-muted-foreground">
            Showing {paginatedEvents.length} of {filteredEvents.length} events
            {filteredEvents.length !== events.length && (
              <span> (filtered from {events.length} total)</span>
            )}
          </div>
        )}

        {/* Event List */}
        <EventList events={paginatedEvents} isLoading={isLoading} />

        {/* Pagination */}
        {!isLoading && filteredEvents.length > EVENTS_PER_PAGE && (
          <EventPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </div>
    </div>
  );
}
