import {
  useWriteContract,
  useWaitForTransactionReceipt,
  useReadContract,
} from "wagmi";
import { parseEther } from "viem";
import type { Address } from "viem";
import { CONTRACTS, EventFactoryABI } from "@/lib/contracts";
import { toast } from "sonner";

export interface CreateEventParams {
  eventEndTimestamp: number;
  cancellationDeadlineTimestamp: number;
  metadataUri: string;
  tierPrices: string[]; // in ETH
  tierMaxSupplies: number[];
}

export function useEventFactory() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const createEvent = async (params: CreateEventParams) => {
    try {
      // Convert ETH prices to wei
      const tierPricesInWei = params.tierPrices.map((price) =>
        parseEther(price)
      );

      const result = writeContract({
        address: CONTRACTS.EVENT_FACTORY,
        abi: EventFactoryABI,
        functionName: "createEvent",
        args: [
          BigInt(params.eventEndTimestamp),
          BigInt(params.cancellationDeadlineTimestamp),
          params.metadataUri,
          tierPricesInWei,
          params.tierMaxSupplies.map(BigInt),
        ],
      });

      return result;
    } catch (err: any) {
      console.error("Create event error:", err);
      toast.error(err.message || "Failed to create event");
      throw err;
    }
  };

  return {
    createEvent,
    hash,
    isPending,
    isConfirming,
    isSuccess,
    error,
  };
}

export function useGetEvents() {
  const { data: totalEvents } = useReadContract({
    address: CONTRACTS.EVENT_FACTORY,
    abi: EventFactoryABI,
    functionName: "getDeployedEventsCount",
  });

  const {
    data: events,
    isLoading,
    refetch,
  } = useReadContract({
    address: CONTRACTS.EVENT_FACTORY,
    abi: EventFactoryABI,
    functionName: "getDeployedEvents",
    args: [BigInt(0), BigInt(100)], // Get first 100 events
  });

  return {
    events: (events as Address[]) || [],
    totalEvents: totalEvents ? Number(totalEvents) : 0,
    isLoading,
    refetch,
  };
}

export function useGetMyEvents(creatorAddress?: Address) {
  const {
    data: myEvents,
    isLoading,
    refetch,
  } = useReadContract({
    address: CONTRACTS.EVENT_FACTORY,
    abi: EventFactoryABI,
    functionName: "getEventsByCreator",
    args: creatorAddress ? [creatorAddress] : undefined,
    query: {
      enabled: !!creatorAddress,
    },
  });

  return {
    myEvents: (myEvents as Address[]) || [],
    isLoading,
    refetch,
  };
}
