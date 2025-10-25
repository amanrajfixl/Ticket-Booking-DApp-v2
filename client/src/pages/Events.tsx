import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EventList } from "@/components/events/EventList";
import { useAuthStore } from "@/store/authStore";
import { useAccount } from "wagmi";

export default function Events() {
  const { user } = useAuthStore();
  const { isConnected } = useAccount();
  const [searchQuery, setSearchQuery] = useState("");

  const canCreateEvent =
    isConnected && (user?.role === "organizer" || user?.role === "admin");

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container px-4 md:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Discover Events</h1>
            <p className="text-muted-foreground mt-2">
              Browse blockchain-powered events and secure your tickets
            </p>
          </div>

          {canCreateEvent && (
            <Button asChild>
              <Link to="/create-event">
                <Plus className="h-4 w-4 mr-2" />
                Create Event
              </Link>
            </Button>
          )}
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </div>

        {/* Event List */}
        <EventList />
      </div>
    </div>
  );
}
