import { useState } from "react";
import { Calendar, AlertCircle, MapPin } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CancelTicketModal } from "./CancelTicketModal";
import { getIPFSUrl } from "@/lib/pinata";
import type { UserTicket } from "@/store/ticketStore";

interface TicketCardProps {
  ticket: UserTicket;
}

export function TicketCard({ ticket }: TicketCardProps) {
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Debug logging
  console.log("TicketCard - ticket data:", {
    eventName: ticket.eventName,
    eventImageUrl: ticket.eventImageUrl,
    eventLocation: ticket.eventLocation,
    tierName: ticket.tierName,
  });

  const eventDate = ticket.eventDate ? new Date(ticket.eventDate * 1000) : null;
  const cancelDeadline = ticket.cancellationDeadline
    ? new Date(ticket.cancellationDeadline * 1000)
    : null;

  const now = Date.now();
  const canCancelNow =
    ticket.canCancel &&
    cancelDeadline &&
    now < cancelDeadline.getTime() &&
    ticket.quantity > 0;

  const isPastEvent = eventDate && eventDate.getTime() < now;
  const deadlinePassed = cancelDeadline && now >= cancelDeadline.getTime();

  return (
    <>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow">
        {/* Event Image - Smaller 16:9 */}
        <div className="relative w-full h-32 bg-muted">
          {ticket.eventImageUrl ? (
            <img
              src={getIPFSUrl(ticket.eventImageUrl)}
              alt={ticket.eventName || "Event"}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = "none";
                console.error(
                  "Failed to load ticket image:",
                  ticket.eventImageUrl
                );
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-primary/10 to-primary/5">
              <Calendar className="h-8 w-8 text-muted-foreground/30" />
            </div>
          )}
          {isPastEvent && (
            <Badge
              variant="secondary"
              className="absolute top-2 right-2 bg-black/60 text-white border-0"
            >
              Past Event
            </Badge>
          )}
        </div>

        <CardHeader className="pb-3">
          <div className="space-y-2">
            <h3 className="font-bold text-lg line-clamp-2">
              {ticket.eventName || "Event"}
            </h3>

            {/* Tier Badge */}
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-medium">
                {ticket.tierName || `Tier ${ticket.tierId + 1}`}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {ticket.quantity} ticket{ticket.quantity > 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 pb-3">
          {/* Event Date */}
          {eventDate && (
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
              <span>
                {eventDate.toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
                {" at "}
                {eventDate.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          )}

          {/* Location */}
          {ticket.eventLocation && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0" />
              <span className="line-clamp-1">{ticket.eventLocation}</span>
            </div>
          )}

          {/* Price Info */}
          <div className="flex items-center justify-between pt-2 border-t">
            <span className="text-sm text-muted-foreground">Total Paid</span>
            <span className="font-bold text-lg">
              {ticket.purchasePrice} ETH
            </span>
          </div>

          {/* Tier Description */}
          {ticket.tierDescription && (
            <p className="text-xs text-muted-foreground line-clamp-2 pt-1">
              {ticket.tierDescription}
            </p>
          )}

          {/* Cancellation Alert */}
          {canCancelNow && cancelDeadline && (
            <Alert className="border-green-600/30 bg-green-600/10 dark:border-green-500/30 dark:bg-green-500/10">
              <AlertCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              <AlertDescription className="text-xs text-green-800 dark:text-green-300">
                Cancel before {cancelDeadline.toLocaleDateString()} at{" "}
                {cancelDeadline.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                for full refund
              </AlertDescription>
            </Alert>
          )}

          {/* Deadline Passed Alert */}
          {deadlinePassed && !isPastEvent && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                Cancellation deadline has passed
              </AlertDescription>
            </Alert>
          )}
        </CardContent>

        <CardFooter className="flex">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() =>
              window.open(`/event/${ticket.eventAddress}`, "_blank")
            }
          >
            View Event
          </Button>
          {canCancelNow && (
            <Button
              variant="destructive"
              className="flex-1"
              onClick={() => setShowCancelModal(true)}
              disabled={ticket.quantity === 0}
            >
              Cancel Ticket
            </Button>
          )}
        </CardFooter>
      </Card>

      <CancelTicketModal
        open={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        ticket={ticket}
      />
    </>
  );
}
