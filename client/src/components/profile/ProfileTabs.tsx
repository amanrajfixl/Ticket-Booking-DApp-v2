import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Profile } from "@/store/profileStore";
import EventList from "./EventList";

interface ProfileTabsProps {
  profile: Profile;
}

export default function ProfileTabs({ profile }: ProfileTabsProps) {
  return (
    <Tabs defaultValue="attended"  className="mt-8">
      <TabsList>
        <TabsTrigger value="attended">Events Attended</TabsTrigger>
        {(profile.role === "organizer" || profile.role === "admin") && (
          <TabsTrigger value="organized">Events Organized</TabsTrigger>
        )}
      </TabsList>

      <TabsContent value="attended">
        <EventList
          events={profile.eventsAttended}
          title="Events Attended"
          emptyMessage="No events attended yet"
        />
      </TabsContent>

      {(profile.role === "organizer" || profile.role === "admin") && (
        <TabsContent value="organized">
          <EventList
            events={profile.eventsOrganized}
            title="Events Organized"
            emptyMessage="No events organized yet"
          />
        </TabsContent>
      )}
    </Tabs>
  );
}
