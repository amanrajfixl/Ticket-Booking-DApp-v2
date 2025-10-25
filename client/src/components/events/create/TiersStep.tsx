import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TierItem, type TierInput } from "./TierItem";

interface TiersStepProps {
  tiers: TierInput[];
  onAddTier: () => void;
  onUpdateTier: (index: number, field: keyof TierInput, value: string) => void;
  onRemoveTier: (index: number) => void;
}

export function TiersStep({
  tiers,
  onAddTier,
  onUpdateTier,
  onRemoveTier,
}: TiersStepProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ticket Tiers</CardTitle>
        <CardDescription>
          Configure pricing and availability for different ticket types
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {tiers.map((tier, index) => (
          <TierItem
            key={index}
            tier={tier}
            index={index}
            canRemove={tiers.length > 1}
            onUpdate={onUpdateTier}
            onRemove={onRemoveTier}
          />
        ))}

        <Button
          type="button"
          variant="outline"
          onClick={onAddTier}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Another Tier
        </Button>

        <p className="text-xs text-muted-foreground">
          You can add up to 50 tiers. Each tier can have different pricing and
          supply limits.
        </p>
      </CardContent>
    </Card>
  );
}
