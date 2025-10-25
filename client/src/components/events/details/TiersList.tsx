import { useState, useEffect } from "react";
import { TierCard } from "./TierCard";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { Address } from "viem";
import type { TierData } from "@/hooks/useEventContract";
import { fetchFromIPFS } from "@/lib/pinata";
import type { EventMetadata } from "@/store/eventStore";

interface TiersListProps {
  eventAddress: Address;
  tiers: (TierData & { tierId: number })[];
  isActive: boolean;
  eventEndTimestamp: number;
  metadataUri?: string;
  cancellationDeadline?: number;
}

export function TiersList({
  eventAddress,
  tiers,
  isActive,
  eventEndTimestamp,
  metadataUri,
  cancellationDeadline,
}: TiersListProps) {
  const [metadata, setMetadata] = useState<EventMetadata | null>(null);
  const canPurchase = isActive && Date.now() < eventEndTimestamp * 1000;

  useEffect(() => {
    if (metadataUri) {
      fetchFromIPFS<EventMetadata>(metadataUri)
        .then(setMetadata)
        .catch(console.error);
    }
  }, [metadataUri]);

  console.log("TiersList - tiers:", tiers);
  console.log("TiersList - metadata:", metadata);

  return (
    <Card className=" card-glass-border">
      <CardHeader>
        <CardTitle>Available Tickets</CardTitle>
        <CardDescription>
          {canPurchase
            ? "Select a tier and purchase your tickets"
            : "Ticket sales are currently closed"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!tiers || tiers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No ticket tiers available for this event.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tiers.map((tier) => {
              return (
                <TierCard
                  key={tier.tierId}
                  eventAddress={eventAddress}
                  tier={tier}
                  canPurchase={canPurchase}
                  tierName={`Tier ${tier.tierId + 1}`}
                  tierDescription={undefined}
                  eventName={metadata?.name}
                  eventImageUrl={metadata?.imageUrl}
                  eventLocation={metadata?.location}
                  eventDate={eventEndTimestamp}
                  cancellationDeadline={cancellationDeadline}
                />
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
