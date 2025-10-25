import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { fetchFromIPFS, getIPFSUrl } from "@/lib/pinata";
import type { EventMetadata } from "@/store/eventStore";
import type { Address } from "viem";

interface EventHeaderProps {
  eventAddress: Address;
  metadataUri: string;
  isActive: boolean;
  eventEndTimestamp: number;
}

export function EventHeader({
  metadataUri,
  isActive,
  eventEndTimestamp,
}: EventHeaderProps) {
  const [metadata, setMetadata] = useState<EventMetadata | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (metadataUri) {
      fetchFromIPFS<EventMetadata>(metadataUri)
        .then(setMetadata)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [metadataUri]);

  const eventDate = new Date(eventEndTimestamp * 1000);
  const isUpcoming = eventDate.getTime() > Date.now();
  const isPast = eventDate.getTime() < Date.now();

  return (
    <div className="relative">
      {/* Banner Image - 16:9 Aspect Ratio */}
      <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5">
        {metadata?.imageUrl && (
          <img
            src={getIPFSUrl(metadata.imageUrl)}
            alt={metadata.name}
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Status Badges */}
        <div className="absolute top-4 right-4 flex gap-2">
          <Badge variant={isUpcoming ? "default" : isPast ? "secondary" : "outline"}>
            {isUpcoming ? "Upcoming" : isPast ? "Past" : "Live"}
          </Badge>
          {!isActive && <Badge variant="destructive">Cancelled</Badge>}
        </div>

        {/* Event Title */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            {metadata?.name || "Loading..."}
          </h1>
          {metadata?.category && (
            <Badge variant="secondary" className="bg-white/20 text-white">
              {metadata.category}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
