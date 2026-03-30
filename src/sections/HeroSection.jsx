import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { SplitText } from "gsap/all";
import { useMediaQuery } from "react-responsive";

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
        "-=0.5",
      )
      .from(
        titleSplit.chars,
        {
          yPercent: 200,
          stagger: 0.02,
          ease: "power2.out",
        },
        "-=0.5",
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
            className="hero-text-scroll"
          >
            <div className="hero-subtitle ">
              {/* <h1 className="text-red">YOUTHVIBE</h1> */}
              <img
                src="/images/yv4.png"
                alt="youthvibe"
                className="w-[600px]"
              />
            </div>
          </div>

          <h2 className="text-white mt-6 font-medium text-center">
            A CULTURAL MOVEMENT <br /> IGNITING PASSION & CREATIVITY
          </h2>

          <a href="https://app.macbease.com/tickets/69c0d7ab34b336354eee722d">
            <div className="hero-button">
              <p>Join the Movement</p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
