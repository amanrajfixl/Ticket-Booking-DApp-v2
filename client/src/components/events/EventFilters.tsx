import { useState } from "react";
import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";

export interface FilterOptions {
  status: "all" | "upcoming" | "past" | "active";
  sortBy: "date-asc" | "date-desc" | "price-asc" | "price-desc" | "name";
  priceRange: [number, number];
}

interface EventFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onReset: () => void;
}

export function EventFilters({
  filters,
  onFiltersChange,
  onReset,
}: EventFiltersProps) {
  const [open, setOpen] = useState(false);

  const hasActiveFilters =
    filters.status !== "all" ||
    filters.sortBy !== "date-desc" ||
    filters.priceRange[0] !== 0 ||
    filters.priceRange[1] !== 10;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="relative">
          <Filter className="h-4 w-4 mr-2" />
          Filters
          {hasActiveFilters && (
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-primary rounded-full text-[10px] text-primary-foreground flex items-center justify-center">
              !
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Filter Events</SheetTitle>
          <SheetDescription>
            Refine your search with filters and sorting options
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Status Filter */}
          <div className="space-y-3">
            <Label>Event Status</Label>
            <RadioGroup
              value={filters.status}
              onValueChange={(value) =>
                onFiltersChange({
                  ...filters,
                  status: value as FilterOptions["status"],
                })
              }
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="all" />
                <Label htmlFor="all" className="font-normal cursor-pointer">
                  All Events
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="upcoming" id="upcoming" />
                <Label
                  htmlFor="upcoming"
                  className="font-normal cursor-pointer"
                >
                  Upcoming
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="active" id="active" />
                <Label htmlFor="active" className="font-normal cursor-pointer">
                  Active Sales
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="past" id="past" />
                <Label htmlFor="past" className="font-normal cursor-pointer">
                  Past Events
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Sort By */}
          <div className="space-y-3">
            <Label>Sort By</Label>
            <RadioGroup
              value={filters.sortBy}
              onValueChange={(value) =>
                onFiltersChange({
                  ...filters,
                  sortBy: value as FilterOptions["sortBy"],
                })
              }
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="date-desc" id="date-desc" />
                <Label
                  htmlFor="date-desc"
                  className="font-normal cursor-pointer"
                >
                  Date (Newest First)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="date-asc" id="date-asc" />
                <Label
                  htmlFor="date-asc"
                  className="font-normal cursor-pointer"
                >
                  Date (Oldest First)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="price-asc" id="price-asc" />
                <Label
                  htmlFor="price-asc"
                  className="font-normal cursor-pointer"
                >
                  Price (Low to High)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="price-desc" id="price-desc" />
                <Label
                  htmlFor="price-desc"
                  className="font-normal cursor-pointer"
                >
                  Price (High to Low)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="name" id="name" />
                <Label htmlFor="name" className="font-normal cursor-pointer">
                  Name (A-Z)
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Price Range */}
          <div className="space-y-3">
            <Label>
              Price Range: {filters.priceRange[0]} - {filters.priceRange[1]}{" "}
              ETH
            </Label>
            <Slider
              min={0}
              max={10}
              step={0.1}
              value={filters.priceRange}
              onValueChange={(value) =>
                onFiltersChange({
                  ...filters,
                  priceRange: value as [number, number],
                })
              }
              className="mt-2"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                onReset();
                setOpen(false);
              }}
            >
              <X className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Button className="flex-1" onClick={() => setOpen(false)}>
              Apply Filters
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
