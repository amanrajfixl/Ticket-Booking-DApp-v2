import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const heroSlides = [
  {
    id: 1,
    title: "Web3 Music Festival 2025",
    description: "Experience the future of live music with blockchain-powered ticketing. Join thousands of fans for an unforgettable weekend.",
    date: "Dec 15-17, 2025",
    location: "Los Angeles, CA",
    price: "0.08 ETH",
    image: "https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=1920",
    eventId: "1"
  },
  {
    id: 2,
    title: "NFT Art Gallery Opening",
    description: "Exclusive premiere of digital art masterpieces. Meet renowned artists and collectors in this groundbreaking exhibition.",
    date: "Nov 20, 2025",
    location: "New York, NY",
    price: "0.02 ETH",
    image: "https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=1920",
    eventId: "2"
  },
  {
    id: 3,
    title: "Blockchain Developer Summit",
    description: "Connect with industry leaders and learn cutting-edge Web3 development techniques. Limited seats available.",
    date: "Dec 1-3, 2025",
    location: "Austin, TX",
    price: "0.15 ETH",
    image: "https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?auto=compress&cs=tinysrgb&w=1920",
    eventId: "3"
  },
  {
    id: 4,
    title: "DeFi Conference 2025",
    description: "Explore the future of decentralized finance with top protocols and investors. Network with DeFi pioneers.",
    date: "Jan 10-12, 2026",
    location: "Miami, FL",
    price: "0.12 ETH",
    image: "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1920",
    eventId: "4"
  }
];

export function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const nextSlide = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    setTimeout(() => setIsTransitioning(false), 500);
  }, [isTransitioning]);

  const prevSlide = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
    setTimeout(() => setIsTransitioning(false), 500);
  }, [isTransitioning]);

  const goToSlide = (index: number) => {
    if (isTransitioning || index === currentSlide) return;
    setIsTransitioning(true);
    setCurrentSlide(index);
    setTimeout(() => setIsTransitioning(false), 500);
  };

  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  return (
    <section className="relative h-screen w-full overflow-hidden">
      {/* Slides */}
      {heroSlides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
          }`}
        >
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          </div>

          {/* Content */}
          <div className="relative sm:px-10  h-full flex items-end pb-20 md:pb-24">
            <div className="container px-4 md:px-6">
              <div className="max-w-2xl space-y-4 md:space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-sm text-white/80">
                    <span>{slide.date}</span>
                    <span>•</span>
                    <span>{slide.location}</span>
                  </div>
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight">
                    {slide.title}
                  </h1>
                </div>

                <p className="text-base md:text-lg text-white/90 max-w-xl leading-relaxed">
                  {slide.description}
                </p>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm text-white/70">Starting from</span>
                    <span className="text-2xl md:text-3xl font-bold text-white">
                      {slide.price}
                    </span>
                  </div>
                  <Link to={`/events/${slide.eventId}`}>
                    <Button
                      size="lg"
                      className="bg-white text-black hover:bg-white/90 font-semibold px-8"
                    >
                      Book Tickets
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        disabled={isTransitioning}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white backdrop-blur-sm transition-all disabled:opacity-50 hidden md:block"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={nextSlide}
        disabled={isTransitioning}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white backdrop-blur-sm transition-all disabled:opacity-50 hidden md:block"
        aria-label="Next slide"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-1 rounded-full transition-all ${
              index === currentSlide
                ? "w-8 bg-white"
                : "w-6 bg-white/50 hover:bg-white/75"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
