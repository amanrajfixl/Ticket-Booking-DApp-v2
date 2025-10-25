import { useState } from "react";
import { formatEther } from "viem";
import { Ticket, Users, Lock } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PurchaseModal } from "./PurchaseModal";
import type { Address } from "viem";
import type { TierData } from "@/hooks/useEventContract";



interface TierCardPropsExtended {
  eventAddress: Address;
  tier: TierData & { tierId: number };
  canPurchase: boolean;
  tierName?: string;
  tierDescription?: string;
  eventName?: string;
  eventImageUrl?: string;
  eventLocation?: string;
  eventDate?: number;
  cancellationDeadline?: number;
}

export function TierCard({ 
  eventAddress, 
  tier, 
  canPurchase,
  tierName,
  tierDescription,
  eventName,
  eventImageUrl,
  eventLocation,
  eventDate,
  cancellationDeadline,
}: TierCardPropsExtended) {
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  // Handle undefined values
  if (!tier || !tier.price) {
    return null;
  }

  const price = formatEther(tier.price);
  const available = Number(tier.maxSupply || 0) - Number(tier.minted || 0) - Number(tier.locked || 0);
  const soldPercentage = Number(tier.maxSupply) > 0 
    ? (Number(tier.minted || 0) / Number(tier.maxSupply)) * 100 
    : 0;
  const isSoldOut = available <= 0;

  return (
    <>
      <Card className="flex  flex-col">
        <CardHeader>
          <div className="flex flex-col gap-2">
            <div className="flex items-start justify-between">
              <CardTitle className="text-lg">
                {tierName || `Tier ${tier.tierId + 1}`}
              </CardTitle>
              {isSoldOut && <Badge variant="destructive">Sold Out</Badge>}
            </div>
            {tierDescription && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {tierDescription}
              </p>
            )}
          </div>
        </CardHeader>

        <CardContent className="flex-1 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">{price} ETH</span>
              <Ticket className="h-5 w-5 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Availability</span>
              <span className="font-medium">
                {available} / {Number(tier.maxSupply)}
              </span>
            </div>
            <Progress value={soldPercentage} className="h-2" />
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{Number(tier.minted)} sold</span>
            </div>
            {Number(tier.locked) > 0 && (
              <div className="flex items-center gap-1">
                <Lock className="h-4 w-4" />
                <span>{Number(tier.locked)} locked</span>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter>
          <Button
            className="w-full"
            disabled={!canPurchase || isSoldOut}
            onClick={() => setShowPurchaseModal(true)}
          >
            {isSoldOut ? "Sold Out" : "Purchase Tickets"}
          </Button>
        </CardFooter>
      </Card>

      <PurchaseModal
        open={showPurchaseModal}
        onClose={() => setShowPurchaseModal(false)}
        eventAddress={eventAddress}
        tierId={tier.tierId}
        tierName={tierName}
        tierDescription={tierDescription}
        price={price}
        available={available}
        eventName={eventName}
        eventImageUrl={eventImageUrl}
        eventLocation={eventLocation}
        eventDate={eventDate}
        cancellationDeadline={cancellationDeadline}
      />
    </>
  );
}
