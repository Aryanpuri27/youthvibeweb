import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { SplitText } from "gsap/all";
import { useMediaQuery } from "react-responsive";
import { triggerCenterConfetti, triggerSideCannonConfetti } from "../utils/confetti";

const HeroSection = () => {
  const isMobile = useMediaQuery({
    query: "(max-width: 768px)",
  });

  const isTablet = useMediaQuery({
    query: "(max-width: 1024px)",
  });

  useGSAP(() => {
    const titleSplit = SplitText.create(".hero-title", {
      type: "chars",
    });

    const tl = gsap.timeline({
      delay: 5,
    });

    tl.to(".hero-content", {
      opacity: 1,
      y: 0,
      ease: "power1.inOut",
    })
      .to(
        ".hero-text-scroll",
        {
          duration: 1,
          clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
          ease: "circ.out",
        },
        "-=0.5"
      )
      .from(
        titleSplit.chars,
        {
          yPercent: 200,
          stagger: 0.02,
          ease: "power2.out",
        },
        "-=0.5"
      )
      .call(() => {
        // Trigger center confetti behind logo
        triggerCenterConfetti();
        // Trigger side cannon confetti
        setTimeout(() => triggerSideCannonConfetti(), 200);
      })
      // Graffiti party animations - shoot out from center
      .fromTo(
        ".graffiti-1",
        {
          x: 0,
          y: 0,
          scale: 0,
          rotation: 0,
          opacity: 0,
        },
        {
          x: 0,
          y: 0,
          scale: 1.2,
          rotation: -720,
          opacity: 1,
          duration: 0.8,
          ease: "power2.out",
        },
        "-=0.3"
      )
      .fromTo(
        ".graffiti-2",
        {
          x: 0,
          y: 0,
          scale: 0,
          rotation: 0,
          opacity: 0,
        },
        {
          x: 0,
          y: 0,
          scale: 1.2,
          rotation: 720,
          opacity: 1,
          duration: 0.8,
          ease: "power2.out",
        },
        "-=0.7"
      )
      .fromTo(
        ".graffiti-3",
        {
          x: 0,
          y: 0,
          scale: 0,
          rotation: 0,
          opacity: 0,
        },
        {
          x: 0,
          y: 0,
          scale: 1.2,
          rotation: -540,
          opacity: 1,
          duration: 0.7,
          ease: "power2.out",
        },
        "-=0.7"
      )
      .fromTo(
        ".graffiti-4",
        {
          x: 0,
          y: 0,
          scale: 0,
          rotation: 0,
          opacity: 0,
        },
        {
          x: 0,
          y: 0,
          scale: 1.2,
          rotation: 540,
          opacity: 1,
          duration: 0.7,
          ease: "power2.out",
        },
        "-=0.7"
      )
      // Spray paint confetti burst
      .fromTo(
        ".graffiti-spray",
        {
          scale: 0,
          opacity: 0,
          x: 0,
          y: 0,
        },
        {
          scale: 1.5,
          opacity: 1,
          x: "random(-50, 50)",
          y: "random(-50, 50)",
          duration: 0.5,
          stagger: {
            each: 0.03,
            from: "center",
          },
          ease: "power3.out",
        },
        "-=0.5"
      )
      // Hold the celebration for a moment
      .to({}, { duration: 0.8 })
      // Fade out all graffiti elements
      .to(
        [".graffiti-1", ".graffiti-2", ".graffiti-3", ".graffiti-4"],
        {
          scale: 0.8,
          opacity: 0,
          duration: 0.6,
          ease: "power2.in",
        },
        "+=0"
      )
      .to(
        ".graffiti-spray",
        {
          scale: 0,
          opacity: 0,
          y: "+=30",
          duration: 0.5,
          stagger: 0.02,
          ease: "power2.in",
        },
        "-=0.5"
      );

    const heroTl = gsap.timeline({
      scrollTrigger: {
        trigger: ".hero-container",
        start: "1% top",
        end: "bottom top",
        scrub: true,
      },
    });
    heroTl.to(".hero-container", {
      rotate: 7,
      scale: 0.9,
      yPercent: 30,
      ease: "power1.inOut",
    });
  });

  return (
    <section className="bg-main-bg">
      <div className="hero-container">
        {isTablet ? (
          <>
            {isMobile && (
              <img
                src="/images/hero-bg-2.png"
                className="absolute  size-full object-cover"
              />
            )}
            {/* <img
              src="/images/hero-img.png"
              className="absolute bottom-0 left-1/2 -translate-x-1/2 object-auto"
            /> */}
          </>
        ) : (
          <video
            src="/videos/hero.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="w-full h-28 md:hidden"></div>
        <div className="hero-content opacity-0 ">
          <div className="overflow-hidden">
            <h1 className="hero-title">2026</h1>
          </div>
          <div
            style={{
              clipPath: "polygon(50% 0, 50% 0, 50% 100%, 50% 100%)",
            }}
            className="hero-text-scroll relative"
          >
            {/* Graffiti Elements */}
            <div className="graffiti-1 absolute -top-20 -left-16 md:-left-32 w-24 h-24 md:w-32 md:h-32 opacity-80">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#FF6B35" strokeWidth="8" strokeDasharray="5,5"/>
                <path d="M 30 50 Q 50 20, 70 50 Q 50 80, 30 50" fill="#FF6B35" opacity="0.6"/>
              </svg>
            </div>

            <div className="graffiti-2 absolute -top-24 -right-20 md:-right-40 w-28 h-28 md:w-40 md:h-40 opacity-80">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <path d="M 10 50 L 50 10 L 90 50 L 50 90 Z" fill="none" stroke="#00D9FF" strokeWidth="6" strokeDasharray="8,4"/>
                <circle cx="50" cy="50" r="20" fill="#00D9FF" opacity="0.5"/>
              </svg>
            </div>

            <div className="graffiti-3 absolute -bottom-16 -left-20 md:-left-36 w-20 h-20 md:w-28 md:h-28 opacity-80">
              <svg viewBox="0 0 100 100" className="w-full h-full rotate-45">
                <rect x="20" y="20" width="60" height="60" fill="none" stroke="#FFD23F" strokeWidth="7" strokeDasharray="3,3"/>
                <circle cx="50" cy="50" r="15" fill="#FFD23F" opacity="0.6"/>
              </svg>
            </div>

            <div className="graffiti-4 absolute -bottom-20 -right-24 md:-right-44 w-32 h-32 md:w-44 md:h-44 opacity-80">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <polygon points="50,5 95,75 5,75" fill="none" stroke="#EE4266" strokeWidth="6"/>
                <path d="M 50 25 L 70 60 L 30 60 Z" fill="#EE4266" opacity="0.5"/>
              </svg>
            </div>

            {/* Spray paint dots */}
            <div className="graffiti-spray absolute top-1/4 left-10 w-3 h-3 md:w-4 md:h-4 rounded-full bg-pink-500 opacity-70"></div>
            <div className="graffiti-spray absolute top-1/3 left-20 w-2 h-2 md:w-3 md:h-3 rounded-full bg-cyan-400 opacity-60"></div>
            <div className="graffiti-spray absolute top-2/3 left-16 w-2.5 h-2.5 rounded-full bg-yellow-400 opacity-70"></div>
            <div className="graffiti-spray absolute top-1/4 right-12 w-3 h-3 md:w-4 md:h-4 rounded-full bg-orange-500 opacity-60"></div>
            <div className="graffiti-spray absolute top-1/2 right-24 w-2 h-2 md:w-3 md:h-3 rounded-full bg-purple-500 opacity-70"></div>
            <div className="graffiti-spray absolute top-3/4 right-16 w-3 h-3 rounded-full bg-green-400 opacity-60"></div>
            <div className="graffiti-spray absolute bottom-1/4 left-1/4 w-2 h-2 rounded-full bg-red-500 opacity-50"></div>
            <div className="graffiti-spray absolute bottom-1/3 right-1/3 w-2.5 h-2.5 rounded-full bg-blue-400 opacity-60"></div>

            <div className="hero-subtitle ">
              {/* <h1 className="text-red">YOUTHVIBE</h1> */}
              <img src="/images/yv.png" alt="youthvibe" className="w-[600px]" />
            </div>
          </div>

          <h2 className="text-white mt-6 font-medium text-center">
            A CULTURAL MOVEMENT <br /> IGNITING PASSION & CREATIVITY
          </h2>

          <div className="hero-button">
            <p>Join the Movement</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
