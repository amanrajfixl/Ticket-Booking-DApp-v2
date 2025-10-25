import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import type { Profile } from "@/store/profileStore";

interface ProfileHeaderProps {
  profile: Profile;
}

export default function ProfileHeader({ profile }: ProfileHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row gap-8 items-start">
      <Avatar className="w-32 h-32">
        <AvatarImage src={profile.avatar} alt={profile.username} />
        <AvatarFallback className="text-2xl">
          <User className="h-16 w-16" />
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 space-y-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">{profile.username}</h1>
            <Badge>{profile.role}</Badge>
            {profile.isVerified && <Badge variant="secondary">Verified</Badge>}
          </div>
          <p className="text-sm text-muted-foreground font-mono">
            {profile.walletAddress}
          </p>
        </div>

        {profile.bio && <p className="text-muted-foreground">{profile.bio}</p>}

        {profile.email && (
          <p className="text-sm">
            <span className="font-medium">Email:</span> {profile.email}
          </p>
        )}

        {profile.socialLinks &&
          (profile.socialLinks.twitter ||
            profile.socialLinks.linkedin ||
            profile.socialLinks.website) && (
            <div className="flex gap-3">
              {profile.socialLinks.twitter && (
                <Button variant="outline" size="sm" asChild>
                  <a
                    href={profile.socialLinks.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Twitter
                  </a>
                </Button>
              )}
              {profile.socialLinks.linkedin && (
                <Button variant="outline" size="sm" asChild>
                  <a
                    href={profile.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn
                  </a>
                </Button>
              )}
              {profile.socialLinks.website && (
                <Button variant="outline" size="sm" asChild>
                  <a
                    href={profile.socialLinks.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Website
                  </a>
                </Button>
              )}
            </div>
          )}
      </div>
    </div>
  );
}
