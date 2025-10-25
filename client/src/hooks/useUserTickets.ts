import { useEffect, useState } from "react";
import { useAccount, useReadContracts } from "wagmi";
import type { Address } from "viem";
import { EventContractABI } from "@/lib/contracts";
import { useTicketStore, type UserTicket } from "@/store/ticketStore";
import { fetchFromIPFS } from "@/lib/pinata";

export function useUserTickets() {
  const { address } = useAccount();
  const { tickets, setTickets, updateTicket } = useTicketStore();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEnriching, setIsEnriching] = useState(false);

  // Build contracts array for all ticket data
  const contracts = tickets.flatMap((ticket) => [
    {
      address: ticket.eventAddress as Address,
      abi: EventContractABI,
      functionName: "balanceOf" as const,
      args: [address as Address, BigInt(ticket.tokenId)],
    },
    {
      address: ticket.eventAddress as Address,
      abi: EventContractABI,
      functionName: "metadataUri" as const,
    },
    {
      address: ticket.eventAddress as Address,
      abi: EventContractABI,
      functionName: "eventEndTimestamp" as const,
    },
    {
      address: ticket.eventAddress as Address,
      abi: EventContractABI,
      functionName: "cancellationDeadline" as const,
    },
    {
      address: ticket.eventAddress as Address,
      abi: EventContractABI,
      functionName: "getTier" as const,
      args: [BigInt(ticket.tierId)],
    },
  ]);

  const { data: contractData, refetch } = useReadContracts({
    contracts,
    query: {
      enabled: !!address && tickets.length > 0,
    },
  });

  // Process contract data and enrich tickets
  useEffect(() => {
    if (!contractData || isEnriching) return;

    const enrichTickets = async () => {
      setIsEnriching(true);
      const updatedTickets: UserTicket[] = [];

      console.log("useUserTickets - enriching tickets, count:", tickets.length);

      for (let i = 0; i < tickets.length; i++) {
        const ticket = tickets[i];
        const baseIndex = i * 5;

        const balance = contractData[baseIndex];
        const metadataUri = contractData[baseIndex + 1];
        const eventEnd = contractData[baseIndex + 2];
        const cancelDeadline = contractData[baseIndex + 3];
        const tierData = contractData[baseIndex + 4];

        console.log(`useUserTickets - ticket ${i}:`, {
          eventAddress: ticket.eventAddress,
          metadataUri: metadataUri?.result,
          hasExistingData: !!ticket.eventName,
        });

        // Skip if balance is 0
        if (balance?.status === "success") {
          const actualBalance = Number(balance.result || 0);
          if (actualBalance === 0) continue;

          let updates: Partial<UserTicket> = {
            quantity: actualBalance,
          };

          // Fetch metadata if available and not already loaded
          if (
            metadataUri?.status === "success" &&
            metadataUri.result &&
            !ticket.eventName
          ) {
            try {
              const metadata = await fetchFromIPFS(metadataUri.result as string);
              console.log("useUserTickets - fetched metadata:", metadata);
              updates.eventName = metadata.name;
              updates.eventLocation = metadata.location;
              updates.eventImageUrl = metadata.imageUrl;
            } catch (error) {
              console.error("Error fetching metadata:", error);
            }
          }

          // Update event date
          if (eventEnd?.status === "success") {
            updates.eventDate = Number(eventEnd.result);
          }

          // Update cancellation deadline
          if (cancelDeadline?.status === "success") {
            updates.cancellationDeadline = Number(cancelDeadline.result);
          }

          // Update tier info
          if (tierData?.status === "success" && tierData.result) {
            const tier = tierData.result as any;
            updates.tierName = tier[1]; // name
            updates.tierDescription = tier[6]; // description
          }

          const enrichedTicket = { ...ticket, ...updates };
          console.log("useUserTickets - enriched ticket:", enrichedTicket);
          updatedTickets.push(enrichedTicket);
        }
      }

      console.log("useUserTickets - total enriched tickets:", updatedTickets.length);

      if (updatedTickets.length !== tickets.length || 
          JSON.stringify(updatedTickets) !== JSON.stringify(tickets)) {
        console.log("useUserTickets - updating store with enriched tickets");
        setTickets(updatedTickets);
      }
      setIsEnriching(false);
    };

    enrichTickets();
  }, [contractData]);

  const refreshTickets = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  return {
    tickets,
    isLoading: isRefreshing || isEnriching,
    refreshTickets,
  };
}
