import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAccount, useWaitForTransactionReceipt } from "wagmi";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useEventFactory } from "@/hooks/useEventFactory";
import { uploadJSONToPinata, uploadFileToPinata } from "@/lib/pinata";
import { StepIndicator } from "./create/StepIndicator";
import { EventDetailsStep } from "./create/EventDetailsStep";
import { EventScheduleStep } from "./create/EventScheduleStep";
import { TiersStep } from "./create/TiersStep";
import type { TierInput } from "./create/TierItem";

const STEPS = [
  { id: 1, name: "Details", description: "Event information" },
  { id: 2, name: "Schedule", description: "Date and time" },
  { id: 3, name: "Tiers", description: "Ticket pricing" },
];

export function CreateEventForm() {
  const navigate = useNavigate();
  const { address } = useAccount();
  const { createEvent, isPending, isConfirming, hash } = useEventFactory();

  const [currentStep, setCurrentStep] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  // Watch for transaction success
  const { isSuccess: txSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  useEffect(() => {
    if (txSuccess && hash) {
      toast.success("Event created successfully!", { id: "create-event" });
      
      // Navigate to events page after success
      setTimeout(() => {
        navigate("/events");
      }, 2000);
    }
  }, [txSuccess, hash, navigate]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    location: "",
    category: "",
    eventDate: "",
    eventTime: "",
    cancellationDate: "",
    cancellationTime: "",
  });

  const [tiers, setTiers] = useState<TierInput[]>([
    {
      name: "General Admission",
      description: "",
      price: "0.01",
      maxSupply: "100",
    },
  ]);

  const handleFormChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Image size must be less than 10MB");
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addTier = () => {
    if (tiers.length >= 50) {
      toast.error("Maximum 50 tiers allowed");
      return;
    }
    setTiers([
      ...tiers,
      { name: "", description: "", price: "0.01", maxSupply: "10" },
    ]);
    toast.success("Tier added");
  };

  const removeTier = (index: number) => {
    if (tiers.length > 1) {
      setTiers(tiers.filter((_, i) => i !== index));
      toast.success("Tier removed");
    }
  };

  const updateTier = (index: number, field: keyof TierInput, value: string) => {
    const newTiers = [...tiers];
    newTiers[index][field] = value;
    setTiers(newTiers);
  };

  const validateStep = (step: number): boolean => {
    if (step === 0) {
      // Step 1: Event Details
      if (!formData.name.trim()) {
        toast.error("Event name is required");
        return false;
      }
      if (!formData.description.trim()) {
        toast.error("Event description is required");
        return false;
      }
      if (!formData.location.trim()) {
        toast.error("Event location is required");
        return false;
      }
      return true;
    }

    if (step === 1) {
      // Step 2: Schedule
      if (!formData.eventDate || !formData.eventTime) {
        toast.error("Please set event date and time");
        return false;
      }

      if (!formData.cancellationDate || !formData.cancellationTime) {
        toast.error("Please set cancellation deadline");
        return false;
      }

      const eventTimestamp = new Date(
        `${formData.eventDate}T${formData.eventTime}`
      ).getTime();
      const cancellationTimestamp = new Date(
        `${formData.cancellationDate}T${formData.cancellationTime}`
      ).getTime();
      const now = Date.now();

      if (eventTimestamp <= now + 3600000) {
        toast.error("Event must be at least 1 hour in the future");
        return false;
      }

      if (cancellationTimestamp >= eventTimestamp - 3600000) {
        toast.error(
          "Cancellation deadline must be at least 1 hour before event"
        );
        return false;
      }

      return true;
    }

    if (step === 2) {
      // Step 3: Tiers
      for (const tier of tiers) {
        if (!tier.name.trim()) {
          toast.error("All tiers must have a name");
          return false;
        }
        if (!tier.price || parseFloat(tier.price) <= 0) {
          toast.error("All tiers must have a valid price greater than 0");
          return false;
        }
        if (!tier.maxSupply || parseInt(tier.maxSupply) <= 0) {
          toast.error("All tiers must have a valid supply greater than 0");
          return false;
        }
      }
      return true;
    }

    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1));
      toast.success(`Step ${currentStep + 1} completed`);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmit = async () => {
    if (!address) {
      toast.error("Please connect your wallet");
      return;
    }

    if (!validateStep(2)) return;

    try {
      setIsUploading(true);
      toast.loading("Uploading to IPFS...", { id: "create-event" });

      // Upload image if provided
      let imageUrl = "";
      if (imageFile) {
        try {
          const imageUpload = await uploadFileToPinata(imageFile, {
            name: `${formData.name}-image`,
          });
          imageUrl = `ipfs://${imageUpload.IpfsHash}`;
          toast.loading("Image uploaded! Preparing metadata...", {
            id: "create-event",
          });
        } catch (err: any) {
          console.error("Image upload error:", err);
          toast.error("Failed to upload image. Continuing without image...", {
            id: "create-event",
          });
        }
      }

      // Prepare metadata
      const metadata = {
        name: formData.name,
        description: formData.description,
        location: formData.location,
        category: formData.category,
        imageUrl,
        organizer: {
          name: address,
          address: address,
        },
        tiers: tiers.map((tier, index) => ({
          tierId: index,
          name: tier.name,
          description: tier.description,
          price: tier.price,
          maxSupply: parseInt(tier.maxSupply),
        })),
      };

      // Upload metadata to IPFS
      const metadataUpload = await uploadJSONToPinata(metadata, {
        name: `${formData.name}-metadata`,
        keyvalues: {
          type: "event-metadata",
          creator: address!,
        },
      });

      const metadataUri = `ipfs://${metadataUpload.IpfsHash}`;

      setIsUploading(false);
      toast.loading("Confirm transaction in your wallet...", {
        id: "create-event",
      });

      // Calculate timestamps
      const eventEndTimestamp = Math.floor(
        new Date(`${formData.eventDate}T${formData.eventTime}`).getTime() / 1000
      );
      const cancellationDeadlineTimestamp = Math.floor(
        new Date(
          `${formData.cancellationDate}T${formData.cancellationTime}`
        ).getTime() / 1000
      );

      // Create event on blockchain
      await createEvent({
        eventEndTimestamp,
        cancellationDeadlineTimestamp,
        metadataUri,
        tierPrices: tiers.map((t) => t.price),
        tierMaxSupplies: tiers.map((t) => parseInt(t.maxSupply)),
      });

      // Wait for transaction confirmation
      toast.loading("Waiting for transaction confirmation...", {
        id: "create-event",
      });

      // The hook will handle the confirmation state
      // We'll navigate after isSuccess becomes true
    } catch (error: any) {
      console.error("Create event error:", error);
      setIsUploading(false);

      // Handle specific error types
      if (error.message?.includes("User rejected") || error.code === 4001) {
        toast.error("Transaction cancelled by user", { id: "create-event" });
      } else if (error.message?.includes("insufficient funds")) {
        toast.error("Insufficient funds for gas fees", { id: "create-event" });
      } else if (error.message?.includes("IPFS")) {
        toast.error("Failed to upload to IPFS. Please try again.", {
          id: "create-event",
        });
      } else {
        toast.error(error.message || "Failed to create event", {
          id: "create-event",
        });
      }
    }
  };

  const isProcessing = isUploading || isPending || isConfirming;
  const isLastStep = currentStep === STEPS.length - 1;

  return (
    <div className="space-y-8 w-full">
      {/* Step Indicator */}
      <div className="w-full">
        <StepIndicator steps={STEPS} currentStep={currentStep} />
      </div>

      {/* Step Content */}
      <div className="min-h-[400px] w-full text-left">
        {currentStep === 0 && (
          <EventDetailsStep
            formData={formData}
            imagePreview={imagePreview}
            onFormChange={handleFormChange}
            onImageChange={handleImageChange}
          />
        )}

        {currentStep === 1 && (
          <EventScheduleStep
            formData={formData}
            onFormChange={handleFormChange}
          />
        )}

        {currentStep === 2 && (
          <TiersStep
            tiers={tiers}
            onAddTier={addTier}
            onUpdateTier={updateTier}
            onRemoveTier={removeTier}
          />
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between gap-4 w-full">
        <Button
          type="button"
          variant="outline"
          onClick={handleBack}
          disabled={currentStep === 0 || isProcessing}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="flex gap-4">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate(-1)}
            disabled={isProcessing}
          >
            Cancel
          </Button>

          {!isLastStep ? (
            <Button type="button" onClick={handleNext} disabled={isProcessing}>
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isProcessing}>
              {isProcessing && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              {isUploading
                ? "Uploading..."
                : isPending
                ? "Confirm in Wallet..."
                : isConfirming
                ? "Creating Event..."
                : "Create Event"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
