import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEventDetails, useEventTiers } from "@/hooks/useEventContract";
import { EventHeader } from "@/components/events/details/EventHeader";
import { EventInfo } from "@/components/events/details/EventInfo";
import { TiersList } from "@/components/events/details/TiersList";
import type { Address } from "viem";

export default function EventDetails() {
  const { address } = useParams<{ address: string }>();
  const navigate = useNavigate();

  const {
    creator,
    eventEndTimestamp,
    cancellationDeadline,
    isActive,
    tierCount,
    uri,
    isLoading: isLoadingDetails,
  } = useEventDetails(address as Address);

  const { tiers, isLoading: isLoadingTiers } = useEventTiers(
    address as Address,
    tierCount
  );

  const isLoading = isLoadingDetails || isLoadingTiers;

  // Debug logs
  console.log("EventDetails - tierCount:", tierCount);
  console.log("EventDetails - tiers:", tiers);
  console.log("EventDetails - isLoading:", isLoading);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Event Not Found</h2>
          <p className="text-muted-foreground mb-4">
            This event doesn't exist or has been removed.
          </p>
          <Button onClick={() => navigate("/events")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Events
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 flex items-start justify-center">
      <div className="w-full max-w-6xl px-4 md:px-6">
        <Button
          variant="ghost"
          onClick={() => navigate("/events")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Events
        </Button>

        <div className="space-y-8">
          <EventHeader
            eventAddress={address as Address}
            metadataUri={uri || ""}
            isActive={isActive || false}
            eventEndTimestamp={eventEndTimestamp || 0}
          />

          <EventInfo
            creator={creator}
            eventEndTimestamp={eventEndTimestamp || 0}
            cancellationDeadline={cancellationDeadline || 0}
            isActive={isActive || false}
          />

          <TiersList
            eventAddress={address as Address}
            tiers={tiers}
            isActive={isActive || false}
            eventEndTimestamp={eventEndTimestamp || 0}
            metadataUri={uri}
            cancellationDeadline={cancellationDeadline || 0}
          />
        </div>
      </div>
    </div>
  );
}
