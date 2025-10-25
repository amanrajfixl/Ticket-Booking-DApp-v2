import { Card } from "@/components/ui/card";
import type { Profile } from "@/store/profileStore";

interface EventListProps {
  events: Profile["eventsAttended"] | Profile["eventsOrganized"];
  title: string;
  emptyMessage: string;
}

export default function EventList({
  events,
  title,
  emptyMessage,
}: EventListProps) {
  return (
    <Card className="p-6 ">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      {events && events.length > 0 ? (
        <div className="space-y-3">
          {events.map((event) => (
            <div key={event._id} className="p-4 border rounded-lg">
              <p className="font-medium">{event.name}</p>
              <p className="text-sm text-muted-foreground">
                {new Date(event.date).toLocaleDateString()}
              </p>
              {event.location && (
                <p className="text-sm text-muted-foreground">
                  {event.location}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">{emptyMessage}</p>
      )}
    </Card>
  );
}
