// Event Details Page - Connected to API
import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PublicNavBar from "./PublicNavBar";
import { getEventBySlug } from "../services/api";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ limitCallbacks: true });
ScrollTrigger.defaults({ invalidateOnRefresh: true, fastScrollEnd: true });

const EventDetailsPage = () => {
  const { competitionId, eventId } = useParams();
  const [competition, setCompetition] = useState(null);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const heroRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setLoading(true);
        const data = await getEventBySlug(competitionId);

        // Transform competition data
        const transformedCompetition = {
          id: data.event.slug,
          name: data.event.name,
          icon: data.event.icon || "🎭",
          registrationFee:
            data.event.basePrice ?? data.event.pricePerMember ?? "TBD",
          totalPrize: data.event.totalPrize || "TBD",
        };
        setCompetition(transformedCompetition);

        // Find and transform the specific sub-event
        const subEvent = data.event.subEvents?.find((s) => s.slug === eventId);
        if (subEvent) {
          setEvent({
            id: subEvent.slug,
            name: subEvent.name,
            tagline: subEvent.tagline || "",
            poster: subEvent.posterUrl,
            description: subEvent.description || "",
            minMembers: subEvent.minMembers,
            maxMembers: subEvent.maxMembers,
            registrationFee:
              data.event.basePrice ?? subEvent.registrationFee ?? "TBD",
            prizePool: data.event.totalPrize || subEvent.prizePool || "TBD",
            date: subEvent.date
              ? new Date(subEvent.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "TBD",
            time: subEvent.time || "TBD",
            venue: subEvent.venue || "TBD",
            duration: subEvent.duration || "TBD",
            deadline: subEvent.deadline
              ? new Date(subEvent.deadline).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "TBA",
            coordinator: {
              name: subEvent.coordinatorName || "TBD",
              phone: subEvent.coordinatorPhone || "TBD",
            },
            guidelines: subEvent.guidelines
              ? subEvent.guidelines.split("\n").filter(Boolean)
              : [],
            judgingCriteria: subEvent.judgingCriteria || [],
            rulebookUrl: subEvent.rulebookUrl,
            prizes: subEvent.prizes || {},
          });
        } else {
          setError("Sub-event not found");
        }
      } catch (err) {
        console.error("Failed to fetch event details:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchEventDetails();
  }, [competitionId, eventId]);

  useGSAP(() => {
    if (!event || loading) return;

    // Hero parallax effect
    gsap.to(".hero-image", {
      yPercent: 30,
      ease: "none",
      scrollTrigger: {
        trigger: heroRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
        anticipatePin: 0.5,
      },
    });

    // Hero content fade in
    gsap.from(".hero-content", {
      opacity: 0,
      y: 60,
      duration: 1,
      ease: "power3.out",
      delay: 0.2,
      clearProps: "all",
    });

    // Hero overlay gradient animation
    gsap.from(".hero-overlay", {
      opacity: 0,
      duration: 1.5,
      ease: "power2.out",
    });

    // Info cards stagger animation
    gsap.from(".info-card", {
      opacity: 0,
      y: 40,
      duration: 0.6,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".info-cards-container",
        start: "top 80%",
        once: true,
        toggleActions: "play none none none",
      },
    });

    // Section animations
    gsap.from(".section-animate", {
      opacity: 0,
      y: 50,
      duration: 0.7,
      stagger: 0.15,
      ease: "power2.out",
      scrollTrigger: {
        trigger: contentRef.current,
        start: "top 70%",
        once: true,
        toggleActions: "play none none none",
      },
    });

    // Registration card slide in
    gsap.fromTo(
      ".registration-card",
      { opacity: 0, x: 50 },
      {
        opacity: 1,
        x: 0,
        duration: 0.8,
        ease: "power3.out",
        immediateRender: false,
        scrollTrigger: {
          trigger: ".registration-card",
          start: "top 90%",
          once: true,
          toggleActions: "play none none none",
        },
      },
    );
  }, [event, loading]);

  useEffect(() => {
    // Ensure ScrollTrigger recalculates positions once data and images are in place
    if (!loading) {
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }, [loading, event]);

  useEffect(() => {
    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (loading) {
    return (
      <section className="min-h-screen bg-milk">
        <PublicNavBar variant="light" animate={false} />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-light-brown border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-dark-brown/60 font-paragraph">Loading...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error || !event || !competition) {
    return (
      <section className="min-h-screen bg-milk">
        <PublicNavBar variant="light" animate={false} />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-dark-brown mb-4">
              Event Not Found
            </h1>
            <p className="text-dark-brown/60 mb-4">
              {error || "Event not found"}
            </p>
            <Link to="/events" className="text-mid-brown hover:underline">
              ← Back to Events
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-milk">
      {/* Shared Nav - Transparent over hero */}
      <PublicNavBar variant="dark" animate={false} />

      {/* Hero Section with Full-width Image */}
      <div
        ref={heroRef}
        className="relative h-[70vh] min-h-[500px] overflow-hidden"
      >
        {/* Background Image with Parallax */}
        <div className="hero-image absolute inset-0 w-full h-[130%] -top-[15%]">
          <img
            src={
              event.poster || `https://picsum.photos/seed/${event.id}/1920/1080`
            }
            alt={event.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Gradient Overlay */}
        <div className="hero-overlay absolute inset-0 bg-gradient-to-t from-dark-brown via-dark-brown/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-dark-brown/40 to-transparent" />

        {/* Floating Particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-light-brown/30 rounded-full animate-pulse" />
          <div
            className="absolute top-1/3 right-1/3 w-3 h-3 bg-milk/20 rounded-full animate-pulse"
            style={{ animationDelay: "0.5s" }}
          />
          <div
            className="absolute bottom-1/3 left-1/2 w-2 h-2 bg-light-brown/20 rounded-full animate-pulse"
            style={{ animationDelay: "1s" }}
          />
        </div>

        {/* Hero Content */}
        <div className="hero-content absolute inset-0 flex items-end">
          <div className="max-w-6xl mx-auto px-6 pb-16 w-full">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-milk/60 font-paragraph mb-4">
              <Link to="/events" className="hover:text-milk transition-colors">
                Events
              </Link>
              <span className="text-milk/40">→</span>
              <Link
                to={`/events/${competition.id}`}
                className="hover:text-milk transition-colors"
              >
                {competition.name}
              </Link>
              <span className="text-milk/40">→</span>
              <span className="text-milk">{event.name}</span>
            </div>

            {/* Title Section */}
            <div className="flex items-start gap-4 mb-4">
              <div className="w-16 h-16 bg-milk/10 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-milk/20">
                <span className="text-3xl">{competition.icon}</span>
              </div>
              <div>
                <p className="text-light-brown text-sm font-bold uppercase tracking-widest mb-1">
                  {competition.name}
                </p>
                <h1 className="text-4xl md:text-6xl font-bold text-milk tracking-tight">
                  {event.name}
                </h1>
              </div>
            </div>

            {/* Tagline */}
            {event.tagline && (
              <p className="text-milk/80 font-paragraph text-lg max-w-2xl mb-6">
                {event.tagline}
              </p>
            )}

            {/* Quick Stats Pills */}
            <div className="flex flex-wrap gap-3">
              <div className="px-4 py-2 bg-milk/10 backdrop-blur-sm rounded-full border border-milk/20 flex items-center gap-2">
                <span className="text-light-brown">📅</span>
                <span className="text-milk font-medium text-sm">
                  {event.date}
                </span>
              </div>
              <div className="px-4 py-2 bg-milk/10 backdrop-blur-sm rounded-full border border-milk/20 flex items-center gap-2">
                <span className="text-light-brown">⏰</span>
                <span className="text-milk font-medium text-sm">
                  {event.time}
                </span>
              </div>
              <div className="px-4 py-2 bg-milk/10 backdrop-blur-sm rounded-full border border-milk/20 flex items-center gap-2">
                <span className="text-light-brown">📍</span>
                <span className="text-milk font-medium text-sm">
                  {event.venue}
                </span>
              </div>
              <div className="px-4 py-2 bg-light-brown/20 backdrop-blur-sm rounded-full border border-light-brown/30 flex items-center gap-2">
                <span>🏆</span>
                <span className="text-light-brown font-bold text-sm">
                  {event.prizePool}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div ref={contentRef} className="relative z-10 -mt-8">
        <div className="max-w-6xl mx-auto px-6">
          {/* Info Cards Row */}
          <div className="info-cards-container grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            <div className="info-card bg-white p-5 rounded-2xl shadow-lg shadow-dark-brown/5 border border-dark-brown/5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="w-10 h-10 bg-light-brown/10 rounded-xl flex items-center justify-center mb-3">
                <span className="text-xl">📅</span>
              </div>
              <span className="text-dark-brown/40 text-xs font-paragraph uppercase tracking-wide">
                Date
              </span>
              <p className="text-dark-brown font-bold text-lg">{event.date}</p>
            </div>
            <div className="info-card bg-white p-5 rounded-2xl shadow-lg shadow-dark-brown/5 border border-dark-brown/5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="w-10 h-10 bg-mid-brown/10 rounded-xl flex items-center justify-center mb-3">
                <span className="text-xl">⏰</span>
              </div>
              <span className="text-dark-brown/40 text-xs font-paragraph uppercase tracking-wide">
                Time
              </span>
              <p className="text-dark-brown font-bold text-lg">{event.time}</p>
            </div>
            <div className="info-card bg-white p-5 rounded-2xl shadow-lg shadow-dark-brown/5 border border-dark-brown/5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="w-10 h-10 bg-red-brown/10 rounded-xl flex items-center justify-center mb-3">
                <span className="text-xl">📍</span>
              </div>
              <span className="text-dark-brown/40 text-xs font-paragraph uppercase tracking-wide">
                Venue
              </span>
              <p className="text-dark-brown font-bold text-lg">{event.venue}</p>
            </div>
            <div className="info-card bg-white p-5 rounded-2xl shadow-lg shadow-dark-brown/5 border border-dark-brown/5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="w-10 h-10 bg-dark-brown/10 rounded-xl flex items-center justify-center mb-3">
                <span className="text-xl">⏱️</span>
              </div>
              <span className="text-dark-brown/40 text-xs font-paragraph uppercase tracking-wide">
                Duration
              </span>
              <p className="text-dark-brown font-bold text-lg">
                {event.duration}
              </p>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid lg:grid-cols-3 gap-8 pb-16">
            {/* Left - Event Info */}
            <div className="lg:col-span-2 space-y-8">
              {/* Description Section */}
              <div className="section-animate bg-white p-8 rounded-3xl shadow-lg shadow-dark-brown/5 border border-dark-brown/5">
                <h3 className="text-2xl font-bold text-dark-brown mb-4 flex items-center gap-3">
                  <span className="w-10 h-10 bg-gradient-to-br from-light-brown to-mid-brown rounded-xl flex items-center justify-center text-milk">
                    📖
                  </span>
                  About This Event
                </h3>
                <p className="text-dark-brown/70 font-paragraph text-lg leading-relaxed">
                  {event.description}
                </p>
              </div>

              {/* Coordinator */}
              <div className="section-animate bg-white p-8 rounded-3xl shadow-lg shadow-dark-brown/5 border border-dark-brown/5">
                <h3 className="text-2xl font-bold text-dark-brown mb-6 flex items-center gap-3">
                  <span className="w-10 h-10 bg-gradient-to-br from-mid-brown to-dark-brown rounded-xl flex items-center justify-center text-milk">
                    👤
                  </span>
                  Event Coordinator
                </h3>
                <div className="flex items-center gap-6 p-4 bg-milk rounded-2xl">
                  <div className="w-16 h-16 bg-gradient-to-br from-light-brown to-mid-brown rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="text-3xl">👨‍💼</span>
                  </div>
                  <div>
                    <p className="font-bold text-dark-brown text-xl">
                      {event.coordinator.name}
                    </p>
                    <a
                      href={`tel:${event.coordinator.phone}`}
                      className="text-mid-brown font-paragraph text-lg hover:text-dark-brown transition-colors flex items-center gap-2 mt-1"
                    >
                      <span>📞</span> {event.coordinator.phone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Guidelines */}
              {event.guidelines.length > 0 && (
                <div className="section-animate bg-white p-8 rounded-3xl shadow-lg shadow-dark-brown/5 border border-dark-brown/5">
                  <h3 className="text-2xl font-bold text-dark-brown mb-6 flex items-center gap-3">
                    <span className="w-10 h-10 bg-gradient-to-br from-red-brown to-dark-brown rounded-xl flex items-center justify-center text-milk">
                      📋
                    </span>
                    Guidelines & Rules
                  </h3>
                  <ul className="space-y-4">
                    {event.guidelines.map((rule, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-4 p-4 bg-milk rounded-xl hover:bg-light-brown/10 transition-colors group"
                      >
                        <span className="w-8 h-8 bg-dark-brown text-milk rounded-lg flex items-center justify-center font-bold text-sm shrink-0 group-hover:bg-mid-brown transition-colors">
                          {i + 1}
                        </span>
                        <span className="font-paragraph text-dark-brown/80 leading-relaxed pt-1">
                          {rule}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Judging Criteria */}
              {event.judgingCriteria.length > 0 && (
                <div className="section-animate bg-white p-8 rounded-3xl shadow-lg shadow-dark-brown/5 border border-dark-brown/5">
                  <h3 className="text-2xl font-bold text-dark-brown mb-6 flex items-center gap-3">
                    <span className="w-10 h-10 bg-gradient-to-br from-light-brown to-mid-brown rounded-xl flex items-center justify-center text-milk">
                      ⚖️
                    </span>
                    Judging Criteria
                  </h3>
                  <div className="space-y-4">
                    {event.judgingCriteria.map((criteria, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-4 bg-milk rounded-xl group hover:bg-light-brown/10 transition-colors"
                      >
                        <span className="font-paragraph text-dark-brown/80 font-medium">
                          {criteria.name}
                        </span>
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-2 bg-dark-brown/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-light-brown to-mid-brown rounded-full transition-all duration-500"
                              style={{ width: `${criteria.weight}%` }}
                            />
                          </div>
                          <span className="font-bold text-mid-brown w-12 text-right">
                            {criteria.weight}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Rulebook Download */}
              {event.rulebookUrl && (
                <div className="section-animate bg-gradient-to-br from-dark-brown to-mid-brown p-8 rounded-3xl shadow-xl relative overflow-hidden">
                  {/* Background Pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-milk rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-light-brown rounded-full blur-2xl" />
                  </div>

                  <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-milk/10 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-milk/20">
                        <span className="text-3xl">📄</span>
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-milk">
                          Event Rulebook
                        </h3>
                        <p className="text-milk/70 font-paragraph">
                          Download complete rules and regulations
                        </p>
                      </div>
                    </div>
                    <a
                      href={event.rulebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-8 py-4 bg-milk text-dark-brown font-bold rounded-xl hover:bg-light-brown hover:scale-105 transition-all duration-300 shadow-lg flex items-center gap-2"
                    >
                      <span>Download PDF</span>
                      <span>↓</span>
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Right - Registration Card */}
            <div className="lg:col-span-1">
              <div className="registration-card bg-white p-8 rounded-3xl shadow-xl shadow-dark-brown/10 border border-dark-brown/5 sticky top-24 relative z-20">
                {/* Header */}
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-light-brown to-mid-brown rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <span className="text-3xl">🎫</span>
                  </div>
                  <h3 className="text-2xl font-bold text-dark-brown">
                    Register Now
                  </h3>
                  <p className="text-dark-brown/50 font-paragraph text-sm mt-1">
                    Secure your spot today
                  </p>
                </div>

                {/* Registration Info */}
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center p-4 bg-milk rounded-xl">
                    <span className="text-dark-brown/60 font-paragraph">
                      Registration Fee (Competition)
                    </span>
                    <span className="text-dark-brown font-bold text-xl">
                      ₹{event.registrationFee}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-milk rounded-xl">
                    <span className="text-dark-brown/60 font-paragraph">
                      Team Size
                    </span>
                    <span className="text-dark-brown font-bold">
                      {event.minMembers === event.maxMembers
                        ? event.minMembers
                        : `${event.minMembers} - ${event.maxMembers}`}{" "}
                      members
                    </span>
                  </div>
                </div>

                {/* Prize Pool Highlight */}
                <div className="bg-gradient-to-br from-light-brown/20 to-mid-brown/20 p-6 rounded-2xl mb-6 border border-light-brown/30">
                  <p className="text-dark-brown/60 font-paragraph text-sm text-center mb-2">
                    Total Prize Pool
                  </p>
                  <p className="text-3xl font-bold text-dark-brown text-center">
                    {event.prizePool}
                  </p>
                </div>

                {/* Prizes Breakdown */}
                <div className="bg-milk p-5 rounded-2xl mb-6">
                  <p className="text-xs font-paragraph text-dark-brown/50 uppercase tracking-wide mb-4 text-center">
                    Prize Distribution
                  </p>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-white rounded-xl border border-yellow-200">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🥇</span>
                        <span className="text-dark-brown/70 font-paragraph">
                          1st Place
                        </span>
                      </div>
                      <span className="font-bold text-dark-brown">
                        {event.prizes?.first || "TBA"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white rounded-xl border border-gray-200">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🥈</span>
                        <span className="text-dark-brown/70 font-paragraph">
                          2nd Place
                        </span>
                      </div>
                      <span className="font-bold text-dark-brown">
                        {event.prizes?.second || "TBA"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white rounded-xl border border-orange-200">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🥉</span>
                        <span className="text-dark-brown/70 font-paragraph">
                          3rd Place
                        </span>
                      </div>
                      <span className="font-bold text-dark-brown">
                        {event.prizes?.third || "TBA"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* CTA Button */}
                <a
                  href="https://unstop.com/college-fests/youthvibe-2026-lovely-professional-university-lpu-punjab-446710"
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full py-4 bg-gradient-to-r from-dark-brown to-mid-brown text-milk font-bold text-center text-lg rounded-xl hover:shadow-xl hover:scale-[1.02] transition-all duration-300 relative overflow-hidden group"
                >
                  <span className="relative z-10">Register on Unstop</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-mid-brown to-dark-brown opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </a>

                {/* Deadline */}
                <div className="mt-4 p-3 bg-red/5 border border-red/20 rounded-xl">
                  <p className="text-xs text-center font-paragraph text-dark-brown/60">
                    ⏰ Registration closes{" "}
                    <span className="font-bold text-red">{event.deadline}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-dark-brown py-8 px-6 mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <img src="/images/yv4.png" alt="YouthVibe" className="h-8" />
          <div className="flex gap-6">
            <Link
              to="/"
              className="text-milk/60 hover:text-milk text-sm font-paragraph"
            >
              Home
            </Link>
            <Link
              to="/events"
              className="text-milk/60 hover:text-milk text-sm font-paragraph"
            >
              Events
            </Link>
          </div>
          <p className="text-milk/40 text-xs font-paragraph">
            © 2026 YouthVibe
          </p>
        </div>
      </footer>
    </section>
  );
};

export default EventDetailsPage;
