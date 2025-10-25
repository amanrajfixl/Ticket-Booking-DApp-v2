import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export interface TierInput {
  name: string;
  description: string;
  price: string;
  maxSupply: string;
}

interface TierItemProps {
  tier: TierInput;
  index: number;
  canRemove: boolean;
  onUpdate: (index: number, field: keyof TierInput, value: string) => void;
  onRemove: (index: number) => void;
}

export function TierItem({
  tier,
  index,
  canRemove,
  onUpdate,
  onRemove,
}: TierItemProps) {
  return (
    <Card className="border-2">
      <CardContent className="pt-6 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold">Tier {index + 1}</h4>
          {canRemove && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onRemove(index)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>
              Tier Name <span className="text-destructive">*</span>
            </Label>
            <Input
              value={tier.name}
              onChange={(e) => onUpdate(index, "name", e.target.value)}
              placeholder="VIP, General, etc."
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Input
              value={tier.description}
              onChange={(e) => onUpdate(index, "description", e.target.value)}
              placeholder="Tier benefits..."
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>
              Price (ETH) <span className="text-destructive">*</span>
            </Label>
            <Input
              type="number"
              step="0.001"
              min="0.001"
              value={tier.price}
              onChange={(e) => onUpdate(index, "price", e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>
              Max Supply <span className="text-destructive">*</span>
            </Label>
            <Input
              type="number"
              min="1"
              value={tier.maxSupply}
              onChange={(e) => onUpdate(index, "maxSupply", e.target.value)}
              required
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
