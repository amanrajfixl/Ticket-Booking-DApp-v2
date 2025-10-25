import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface EventDetailsStepProps {
  formData: {
    name: string;
    description: string;
    location: string;
    category: string;
  };
  imagePreview: string;
  onFormChange: (field: string, value: string) => void;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function EventDetailsStep({
  formData,
  imagePreview,
  onFormChange,
  onImageChange,
}: EventDetailsStepProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Event Details</CardTitle>
        <CardDescription>
          Tell us about your event - name, description, and location
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">
            Event Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => onFormChange("name", e.target.value)}
            placeholder="DevCon 2025"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">
            Description <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => onFormChange("description", e.target.value)}
            placeholder="Describe your event in detail..."
            rows={5}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="location">
              Location <span className="text-destructive">*</span>
            </Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => onFormChange("location", e.target.value)}
              placeholder="San Francisco, CA"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              value={formData.category}
              onChange={(e) => onFormChange("category", e.target.value)}
              placeholder="Conference, Concert, etc."
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="image">Event Image</Label>
          <div className="flex items-center gap-4">
            <Input
              id="image"
              type="file"
              accept="image/*"
              onChange={onImageChange}
              className="flex-1"
            />
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="h-20 w-20 object-cover rounded-lg border"
              />
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Optional: Upload an image for your event (max 10MB)
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
