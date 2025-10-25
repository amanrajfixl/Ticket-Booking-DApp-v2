import { cn } from "@/lib/cn";

type Props = {
  title: string;
  date: string;
  location: string;
  image?: string;
};

export function EventCard({ title, date, location, image }: Props) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))]">
      <div className="aspect-[4/3] w-full overflow-hidden">
        <img
          src={
            image ??
            `https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1400&auto=format&fit=crop`
          }
          alt={title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <h3 className="text-lg font-extrabold">{title}</h3>
      </div>

      {/* Hover reveal layer */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/20 to-transparent p-4 text-white",
          "opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        )}
      >
        <div className="rounded-lg bg-white/10 p-3 backdrop-blur">
          <p className="text-sm font-bold">{date}</p>
          <p className="text-xs opacity-90">{location}</p>
        </div>
      </div>
    </div>
  );
}
