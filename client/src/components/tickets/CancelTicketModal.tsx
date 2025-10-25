import { useState, useEffect } from "react";
import { Loader2, AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { EventContractABI } from "@/lib/contracts";
import { useTicketStore, type UserTicket } from "@/store/ticketStore";
import type { Address } from "viem";

interface CancelTicketModalProps {
  open: boolean;
  onClose: () => void;
  ticket: UserTicket;
}

export function CancelTicketModal({
  open,
  onClose,
  ticket,
}: CancelTicketModalProps) {
  const [quantity, setQuantity] = useState(1);
  const { removeTicket } = useTicketStore();

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const cancelDeadline = ticket.cancellationDeadline
    ? new Date(ticket.cancellationDeadline * 1000)
    : null;
  const now = Date.now();
  const canStillCancel =
    ticket.canCancel &&
    cancelDeadline &&
    now < cancelDeadline.getTime();

  const refundAmount = (parseFloat(ticket.purchasePrice) * quantity).toFixed(4);

  const handleCancel = async () => {
    if (!canStillCancel) {
      toast.error("Cancellation deadline has passed");
      return;
    }

    if (quantity > ticket.quantity) {
      toast.error("Cannot cancel more tickets than you own");
      return;
    }

    try {
      writeContract({
        address: ticket.eventAddress as Address,
        abi: EventContractABI,
        functionName: "cancelMyTicket",
        args: [BigInt(ticket.tierId), BigInt(quantity)],
      });

      toast.loading("Confirm cancellation in your wallet...", {
        id: "cancel-ticket",
      });
    } catch (error: any) {
      console.error("Cancel error:", error);
      if (error.message?.includes("User rejected") || error.code === 4001) {
        toast.error("Cancellation rejected", { id: "cancel-ticket" });
      } else {
        toast.error(error.message || "Failed to cancel ticket", {
          id: "cancel-ticket",
        });
      }
    }
  };

  // Handle success
  useEffect(() => {
    if (isSuccess && hash) {
      toast.success(`Refund of ${refundAmount} ETH processed!`, {
        id: "cancel-ticket",
      });

      // Remove ticket from store
      removeTicket(ticket.eventAddress, ticket.tokenId, quantity);

      onClose();
      setQuantity(1);
    }
  }, [isSuccess, hash]);

  const isProcessing = isPending || isConfirming;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel Ticket</DialogTitle>
          <DialogDescription>
            You'll receive a full refund for cancelled tickets
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {!canStillCancel ? (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                The cancellation deadline has passed. You can no longer cancel
                this ticket.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                This action cannot be undone. You will receive a refund, but the
                ticket will be permanently cancelled.
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">
              Quantity to Cancel (Available: {ticket.quantity})
            </label>
            <select
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value))}
              className="w-full p-2 border rounded-md"
              disabled={isProcessing || !canStillCancel}
            >
              {Array.from({ length: ticket.quantity }, (_, i) => i + 1).map(
                (num) => (
                  <option key={num} value={num}>
                    {num} ticket{num > 1 ? "s" : ""}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="space-y-2 pt-4 border-t">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Original price</span>
              <span className="font-medium">{ticket.purchasePrice} ETH</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Quantity</span>
              <span className="font-medium">{quantity}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span>Refund Amount</span>
              <span className="text-green-600">{refundAmount} ETH</span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isProcessing}>
            {canStillCancel ? "Keep Ticket" : "Close"}
          </Button>
          {canStillCancel && (
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={isProcessing || quantity > ticket.quantity}
            >
              {isProcessing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {isPending
                ? "Confirm in Wallet..."
                : isConfirming
                ? "Processing..."
                : "Cancel & Refund"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
