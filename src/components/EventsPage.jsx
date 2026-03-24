// Events Page - Connected to API
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import PublicNavBar from "./PublicNavBar";
import { getEvents } from "../services/api";

const EventsPage = () => {
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const data = await getEvents();
        // Transform API data to match component structure
        const transformed = (data.events || []).map((event) => ({
          id: event.slug,
          name: event.name,
          tagline: event.tagline || "",
          icon: event.icon || "🎭",
          poster: event.posterUrl,
          description: event.description || "",
          totalPrize: event.totalPrize || "TBD",
          color: event.color,
          events: (event.subEvents || []).map((sub) => ({
            id: sub.slug,
            name: sub.name,
            tagline: sub.tagline || "",
            poster: sub.posterUrl,
            description: sub.description || "",
            minMembers: sub.minMembers,
            maxMembers: sub.maxMembers,
            registrationFee: sub.registrationFee,
            prizePool: sub.prizePool || "TBD",
            date: sub.date
              ? new Date(sub.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "TBD",
            time: sub.time || "TBD",
            venue: sub.venue || "TBD",
            coordinator: {
              name: sub.coordinatorName || "TBD",
              phone: sub.coordinatorPhone || "TBD",
            },
            guidelines: sub.guidelines
              ? sub.guidelines.split("\n").filter(Boolean)
              : [],
            judgingCriteria: sub.judgingCriteria || [],
            rulebookUrl: sub.rulebookUrl,
          })),
        }));
        setCompetitions(transformed);
      } catch (err) {
        console.error("Failed to fetch events:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  useGSAP(() => {
    if (loading) return;

    // Hero text animation
    gsap.from(".hero-text", {
      opacity: 0,
      y: 60,
      duration: 1,
      ease: "power4.out",
    });

    // Staggered card entrance with scale and rotation
    gsap.from(".comp-card", {
      opacity: 0,
      y: 80,
      scale: 0.9,
      rotateX: 15,
      duration: 0.8,
      stagger: {
        each: 0.1,
        from: "start",
      },
      ease: "power3.out",
      delay: 0.4,
    });

    // Floating animation for card icons
    gsap.to(".card-icon", {
      y: -8,
      duration: 2,
      ease: "power1.inOut",
      yoyo: true,
      repeat: -1,
      stagger: {
        each: 0.3,
        from: "random",
      },
    });

    // Shimmer effect on prize badges
    gsap.to(".prize-badge", {
      backgroundPosition: "200% center",
      duration: 3,
      ease: "none",
      repeat: -1,
      stagger: 0.2,
    });
  }, [loading]);

  const totalEvents = competitions.reduce((acc, c) => acc + c.events.length, 0);

  if (loading) {
    return (
      <section className="min-h-screen bg-milk">
        <PublicNavBar variant="light" animate={false} />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-light-brown border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-dark-brown/60 font-paragraph">
              Loading events...
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="min-h-screen bg-milk">
        <PublicNavBar variant="light" animate={false} />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-red-500 font-paragraph mb-4">
              Failed to load events
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-dark-brown text-milk rounded-full font-bold"
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-milk">
      {/* Shared Nav */}
      <PublicNavBar variant="light" animate={false} />

      {/* Hero */}
      <div className="pt-28 pb-16 px-6 relative overflow-hidden">
        {/* Animated background shapes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-light-brown/10 rounded-full blur-3xl animate-pulse" />
          <div
            className="absolute bottom-0 right-10 w-96 h-96 bg-mid-brown/10 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          />
        </div>

        <div className="max-w-6xl mx-auto text-center hero-text relative z-10">
          <div className="inline-block mb-6">
            <span className="px-4 py-2 bg-dark-brown/10 text-dark-brown/70 rounded-full text-sm font-paragraph">
              ✨ YouthVibe 2026
            </span>
          </div>
          <h1 className="text-6xl md:text-8xl font-bold text-dark-brown mb-6 tracking-tight">
            <span className="inline-block hover:scale-105 transition-transform duration-300 cursor-default">
              E
            </span>
            <span className="inline-block hover:scale-105 transition-transform duration-300 cursor-default">
              V
            </span>
            <span className="inline-block hover:scale-105 transition-transform duration-300 cursor-default">
              E
            </span>
            <span className="inline-block hover:scale-105 transition-transform duration-300 cursor-default">
              N
            </span>
            <span className="inline-block hover:scale-105 transition-transform duration-300 cursor-default">
              T
            </span>
            <span className="inline-block hover:scale-105 transition-transform duration-300 cursor-default">
              S
            </span>
          </h1>
          <p className="text-dark-brown/60 text-lg font-paragraph max-w-xl mx-auto">
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-dark-brown/5 rounded-full mr-2">
              <span className="w-2 h-2 bg-light-brown rounded-full animate-pulse" />
              {competitions.length} competitions
            </span>
            {/* <span className="inline-flex items-center gap-2 px-3 py-1 bg-dark-brown/5 rounded-full mr-2">
              <span
                className="w-2 h-2 bg-mid-brown rounded-full animate-pulse"
                style={{ animationDelay: "0.3s" }}
              />
              {totalEvents} events
            </span> */}
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-dark-brown/5 rounded-full">
              <span
                className="w-2 h-2 bg-red-brown rounded-full animate-pulse"
                style={{ animationDelay: "0.6s" }}
              />
              ₹5L+ prizes
            </span>
          </p>
        </div>
      </div>

      {/* Competitions Grid */}
      <div className="max-w-7xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {competitions.map((comp, index) => (
            <Link
              key={comp.id}
              to={`/events/${comp.id}`}
              className="comp-card group"
            >
              <div
                className="relative h-[420px] rounded-3xl overflow-hidden cursor-pointer
                  transition-all duration-500 ease-out
                  hover:scale-[1.02] hover:shadow-2xl hover:shadow-dark-brown/20"
              >
                {/* Background Image */}
                <img
                  src={
                    comp.poster ||
                    `https://picsum.photos/seed/${comp.id}/400/500`
                  }
                  alt={comp.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-dark-brown/90 via-dark-brown/40 to-transparent" />

                {/* Content */}
                <div className="absolute inset-0 p-6 flex flex-col justify-end">
                  {/* Title with Icon */}
                  <div className="flex items-center gap-2 mb-3">
                    <h3 className="text-2xl font-bold text-milk">
                      {comp.name}
                    </h3>
                    <span className="text-2xl">{comp.icon}</span>
                  </div>

                  {/* Stats Row */}
                  <div className="flex items-center gap-6 mb-4 text-sm">
                    {/* <span className="text-milk/90 font-semibold tracking-wide">
                      {comp.events.length} Events
                    </span> */}
                    <span className="text-milk/80 font-semibold tracking-wide">
                      ₹{comp.totalPrize}
                    </span>
                  </div>
                  {/* Explore Button */}
                  <button className="mt-2 w-full flex items-center justify-between px-6 py-3 bg-gradient-to-r from-dark-brown/80 to-mid-brown/80 hover:from-dark-brown hover:to-light-brown text-milk font-semibold rounded-full shadow-lg border-none transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-light-brown/40">
                    <span className="text-base">Explore now</span>
                    <span className="w-8 h-8 flex items-center justify-center rounded-full bg-milk/10 text-milk text-lg group-hover:bg-light-brown/30 transition-all duration-300">
                      →
                    </span>
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-dark-brown py-8 px-6">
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
            <Link
              to="/manager/login"
              className="text-milk/60 hover:text-milk text-sm font-paragraph"
            >
              Register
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

export default EventsPage;
