import { Link } from "react-router-dom";
import { Calendar, MapPin, Users, Clock } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Event } from "@/store/eventStore";
import { getIPFSUrl } from "@/lib/pinata";

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const eventDate = new Date(event.eventEndTimestamp * 1000);
  const isUpcoming = eventDate.getTime() > Date.now();
  const isPast = eventDate.getTime() < Date.now();

  const minPrice = event.tiers.length > 0
    ? Math.min(...event.tiers.map((t) => parseFloat(t.price)))
    : 0;

  const totalSupply = event.tiers.reduce((sum, tier) => sum + Number(tier.maxSupply || 0), 0);
  const totalMinted = event.tiers.reduce((sum, tier) => sum + Number(tier.minted || 0), 0);
  const totalLocked = event.tiers.reduce((sum, tier) => sum + Number(tier.locked || 0), 0);
  const availableTickets = totalSupply - totalMinted - totalLocked;

  return (
    <Card className="overflow-hidden  hover:shadow-lg transition-shadow h-full flex flex-col">
      <CardHeader className="p-0">
        <div className="relative h-40 bg-linear-to-br from-primary/20 to-primary/5">
          {event.metadata?.imageUrl && (
            <img
              src={getIPFSUrl(event.metadata.imageUrl)}
              alt={event.metadata.name}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute top-3 right-3">
            <Badge variant={isUpcoming ? "default" : isPast ? "secondary" : "outline"}>
              {isUpcoming ? "Upcoming" : isPast ? "Past" : "Live"}
            </Badge>
          </div>
          {!event.isActive && (
            <div className="absolute top-3 left-3">
              <Badge variant="destructive">Cancelled</Badge>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-3 space-y-2 flex-1">
        <div>
          <h3 className="font-semibold text-base line-clamp-1">
            {event.metadata?.name || "Unnamed Event"}
          </h3>
          <p className="text-xs text-muted-foreground line-clamp-1 mt-1">
            {event.metadata?.description || "No description"}
          </p>
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>{eventDate.toLocaleDateString()}</span>
            <Clock className="h-3.5 w-3.5 ml-1" />
            <span>{eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>

          {event.metadata?.location && (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              <span className="line-clamp-1">{event.metadata.location}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            <span>
              {availableTickets} / {totalSupply} available
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <div>
            <p className="text-[10px] text-muted-foreground">From</p>
            <p className="text-sm font-bold">{minPrice.toFixed(3)} ETH</p>
          </div>
          <Badge variant="outline" className="text-xs">{event.tiers.length} Tiers</Badge>
        </div>
      </CardContent>

      <CardFooter className="p-3 pt-0">
        <Button asChild className="w-full h-8 text-sm">
          <Link to={`/event/${event.contractAddress}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
