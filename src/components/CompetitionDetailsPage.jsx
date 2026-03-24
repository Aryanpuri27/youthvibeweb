// Competition Details Page - Connected to API
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import PublicNavBar from "./PublicNavBar";
import { getEventBySlug } from "../services/api";

const CompetitionDetailsPage = () => {
  const { competitionId } = useParams();
  const [competition, setCompetition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCompetition = async () => {
      try {
        setLoading(true);
        const data = await getEventBySlug(competitionId);
        // Transform API data
        const transformed = {
          id: data.event.slug,
          name: data.event.name,
          tagline: data.event.tagline || "",
          icon: data.event.icon || "🎭",
          poster: data.event.posterUrl,
          description: data.event.description || "",
          totalPrize: data.event.totalPrize || "TBD",
          competitionFee:
            data.event.basePrice ?? data.event.pricePerMember ?? "TBD",
          color: data.event.color,
          events: (data.event.subEvents || []).map((sub) => ({
            id: sub.slug,
            name: sub.name,
            tagline: sub.tagline || "",
            poster: sub.posterUrl,
            description: sub.description || "",
            minMembers: sub.minMembers,
            maxMembers: sub.maxMembers,
            registrationFee:
              data.event.basePrice ?? sub.registrationFee ?? "TBD",
            prizePool: data.event.totalPrize || sub.prizePool || "TBD",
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
        };
        setCompetition(transformed);
      } catch (err) {
        console.error("Failed to fetch competition:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCompetition();
  }, [competitionId]);

  useGSAP(() => {
    if (!competition || loading) return;
    gsap.from(".page-title", {
      opacity: 0,
      y: 30,
      duration: 0.6,
      ease: "power3.out",
    });
    gsap.from(".event-card", {
      opacity: 0,
      y: 20,
      duration: 0.4,
      stagger: 0.1,
      ease: "power2.out",
      delay: 0.2,
    });
  }, [competition, loading]);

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

  if (error || !competition) {
    return (
      <section className="min-h-screen bg-milk">
        <PublicNavBar variant="light" animate={false} />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-dark-brown mb-4">
              Not Found
            </h1>
            <p className="text-dark-brown/60 mb-4">
              {error || "Competition not found"}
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
      {/* Shared Nav */}
      <PublicNavBar variant="light" animate={false} />

      {/* Breadcrumb */}
      <div className="fixed top-20 left-0 right-0 z-40 bg-milk/95 backdrop-blur-sm border-b border-dark-brown/10">
        <div className="max-w-6xl mx-auto px-6 py-2">
          <Link
            to="/events"
            className="text-dark-brown/60 hover:text-dark-brown font-medium text-sm"
          >
            ← All Events
          </Link>
        </div>
      </div>

      {/* Header */}
      <div className="pt-28 pb-12 px-6 border-b border-dark-brown/10">
        <div className="max-w-6xl mx-auto page-title">
          <div className="flex items-center gap-4 mb-4">
            <span className="text-5xl">{competition.icon}</span>
            <div>
              <h1 className="text-5xl md:text-6xl font-bold text-dark-brown">
                {competition.name}
              </h1>
              <p className="text-dark-brown/50 font-paragraph mt-1">
                {competition.tagline}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-6 mt-6">
            <div className="bg-white px-4 py-2 rounded-lg border border-dark-brown/10">
              <span className="text-dark-brown/50 text-sm font-paragraph">
                Events
              </span>
              <p className="text-dark-brown font-bold">
                {competition.events.length}
              </p>
            </div>
            <div className="bg-white px-4 py-2 rounded-lg border border-dark-brown/10">
              <span className="text-dark-brown/50 text-sm font-paragraph">
                Total Prize
              </span>
              <p className="text-mid-brown font-bold">
                {competition.totalPrize}
              </p>
            </div>
            <div className="bg-white px-4 py-2 rounded-lg border border-dark-brown/10">
              <span className="text-dark-brown/50 text-sm font-paragraph">
                Registration Fee
              </span>
              <p className="text-dark-brown font-bold">
                ₹{competition.competitionFee}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Events Grid */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {competition.events.map((event) => (
            <Link
              key={event.id}
              to={`/events/${competition.id}/${event.id}`}
              className="event-card group"
            >
              <div className="bg-dark-brown rounded-3xl overflow-hidden hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 h-full">
                {/* Image Section */}
                <div className="relative bg-milk h-52 overflow-hidden">
                  <img
                    src={
                      event.poster ||
                      `https://picsum.photos/seed/${event.id}/400/300`
                    }
                    alt={event.name}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                  />
                  {/* Wave Divider */}
                  <svg
                    className="absolute -bottom-1 left-0 w-full h-12"
                    viewBox="0 0 400 50"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M0,50 L0,30 Q50,0 100,30 T200,30 T300,30 T400,30 L400,50 Z"
                      fill="#523122"
                    />
                  </svg>
                </div>
                {/* Content Section */}
                <div className="p-6 pt-2">
                  <h3 className="text-xl font-bold text-milk mb-2 group-hover:text-light-brown transition-colors">
                    {event.name}
                  </h3>
                  <p className="text-milk/60 text-sm font-paragraph mb-4 line-clamp-2">
                    {event.description}
                  </p>

                  {/* Info Row */}
                  <div className="flex items-center gap-4 mb-4 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="text-light-brown">📅</span>
                      <span className="text-milk/60 font-paragraph">
                        {event.date}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-light-brown">👥</span>
                      <span className="text-milk/60 font-paragraph">
                        {event.minMembers === event.maxMembers
                          ? event.minMembers
                          : `${event.minMembers}-${event.maxMembers}`}{" "}
                        members
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mb-4 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="text-light-brown">📍</span>
                      <span className="text-milk/60 font-paragraph">
                        {event.venue}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-light-brown">⏰</span>
                      <span className="text-milk/60 font-paragraph">
                        {event.time}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Row */}
                  <div className="flex items-center justify-between pt-4 border-t border-milk/10">
                    <div>
                      <p className="text-milk/40 text-xs font-paragraph">
                        Prize Pool
                      </p>
                      <span className="text-light-brown font-bold text-lg">
                        {event.prizePool}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-milk/40 text-xs font-paragraph">
                        Entry Fee
                      </p>
                      <span className="px-4 py-2 bg-milk/10 text-milk text-sm rounded-full font-medium inline-block group-hover:bg-light-brown group-hover:text-dark-brown transition-colors">
                        ₹{competition.competitionFee}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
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

export default CompetitionDetailsPage;
