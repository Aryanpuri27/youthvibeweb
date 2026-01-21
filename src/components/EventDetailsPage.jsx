// Event Details Page - Clean minimal design
import { useParams, Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { competitionsData } from "./EventsPage";

const EventDetailsPage = () => {
  const { competitionId, eventId } = useParams();
  const competition = competitionsData.find((c) => c.id === competitionId);
  const event = competition?.events.find((e) => e.id === eventId);

  useGSAP(() => {
    if (!event) return;
    gsap.from(".page-content", {
      opacity: 0,
      y: 30,
      duration: 0.6,
      ease: "power3.out",
    });
  }, [event]);

  if (!event || !competition) {
    return (
      <section className="min-h-screen bg-milk flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-dark-brown mb-4">
            Event Not Found
          </h1>
          <Link to="/events" className="text-mid-brown hover:underline">
            ← Back to Events
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-milk">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-milk/95 backdrop-blur-sm border-b border-dark-brown/10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src="/images/yv4.png" alt="YouthVibe" className="h-10" />
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to={`/events/${competition.id}`}
              className="text-dark-brown/60 hover:text-dark-brown font-medium text-sm"
            >
              ← {competition.name}
            </Link>
            <Link
              to="/manager/login"
              className="px-5 py-2 bg-dark-brown text-milk font-bold rounded-lg hover:bg-mid-brown transition-colors"
            >
              Register Now
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-24 pb-16 px-6 page-content">
        <div className="max-w-6xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-dark-brown/50 font-paragraph mb-6">
            <Link to="/events" className="hover:text-dark-brown">
              Events
            </Link>
            <span>/</span>
            <Link
              to={`/events/${competition.id}`}
              className="hover:text-dark-brown"
            >
              {competition.name}
            </Link>
            <span>/</span>
            <span className="text-dark-brown">{event.name}</span>
          </div>

          {/* Header */}
          <div className="mb-10">
            <div className="flex items-start gap-3 mb-2">
              <span className="text-4xl">{competition.icon}</span>
              <div>
                <p className="text-mid-brown text-sm font-bold uppercase tracking-wide">
                  {competition.name}
                </p>
                <h1 className="text-4xl md:text-5xl font-bold text-dark-brown">
                  {event.name}
                </h1>
              </div>
            </div>
            <p className="text-dark-brown/60 font-paragraph text-lg mt-3 max-w-2xl">
              {event.description}
            </p>
          </div>

          {/* Two Column Layout */}
          <div className="grid md:grid-cols-3 gap-8">
            {/* Left - Event Info */}
            <div className="md:col-span-2 space-y-8">
              {/* Quick Info Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-dark-brown/10">
                  <span className="text-dark-brown/40 text-xs font-paragraph uppercase">
                    Date
                  </span>
                  <p className="text-dark-brown font-bold">{event.date}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-dark-brown/10">
                  <span className="text-dark-brown/40 text-xs font-paragraph uppercase">
                    Time
                  </span>
                  <p className="text-dark-brown font-bold">{event.time}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-dark-brown/10">
                  <span className="text-dark-brown/40 text-xs font-paragraph uppercase">
                    Venue
                  </span>
                  <p className="text-dark-brown font-bold">{event.venue}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-dark-brown/10">
                  <span className="text-dark-brown/40 text-xs font-paragraph uppercase">
                    Duration
                  </span>
                  <p className="text-dark-brown font-bold">{event.duration}</p>
                </div>
              </div>

              {/* Guidelines */}
              <div className="bg-white p-6 rounded-xl border border-dark-brown/10">
                <h3 className="text-xl font-bold text-dark-brown mb-4">
                  Guidelines & Rules
                </h3>
                <ul className="space-y-3">
                  {event.guidelines.map((rule, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 font-paragraph text-dark-brown/70"
                    >
                      <span className="text-mid-brown font-bold shrink-0">
                        {i + 1}.
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Judging Criteria */}
              <div className="bg-white p-6 rounded-xl border border-dark-brown/10">
                <h3 className="text-xl font-bold text-dark-brown mb-4">
                  Judging Criteria
                </h3>
                <div className="space-y-3">
                  {event.judgingCriteria.map((criteria, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-2 border-b border-dark-brown/5 last:border-0"
                    >
                      <span className="font-paragraph text-dark-brown/70">
                        {criteria.name}
                      </span>
                      <span className="font-bold text-mid-brown">
                        {criteria.weight}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right - Registration Card */}
            <div className="md:col-span-1">
              <div className="bg-white p-6 rounded-xl border border-dark-brown/10 sticky top-28">
                <h3 className="text-lg font-bold text-dark-brown mb-4">
                  Registration
                </h3>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center py-2 border-b border-dark-brown/5">
                    <span className="text-dark-brown/50 font-paragraph text-sm">
                      Registration Fee
                    </span>
                    <span className="text-dark-brown font-bold">
                      ₹{event.registrationFee}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-dark-brown/5">
                    <span className="text-dark-brown/50 font-paragraph text-sm">
                      Team Size
                    </span>
                    <span className="text-dark-brown font-bold">
                      {event.minMembers === event.maxMembers
                        ? event.minMembers
                        : `${event.minMembers} - ${event.maxMembers}`}{" "}
                      members
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-dark-brown/50 font-paragraph text-sm">
                      Prize Pool
                    </span>
                    <span className="text-mid-brown font-bold text-lg">
                      {event.prizePool}
                    </span>
                  </div>
                </div>

                {/* Prizes Breakdown */}
                <div className="bg-milk p-4 rounded-lg mb-6">
                  <p className="text-xs font-paragraph text-dark-brown/50 uppercase mb-3">
                    Prize Distribution
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-brown/70 font-paragraph">
                        🥇 1st Place
                      </span>
                      <span className="font-bold text-dark-brown">
                        {event.prizes?.first || "TBA"}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-brown/70 font-paragraph">
                        🥈 2nd Place
                      </span>
                      <span className="font-bold text-dark-brown">
                        {event.prizes?.second || "TBA"}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-brown/70 font-paragraph">
                        🥉 3rd Place
                      </span>
                      <span className="font-bold text-dark-brown">
                        {event.prizes?.third || "TBA"}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  to="/manager/login"
                  className="block w-full py-3 bg-dark-brown text-milk font-bold text-center rounded-lg hover:bg-mid-brown transition-colors"
                >
                  Register Your Team
                </Link>

                <p className="text-xs text-dark-brown/40 text-center font-paragraph mt-3">
                  Registration closes {event.deadline || "TBA"}
                </p>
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
