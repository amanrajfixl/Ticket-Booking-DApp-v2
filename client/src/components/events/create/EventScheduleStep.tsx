import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface EventScheduleStepProps {
  formData: {
    eventDate: string;
    eventTime: string;
    cancellationDate: string;
    cancellationTime: string;
  };
  onFormChange: (field: string, value: string) => void;
}

export function EventScheduleStep({
  formData,
  onFormChange,
}: EventScheduleStepProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Event Schedule</CardTitle>
        <CardDescription>
          Set when your event happens and the cancellation deadline
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Event must be at least 1 hour in the future. Cancellation deadline
            must be at least 1 hour before the event.
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Calendar className="h-4 w-4" />
            <span>Event Date & Time</span>
            <span className="text-destructive">*</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="eventDate">Date</Label>
              <Input
                id="eventDate"
                type="date"
                value={formData.eventDate}
                onChange={(e) => onFormChange("eventDate", e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="eventTime">Time</Label>
              <Input
                id="eventTime"
                type="time"
                value={formData.eventTime}
                onChange={(e) => onFormChange("eventTime", e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Clock className="h-4 w-4" />
            <span>Cancellation Deadline</span>
            <span className="text-destructive">*</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cancellationDate">Date</Label>
              <Input
                id="cancellationDate"
                type="date"
                value={formData.cancellationDate}
                onChange={(e) =>
                  onFormChange("cancellationDate", e.target.value)
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cancellationTime">Time</Label>
              <Input
                id="cancellationTime"
                type="time"
                value={formData.cancellationTime}
                onChange={(e) =>
                  onFormChange("cancellationTime", e.target.value)
                }
                required
              />
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Users can cancel their tickets and get refunds until the cancellation
          deadline.
        </p>
      </CardContent>
    </Card>
  );
}
