import { useState, useEffect } from "react";
import { Loader2, Minus, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { EventContractABI } from "@/lib/contracts";
import { useTicketStore } from "@/store/ticketStore";
import type { Address } from "viem";

interface PurchaseModalProps {
  open: boolean;
  onClose: () => void;
  eventAddress: Address;
  tierId: number;
  tierName?: string;
  tierDescription?: string;
  price: string;
  available: number;
  eventName?: string;
  eventImageUrl?: string;
  eventLocation?: string;
  eventDate?: number;
  cancellationDeadline?: number;
}

export function PurchaseModal({
  open,
  onClose,
  eventAddress,
  tierId,
  tierName,
  tierDescription,
  price,
  available,
  eventName,
  eventImageUrl,
  eventLocation,
  eventDate,
  cancellationDeadline,
}: PurchaseModalProps) {
  const [quantity, setQuantity] = useState(1);

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const totalCost = (parseFloat(price) * quantity).toFixed(4);

  const handlePurchase = async () => {
    try {
      const value = parseEther((parseFloat(price) * quantity).toString());

      writeContract({
        address: eventAddress,
        abi: EventContractABI,
        functionName: "buyTickets",
        args: [BigInt(tierId), BigInt(quantity)],
        value,
      });

      toast.loading("Confirm transaction in your wallet...", {
        id: "purchase",
      });
    } catch (error: any) {
      console.error("Purchase error:", error);
      if (error.message?.includes("User rejected") || error.code === 4001) {
        toast.error("Transaction cancelled", { id: "purchase" });
      } else {
        toast.error(error.message || "Failed to purchase tickets", {
          id: "purchase",
        });
      }
    }
  };

  // Handle success
  useEffect(() => {
    if (isSuccess && hash) {
      toast.success("Tickets purchased successfully!", { id: "purchase" });
      
      // Add ticket to store with full metadata
      const { addTicket } = useTicketStore.getState();
      addTicket({
        tokenId: tierId.toString(),
        eventAddress,
        tierId,
        quantity,
        purchasePrice: price,
        purchaseDate: Date.now() / 1000, // Convert to seconds
        canCancel: true,
        eventName,
        eventImageUrl,
        eventLocation,
        eventDate,
        tierName,
        tierDescription,
        cancellationDeadline,
      });
      
      onClose();
      setQuantity(1);
    }
  }, [isSuccess, hash, eventName, eventImageUrl, eventLocation, eventDate, tierName, tierDescription, cancellationDeadline]);

  const isProcessing = isPending || isConfirming;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Purchase Tickets</DialogTitle>
          <DialogDescription>
            Select the number of tickets you want to purchase
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Quantity</Label>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1 || isProcessing}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <Input
                type="number"
                min="1"
                max={available}
                value={quantity}
                onChange={(e) =>
                  setQuantity(
                    Math.min(
                      available,
                      Math.max(1, parseInt(e.target.value) || 1)
                    )
                  )
                }
                className="text-center"
                disabled={isProcessing}
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.min(available, quantity + 1))}
                disabled={quantity >= available || isProcessing}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              {available} tickets available
            </p>
          </div>

          <div className="space-y-2 pt-4 border-t">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Price per ticket</span>
              <span className="font-medium">{price} ETH</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Quantity</span>
              <span className="font-medium">{quantity}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span>Total</span>
              <span>{totalCost} ETH</span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isProcessing}>
            Cancel
          </Button>
          <Button onClick={handlePurchase} disabled={isProcessing}>
            {isProcessing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {isPending
              ? "Confirm in Wallet..."
              : isConfirming
              ? "Processing..."
              : "Purchase"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
