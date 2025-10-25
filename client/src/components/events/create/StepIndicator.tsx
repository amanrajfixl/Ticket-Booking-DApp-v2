import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Step {
  id: number;
  name: string;
  description: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number;
}

export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <nav aria-label="Progress">
      <ol className="flex items-center justify-between">
        {steps.map((step, index) => (
          <li
            key={step.id}
            className={cn(
              "relative flex-1",
              index !== steps.length - 1 && "pr-8 sm:pr-20"
            )}
          >
            {/* Connector Line */}
            {index !== steps.length - 1 && (
              <div
                className="absolute top-4 left-0 -ml-px mt-0.5 h-0.5 w-full"
                aria-hidden="true"
              >
                <div
                  className={cn(
                    "h-full transition-colors",
                    currentStep > index ? "bg-primary" : "bg-muted"
                  )}
                />
              </div>
            )}

            <div className="group relative flex flex-col items-center">
              <span className="flex h-9 items-center">
                <span
                  className={cn(
                    "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors",
                    currentStep > index
                      ? "border-primary bg-primary"
                      : currentStep === index
                      ? "border-primary bg-background"
                      : "border-muted bg-background"
                  )}
                >
                  {currentStep > index ? (
                    <Check className="h-5 w-5 text-primary-foreground" />
                  ) : (
                    <span
                      className={cn(
                        "text-sm font-semibold",
                        currentStep === index
                          ? "text-primary"
                          : "text-muted-foreground"
                      )}
                    >
                      {step.id}
                    </span>
                  )}
                </span>
              </span>
              <span className="mt-2 text-center">
                <span
                  className={cn(
                    "text-sm font-medium",
                    currentStep >= index
                      ? "text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {step.name}
                </span>
                <span className="hidden sm:block text-xs text-muted-foreground mt-1">
                  {step.description}
                </span>
              </span>
            </div>
          </li>
        ))}
      </ol>
    </nav>
  );
}
