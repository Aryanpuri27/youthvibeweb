import { useGSAP } from "@gsap/react";
import { flavorlists } from "../constants";
import gsap from "gsap";
import { useRef, useState, useEffect } from "react";
import { useMediaQuery } from "react-responsive";
import { Link } from "react-router-dom";
import { getEvents } from "../services/api";

const FlavorSlider = () => {
  const sliderRef = useRef();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [slides, setSlides] = useState(flavorlists);

  const isTablet = useMediaQuery({
    query: "(max-width: 1024px)",
  });

  const isMobile = useMediaQuery({
    query: "(max-width: 768px)",
  });

  // Handle touch events for mobile swiping
  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && currentIndex < slides.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
    if (isRightSwipe && currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // Auto-advance slides on mobile for better UX
  useEffect(() => {
    if (isMobile) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % slides.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isMobile, currentIndex, slides.length]);

  useEffect(() => {
    const fetchCompetitions = async () => {
      try {
        const data = await getEvents();
        const rotationPool = flavorlists.map((f) => f.rotation || "");

        const mapped = (data.events || []).map((event, idx) => {
          const fallback = flavorlists[idx % flavorlists.length];
          return {
            name: event.name,
            src:
              event.posterUrl ||
              event.subEvents?.[0]?.posterUrl ||
              fallback.src,
            rotation: rotationPool[idx % rotationPool.length],
            slug: event.slug,
          };
        });

        if (mapped.length) {
          setSlides(mapped);
          setCurrentIndex(0);
        }
      } catch (err) {
        console.error("Failed to load competitions for slider", err);
      }
    };

    fetchCompetitions();
  }, []);

  useGSAP(() => {
    const scrollAmount = sliderRef.current?.scrollWidth - window.innerWidth;

    // Only apply desktop scroll animation for large screens
    if (!isTablet && !isMobile && scrollAmount > 0) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".flavor-section",
          start: "2% top",
          end: `+=${scrollAmount + 1500}px`,
          scrub: true,
          pin: true,
        },
      });

      tl.to(".flavor-section", {
        x: `-${scrollAmount + 1500}px`,
        ease: "power1.inOut",
      });
    }

    // Text animation - works for all screen sizes
    if (!isMobile) {
      const titleTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".flavor-section",
          start: "top top",
          end: "bottom 80%",
          scrub: true,
        },
      });

      titleTl
        .to(".first-text-split", {
          xPercent: -30,
          ease: "power1.inOut",
        })
        .to(
          ".flavor-text-scroll",
          {
            xPercent: -22,
            ease: "power1.inOut",
          },
          "<"
        )
        .to(
          ".second-text-split",
          {
            xPercent: -10,
            ease: "power1.inOut",
          },
          "<"
        );
    }
  }, [isTablet, isMobile]);

  return (
    <div ref={sliderRef} className="slider-wrapper">
      {isMobile ? (
        // Mobile version with swipe functionality
        <div
          className="relative overflow-hidden w-full h-[60vh]"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex transition-transform duration-500 ease-in-out h-full"
            style={{
              transform: `translateX(-${currentIndex * 100}%)`,
            }}
          >
            {slides.map((flavor) => (
              <div
                key={flavor.slug || flavor.name}
                className="flex-none w-full h-full relative flex items-center justify-center"
              >
                <Link
                  to={`/events/${flavor.slug || flavor.name}`}
                  className="relative w-80 h-96 mx-auto block"
                >
                  <img
                    src={flavor.src}
                    alt={flavor.name}
                    className="absolute bottom-0 object-cover w-full h-full rounded-2xl shadow-2xl"
                  />
                  <h1 className="absolute bottom-5 left-5 text-milk text-2xl font-semibold uppercase tracking-tighter bg-black bg-opacity-50 px-4 py-2 rounded-lg">
                    {flavor.name}
                  </h1>
                </Link>
              </div>
            ))}
          </div>

          {/* Mobile indicators */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? "bg-white scale-125"
                    : "bg-white bg-opacity-50"
                }`}
              />
            ))}
          </div>

          {/* Mobile navigation arrows */}
          <button
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full disabled:opacity-30"
            disabled={currentIndex === 0}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <button
            onClick={() =>
              setCurrentIndex(Math.min(slides.length - 1, currentIndex + 1))
            }
            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full disabled:opacity-30"
            disabled={currentIndex === slides.length - 1}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
      ) : (
        // Desktop/Tablet version
        <div className="flavors">
          {slides.map((flavor, idx) => (
            <div
              key={flavor.slug || flavor.name}
              className={`relative z-30 lg:w-[50vw] w-96 lg:h-[70vh] md:w-[90vw] md:h-[50vh] h-80 flex-none ${
                flavor.rotation || flavorlists[idx % flavorlists.length].rotation
              }`}
            >
              <Link to={`/events/${flavor.slug || flavor.name}`} className="block size-full">
                <img
                  src={flavor.src}
                  alt={flavor.name}
                  className="absolute bottom-0 object-cover size-full"
                />
                <h1 className="absolute md:bottom-10 md:left-10 bottom-5 left-5 text-milk md:text-6xl text-3xl font-semibold uppercase tracking-tighter">
                  {flavor.name}
                </h1>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FlavorSlider;
