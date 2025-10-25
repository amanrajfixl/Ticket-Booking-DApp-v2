import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useProfileStore } from "@/store/profileStore";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileTabs from "@/components/profile/ProfileTabs";

export default function PublicProfile() {
  const { identifier } = useParams();
  const { profile, isLoading, error, fetchProfile, clearProfile } =
    useProfileStore();

  useEffect(() => {
    if (identifier) {
      fetchProfile(identifier);
    }
    return () => clearProfile();
  }, [identifier, fetchProfile, clearProfile]);

  if (isLoading) {
    return (
      <div className="container py-16 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="container py-16 text-center">
        <p className="text-muted-foreground">{error || "Profile not found"}</p>
      </div>
    );
  }

  return (
    <div className="container max-w-5xl  mx-auto py-20 px-4">
      <Card className="p-8  card-glass-border">
        <ProfileHeader profile={profile} />
      </Card>
      <ProfileTabs profile={profile} />
    </div>
  );
}
