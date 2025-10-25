import { useReadContract, useReadContracts } from "wagmi";
import type { Address } from "viem";
import { EventContractABI } from "@/lib/contracts";

export interface TierData {
  price: bigint;
  maxSupply: bigint;
  minted: bigint;
  locked: bigint;
  sales: bigint;
  exists: boolean;
}

export function useEventDetails(eventAddress?: Address) {
  const { data, isLoading, refetch } = useReadContracts({
    contracts: [
      {
        address: eventAddress,
        abi: EventContractABI,
        functionName: "creator",
      },
      {
        address: eventAddress,
        abi: EventContractABI,
        functionName: "eventEndTimestamp",
      },
      {
        address: eventAddress,
        abi: EventContractABI,
        functionName: "cancellationDeadline",
      },
      {
        address: eventAddress,
        abi: EventContractABI,
        functionName: "isActive",
      },
      {
        address: eventAddress,
        abi: EventContractABI,
        functionName: "tierCount",
      },
      {
        address: eventAddress,
        abi: EventContractABI,
        functionName: "uri",
        args: [BigInt(0)],
      },
    ],
    query: {
      enabled: !!eventAddress,
    },
  });

  if (!data || data.some((d) => d.status === "failure")) {
    return {
      creator: undefined,
      eventEndTimestamp: undefined,
      cancellationDeadline: undefined,
      isActive: undefined,
      tierCount: undefined,
      uri: undefined,
      isLoading,
      refetch,
    };
  }

  return {
    creator: data[0].result as Address,
    eventEndTimestamp: data[1].result ? Number(data[1].result) : undefined,
    cancellationDeadline: data[2].result ? Number(data[2].result) : undefined,
    isActive: data[3].result as boolean,
    tierCount: data[4].result ? Number(data[4].result) : undefined,
    uri: data[5].result as string,
    isLoading,
    refetch,
  };
}

export function useEventTier(eventAddress?: Address, tierId?: number) {
  const { data, isLoading, refetch } = useReadContract({
    address: eventAddress,
    abi: EventContractABI,
    functionName: "tiers",
    args: tierId !== undefined ? [BigInt(tierId)] : undefined,
    query: {
      enabled: !!eventAddress && tierId !== undefined,
    },
  });

  const tierData = data as TierData | undefined;

  return {
    tier: tierData,
    isLoading,
    refetch,
  };
}

export function useEventTiers(eventAddress?: Address, tierCount?: number) {
  const contracts = Array.from({ length: tierCount || 0 }, (_, i) => ({
    address: eventAddress,
    abi: EventContractABI,
    functionName: "tiers" as const,
    args: [BigInt(i)],
  }));

  const { data, isLoading, refetch } = useReadContracts({
    contracts,
    query: {
      enabled: !!eventAddress && !!tierCount && tierCount > 0,
    },
  });

  console.log("useEventTiers - tierCount:", tierCount);
  console.log("useEventTiers - contracts:", contracts);
  console.log("useEventTiers - data:", data);

  const tiers =
    data
      ?.filter((d) => d.status === "success")
      .map((d, index) => {
        const result = d.result as any;
        console.log(`Tier ${index} raw result:`, result);
        
        // Handle both array and object responses
        if (Array.isArray(result)) {
          return {
            tierId: index,
            price: result[0],
            maxSupply: result[1],
            minted: result[2],
            locked: result[3],
            sales: result[4],
            exists: result[5],
          };
        }
        
        return {
          tierId: index,
          ...(result as TierData),
        };
      }) || [];

  console.log("useEventTiers - processed tiers:", tiers);

  return {
    tiers,
    isLoading,
    refetch,
  };
}
