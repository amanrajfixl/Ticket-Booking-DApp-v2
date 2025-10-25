import { useNavigate } from "react-router-dom";
import { useAccount } from "wagmi";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateEventForm } from "@/components/events/CreateEventForm";
import { useAuthStore } from "@/store/authStore";

export default function CreateEvent() {
  const navigate = useNavigate();
  const { isConnected } = useAccount();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isConnected || !isAuthenticated) {
      navigate("/");
      return;
    }

    // Check if user has organizer or admin role
    if (user?.role !== "organizer" && user?.role !== "admin") {
      navigate("/");
    }
  }, [isConnected, isAuthenticated, user, navigate]);

  return (
    <div className="min-h-screen pt-24 pb-12 flex items-start justify-center">
      <div className="w-full max-w-4xl px-4 md:px-6">
        <div className="mb-8 text-left">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-3xl font-bold text-left">Create New Event</h1>
          <p className="text-muted-foreground mt-2 text-left">
            Deploy your event on the blockchain with custom tiers and pricing
          </p>
        </div>

        <CreateEventForm />
      </div>
    </div>
  );
}
