import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { EventCard } from "./EventCard";
import { useGetEvents } from "@/hooks/useEventFactory";
import { useLoadEvents } from "@/hooks/useLoadEvents";
import { useEventStore } from "@/store/eventStore";

export function EventList() {
  const { events: eventAddresses, isLoading: isLoadingAddresses } =
    useGetEvents();
  const { events: loadedEvents, isLoading: isLoadingDetails } =
    useLoadEvents(eventAddresses);
  const { events, setEvents } = useEventStore();

  useEffect(() => {
    if (loadedEvents.length > 0) {
      setEvents(loadedEvents);
    }
  }, [loadedEvents, setEvents]);

  const isLoading = isLoadingAddresses || isLoadingDetails;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (events.length === 0 && !isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No events found</p>
        <p className="text-sm text-muted-foreground mt-2">
          Be the first to create an event!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {events.map((event) => (
        <EventCard key={event.contractAddress} event={event} />
      ))}
    </div>
  );
}
