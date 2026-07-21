import React, { useCallback, useEffect } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';

interface AutoCarouselProps {
  children: React.ReactNode[];
  autoplayInterval?: number;
}

const AutoCarousel: React.FC<AutoCarouselProps> = ({
  children,
  autoplayInterval = 3000,
}) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'start',
    slidesToScroll: 1,
    containScroll: 'trimSnaps',
  });

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  // Autoplay functionality
  useEffect(() => {
    if (!emblaApi) return;

    let timer: number;
    const play = () => {
      timer = window.setInterval(() => {
        emblaApi.scrollNext();
      }, autoplayInterval);
    };

    const stop = () => {
      window.clearInterval(timer);
    };

    play();

    // Event listeners for pause on hover
    const emblaRoot = emblaApi.rootNode();
    emblaRoot.addEventListener('mouseenter', stop);
    emblaRoot.addEventListener('mouseleave', play);

    return () => {
      stop();
      emblaRoot.removeEventListener('mouseenter', stop);
      emblaRoot.removeEventListener('mouseleave', play);
    };
  }, [emblaApi, autoplayInterval]);

  return (
    <div className="relative group w-full">
      {/* Carousel Container */}
      <div className="overflow-hidden w-full cursor-grab active:cursor-grabbing" ref={emblaRef}>
        <div className="flex gap-4 sm:gap-6">
          {children.map((child, idx) => (
            <div
              key={idx}
              className="flex-[0_0_80%] sm:flex-[0_0_45%] lg:flex-[0_0_22%] min-w-0"
            >
              {child}
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Buttons */}
      <Button
        variant="outline"
        size="icon"
        onClick={scrollPrev}
        className="absolute -left-4 top-1/2 -translate-y-1/2 rounded-full w-10 h-10 bg-black/80 hover:bg-[#D4AF37] hover:text-black border-white/10 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 hidden sm:flex"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        onClick={scrollNext}
        className="absolute -right-4 top-1/2 -translate-y-1/2 rounded-full w-10 h-10 bg-black/80 hover:bg-[#D4AF37] hover:text-black border-white/10 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 hidden sm:flex"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5" />
      </Button>
    </div>
  );
};

export default AutoCarousel;
