import { Calendar, Clock, MapPin, User, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Address } from "viem";

interface EventInfoProps {
  creator: Address;
  eventEndTimestamp: number;
  cancellationDeadline: number;
  isActive: boolean;
}

export function EventInfo({
  creator,
  eventEndTimestamp,
  cancellationDeadline,
  isActive,
}: EventInfoProps) {
  const eventDate = new Date(eventEndTimestamp * 1000);
  const cancelDate = new Date(cancellationDeadline * 1000);
  const now = Date.now();

  const canCancel = isActive && now < cancellationDeadline * 1000;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Event Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm font-medium">Event Date</p>
              <p className="text-sm text-muted-foreground">
                {eventDate.toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm font-medium">Event Time</p>
              <p className="text-sm text-muted-foreground">
                {eventDate.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <User className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm font-medium">Organizer</p>
              <p className="text-xs text-muted-foreground font-mono">
                {creator.slice(0, 6)}...{creator.slice(-4)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Cancellation Policy</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm font-medium">Cancellation Deadline</p>
              <p className="text-sm text-muted-foreground">
                {cancelDate.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}{" "}
                at{" "}
                {cancelDate.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>

          {canCancel ? (
            <Alert>
              <AlertDescription className="text-sm">
                You can cancel your tickets and receive a full refund until the
                cancellation deadline.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert variant="destructive">
              <AlertDescription className="text-sm">
                Cancellation deadline has passed. Tickets are non-refundable.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
