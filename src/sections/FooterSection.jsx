import { useMediaQuery } from "react-responsive";

const FooterSection = () => {
  const isMobile = useMediaQuery({
    query: "(max-width: 768px)",
  });

  return (
    <section className="footer-section">
      <div className="2xl:h-[110dvh] relative md:pt-[20vh] pt-[10vh]">
        <div className="overflow-hidden z-10">
          <h1 className="general-title text-center text-milk py-5">
            #YOUTHVIBEENERGY
          </h1>
        </div>

        <div className="flex-center gap-5 relative z-10 md:mt-20 mt-5">
          <div className="social-btn hover:scale-110 transition-transform duration-300">
            <a href="https://www.youtube.com/@YouthVibe">
              <img src="./images/yt.svg" alt="YouTube" />
            </a>
          </div>
          <div className="social-btn hover:scale-110 transition-transform duration-300">
            <a href="https://www.instagram.com/youthvibe.lpu/">
              <img src="./images/insta.svg" alt="Instagram" />
            </a>
          </div>
          {/* <div className="social-btn hover:scale-110 transition-transform duration-300">
            <img src="./images/tiktok.svg" alt="TikTok" />
          </div> */}
        </div>

        <div className="mt-40 md:px-10 px-5 flex gap-10 md:flex-row flex-col justify-between text-milk font-paragraph md:text-lg font-medium">
          <div className="flex items-start md:gap-16 gap-8">
            <div className="flex flex-col gap-2 min-w-[160px]">
              <h3 className="font-bold text-xl mb-4">About</h3>
              <a
                href="https://dyc.youthvibelpu.com/about"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-300 cursor-pointer transition-colors"
              >
                Our Story
              </a>
              <a
                href="https://dyc.youthvibelpu.com/about#team"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-300 cursor-pointer transition-colors"
              >
                Team
              </a>
              <a
                href="https://dyc.youthvibelpu.com/join-us"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-300 cursor-pointer transition-colors"
              >
                Join Us
              </a>
            </div>

            <div className="flex flex-col gap-2 min-w-[160px]">
              <h3 className="font-bold text-xl mb-4">Events</h3>
              <a
                href="https://dyc.youthvibelpu.com/magnitude"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-300 cursor-pointer transition-colors"
              >
                Magnitude 25
              </a>
              <a
                href="https://dyc.youthvibelpu.com/tedx"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-300 cursor-pointer transition-colors"
              >
                TEDxLPU
              </a>
              <a
                href="https://unstop.com/college-fests/youthvibe-2026-lovely-professional-university-lpu-punjab-446710"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-300 cursor-pointer transition-colors"
              >
                Register Now
              </a>
              <a
                href="https://dyc.youthvibelpu.com/sponsors"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-300 cursor-pointer transition-colors"
              >
                Sponsors
              </a>
            </div>

            <div className="flex flex-col gap-2 min-w-[160px]">
              <h3 className="font-bold text-xl mb-4">Support</h3>
              <a
                href="https://dyc.youthvibelpu.com/contact"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-300 cursor-pointer transition-colors"
              >
                Contact Us
              </a>
              <a
                href="https://dyc.youthvibelpu.com/help"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-300 cursor-pointer transition-colors"
              >
                Help & FAQ
              </a>
              <a
                href="https://dyc.youthvibelpu.com/feedback"
                target="_blank"
                rel="noreferrer"
                className="hover:text-orange-300 cursor-pointer transition-colors"
              >
                Feedback
              </a>
            </div>
          </div>

          <div className="md:max-w-lg space-y-4">
            <div className="space-y-1 text-sm text-gray-300">
              <p className="font-semibold text-milk">
                Department of Youth Capital
              </p>
              <a
                href="mailto:magnitude.dyc@gmail.com"
                className="hover:text-orange-300 transition-colors"
              >
                magnitude.dyc@gmail.com
              </a>
              <a
                href="tel:+917488312476"
                className="block hover:text-orange-300 transition-colors"
              >
                +91 7488312476 (Mon-Fri, 9am-6pm)
              </a>
              <p className="text-gray-400">
                Block 13 206, Lovely Professional University, Phagwara, Punjab
              </p>
            </div>

            <div className="md:max-w-lg">
              <h3 className="font-bold text-2xl mb-4">Stay Connected!</h3>
              <p className="text-gray-300 leading-relaxed">
                Join the YouthVibe community and get exclusive access to
                upcoming events, artist showcases, and creative opportunities.
                Be the first to know about dance battles, fashion shows, and art
                exhibitions!
              </p>
              <div className="flex justify-between items-center border-b-2 border-orange-400 py-5 md:mt-10 group hover:border-orange-300 transition-colors">
                <input
                  type="email"
                  placeholder="Enter your email to join the vibe"
                  className="w-full placeholder:font-sans placeholder:text-[#999999] bg-transparent focus:outline-none text-milk"
                />
                <img
                  src="/images/arrow.svg"
                  alt="arrow"
                  className="group-hover:translate-x-2 transition-transform duration-300"
                />
              </div>
              <p className="text-sm text-gray-400 mt-3">
                🎨 Get notified about artist spotlights and creative workshops
              </p>
            </div>
          </div>
        </div>

        {/* <div className="copyright-box">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🎪</span>
              <p>Copyright © 2025 YouthVibe - Empowering Creative Minds</p>
            </div>
            <div className="flex items-center gap-7">
              <p className="hover:text-orange-300 cursor-pointer transition-colors">
                Privacy Policy
              </p>
              <p className="hover:text-orange-300 cursor-pointer transition-colors">
                Terms of Service
              </p>
              <p className="hover:text-orange-300 cursor-pointer transition-colors">
                Code of Conduct
              </p>
            </div>
          </div>
          <div className="text-center mt-4 pt-4 border-t border-gray-700">
            <p className="text-sm text-gray-400">
              "Where Young Talent Meets Endless Possibilities" 🌟
            </p>
          </div>
        </div> */}
      </div>
    </section>
  );
};

export default FooterSection;
