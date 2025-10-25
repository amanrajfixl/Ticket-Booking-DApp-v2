import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";

export default function Organizers() {
  const [organizers, setOrganizers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrganizers();
  }, [search]);

  const fetchOrganizers = async () => {
    try {
      const response = await api.get("/organizer", {
        params: { search },
      });
      setOrganizers(response.data.data.organizers);
    } catch (error) {
      console.error("Failed to fetch organizers");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container max-w-6xl mx-auto py-24 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Event Organizers</h1>
        <Input
          placeholder="Search organizers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {organizers.map((org) => (
            <Card
              key={org._id}
              className="p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <Avatar className="w-20 h-20">
                  <img
                    src={org.avatar || "/default-avatar.png"}
                    alt={org.username}
                  />
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">{org.username}</h3>
                  <p className="text-sm text-muted-foreground truncate">
                    {org.walletAddress}
                  </p>
                </div>
                {org.bio && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {org.bio}
                  </p>
                )}
                <div className="flex gap-2">
                  <Badge>{org.role}</Badge>
                  {org.isVerified && (
                    <Badge variant="secondary">Verified</Badge>
                  )}
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate(`/profile/${org.username}`)}
                >
                  View Profile
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && organizers.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No organizers found
        </div>
      )}
    </div>
  );
}
