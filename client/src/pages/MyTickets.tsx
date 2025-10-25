import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { Loader2, Ticket as TicketIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TicketCard } from "@/components/tickets/TicketCard";
import { useUserTickets } from "@/hooks/useUserTickets";
import { useNavigate } from "react-router-dom";

export default function MyTickets() {
  const { isConnected } = useAccount();
  const navigate = useNavigate();
  const { tickets, isLoading, refreshTickets } = useUserTickets();

  useEffect(() => {
    if (!isConnected) {
      navigate("/");
    }
  }, [isConnected, navigate]);

  const now = Date.now();
  const upcomingTickets = tickets.filter(
    (t) => !t.eventDate || t.eventDate * 1000 > now
  );
  const pastTickets = tickets.filter(
    (t) => t.eventDate && t.eventDate * 1000 <= now
  );

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 flex items-start justify-center">
      <div className="w-full max-w-6xl px-4 md:px-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">My Tickets</h1>
            <p className="text-muted-foreground mt-2">
              Manage your purchased event tickets
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={refreshTickets} variant="outline">
              Refresh
            </Button>
          </div>
        </div>

        {tickets.length === 0 ? (
          <div className="text-center py-12">
            <TicketIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Tickets Yet</h3>
            <p className="text-muted-foreground mb-4">
              You haven't purchased any tickets yet
            </p>
            <Button onClick={() => navigate("/events")}>Browse Events</Button>
          </div>
        ) : (
          <Tabs defaultValue="upcoming" className="space-y-6">
            <TabsList>
              <TabsTrigger value="upcoming">
                Upcoming ({upcomingTickets.length})
              </TabsTrigger>
              <TabsTrigger value="past">
                Past ({pastTickets.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming" className="space-y-4">
              {upcomingTickets.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No upcoming events
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {upcomingTickets.map((ticket, index) => (
                    <TicketCard key={`${ticket.eventAddress}-${ticket.tokenId}-${index}`} ticket={ticket} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="past" className="space-y-4">
              {pastTickets.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No past events
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pastTickets.map((ticket, index) => (
                    <TicketCard key={`${ticket.eventAddress}-${ticket.tokenId}-${index}`} ticket={ticket} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
