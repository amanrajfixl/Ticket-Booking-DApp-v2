import { useState, useEffect } from "react";
import type { Address } from "viem";
import { useReadContracts } from "wagmi";
import { EventContractABI } from "@/lib/contracts";
import type { Event, EventMetadata, EventTier } from "@/store/eventStore";
import { fetchFromIPFS } from "@/lib/pinata";
import { formatEther } from "viem";
import { readContracts } from "@wagmi/core";
import { wagmiConfig } from "@/lib/wagmi";

export function useLoadEvents(eventAddresses: Address[]) {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create contract calls for all events
  const contracts = eventAddresses.flatMap((address) => [
    {
      address,
      abi: EventContractABI as any,
      functionName: "creator" as const,
    },
    {
      address,
      abi: EventContractABI as any,
      functionName: "eventEndTimestamp" as const,
    },
    {
      address,
      abi: EventContractABI as any,
      functionName: "cancellationDeadline" as const,
    },
    {
      address,
      abi: EventContractABI as any,
      functionName: "isActive" as const,
    },
    {
      address,
      abi: EventContractABI as any,
      functionName: "tierCount" as const,
    },
    {
      address,
      abi: EventContractABI as any,
      functionName: "uri" as const,
      args: [BigInt(0)],
    },
  ]);

  const { data: contractData, isLoading: isLoadingContracts } = useReadContracts({
    contracts,
    query: {
      enabled: eventAddresses.length > 0,
    },
  });

  useEffect(() => {
    if (!contractData || isLoadingContracts) return;

    loadEventDetails();
  }, [contractData, isLoadingContracts]);

  const loadEventDetails = async () => {
    if (!contractData) return;

    setIsLoading(true);
    setError(null);

    try {
      const loadedEvents: Event[] = [];

      // Process data in chunks of 6 (one event = 6 contract calls)
      for (let i = 0; i < eventAddresses.length; i++) {
        const baseIndex = i * 6;
        const address = eventAddresses[i];

        const creator = contractData[baseIndex]?.result as Address;
        const eventEndTimestamp = contractData[baseIndex + 1]?.result
          ? Number(contractData[baseIndex + 1].result)
          : 0;
        const cancellationDeadline = contractData[baseIndex + 2]?.result
          ? Number(contractData[baseIndex + 2].result)
          : 0;
        const isActive = contractData[baseIndex + 3]?.result as boolean;
        const tierCount = contractData[baseIndex + 4]?.result
          ? Number(contractData[baseIndex + 4].result)
          : 0;
        const uri = contractData[baseIndex + 5]?.result as string;

        // Load metadata from IPFS
        let metadata: EventMetadata | undefined;
        try {
          if (uri) {
            metadata = await fetchFromIPFS<EventMetadata>(uri);
          }
        } catch (err) {
          console.error(`Failed to load metadata for ${address}:`, err);
        }

        // Load tier data
        const tiers = await loadTiersForEvent(address, tierCount);

        loadedEvents.push({
          contractAddress: address,
          creator,
          eventEndTimestamp,
          cancellationDeadline,
          metadataUri: uri,
          metadata,
          tiers,
          isActive,
          tierCount,
          createdAt: Date.now(),
        });
      }

      setEvents(loadedEvents);
    } catch (err: any) {
      console.error("Failed to load event details:", err);
      setError(err.message || "Failed to load events");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    events,
    isLoading: isLoadingContracts || isLoading,
    error,
    refetch: loadEventDetails,
  };
}

async function loadTiersForEvent(
  eventAddress: Address,
  tierCount: number
): Promise<EventTier[]> {
  if (!tierCount || tierCount === 0) return [];

  try {
    const tierContracts = Array.from({ length: tierCount }, (_, i) => ({
      address: eventAddress,
      abi: EventContractABI as any,
      functionName: "tiers" as const,
      args: [BigInt(i)],
    }));

    const tierResults = await readContracts(wagmiConfig, {
      contracts: tierContracts,
    });

    const tiers: EventTier[] = [];

    for (let i = 0; i < tierResults.length; i++) {
      const result = tierResults[i];
      
      if (result.status === "success" && result.result) {
        const tierData = result.result as any;
        
        // Handle both array and object responses
        let price, maxSupply, minted, locked;
        
        if (Array.isArray(tierData)) {
          price = tierData[0];
          maxSupply = tierData[1];
          minted = tierData[2];
          locked = tierData[3];
        } else {
          price = tierData.price;
          maxSupply = tierData.maxSupply;
          minted = tierData.minted;
          locked = tierData.locked;
        }

        tiers.push({
          tierId: i,
          name: `Tier ${i + 1}`,
          price: formatEther(price || BigInt(0)),
          maxSupply: Number(maxSupply || 0),
          minted: Number(minted || 0),
          locked: Number(locked || 0),
        });
      }
    }

    return tiers;
  } catch (error) {
    console.error(`Failed to load tiers for ${eventAddress}:`, error);
    return [];
  }
}
