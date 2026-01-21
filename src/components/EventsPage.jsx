// Events Page - Clean design matching homepage theme
import { useState } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

// Competitions data
export const competitionsData = [
  {
    id: "dance",
    name: "Dance",
    tagline: "Move. Express. Conquer.",
    icon: "💃",
    poster: "/events/dance-poster.jpg",
    description:
      "From classical grace to hip-hop energy, let your body tell stories.",
    totalPrize: "₹85,000",
    events: [
      {
        id: "solo-dance",
        name: "Solo Dance",
        tagline: "One Stage. Infinite Possibilities.",
        poster: "/events/solo-dance.jpg",
        description: "Individual dance performance in any style.",
        minMembers: 1,
        maxMembers: 1,
        registrationFee: 200,
        prizePool: "₹15,000",
        date: "Feb 15, 2026",
        time: "10:00 AM",
        venue: "Main Auditorium",
        coordinator: { name: "Priya Sharma", phone: "+91 98765 43210" },
        guidelines: [
          "3-5 minutes duration",
          "Music submission 2 days prior",
          "Any dance form allowed",
          "Props with prior approval",
        ],
        judgingCriteria: [
          { name: "Technique", weight: 30 },
          { name: "Choreography", weight: 25 },
          { name: "Expression", weight: 25 },
          { name: "Presentation", weight: 20 },
        ],
      },
      {
        id: "duo-dance",
        name: "Duo Dance",
        tagline: "Two Souls. One Rhythm.",
        poster: "/events/duo-dance.jpg",
        description: "Partner dance showcasing chemistry and coordination.",
        minMembers: 2,
        maxMembers: 2,
        registrationFee: 350,
        prizePool: "₹20,000",
        date: "Feb 15, 2026",
        time: "3:00 PM",
        venue: "Main Auditorium",
        coordinator: { name: "Rahul Verma", phone: "+91 98765 43211" },
        guidelines: [
          "4-6 minutes duration",
          "Both from same college",
          "Lifts allowed",
        ],
        judgingCriteria: [
          { name: "Synchronization", weight: 30 },
          { name: "Choreography", weight: 25 },
          { name: "Chemistry", weight: 25 },
          { name: "Technical", weight: 20 },
        ],
      },
      {
        id: "group-dance",
        name: "Group Dance",
        tagline: "United We Dance.",
        poster: "/events/group-dance.jpg",
        description: "Team performance with 6-15 members.",
        minMembers: 6,
        maxMembers: 15,
        registrationFee: 1000,
        prizePool: "₹50,000",
        date: "Feb 16, 2026",
        time: "10:00 AM",
        venue: "Open Air Theatre",
        coordinator: { name: "Anjali Patel", phone: "+91 98765 43212" },
        guidelines: [
          "8-12 minutes duration",
          "Theme mandatory",
          "Props allowed",
        ],
        judgingCriteria: [
          { name: "Formations", weight: 30 },
          { name: "Theme", weight: 25 },
          { name: "Choreography", weight: 25 },
          { name: "Energy", weight: 20 },
        ],
      },
    ],
  },
  {
    id: "music",
    name: "Music",
    tagline: "Let Your Soul Sing.",
    icon: "🎵",
    poster: "/events/music-poster.jpg",
    description: "From soulful melodies to powerful vocals, create magic.",
    totalPrize: "₹1,02,000",
    events: [
      {
        id: "solo-singing",
        name: "Solo Singing",
        tagline: "Your Voice. Your Stage.",
        poster: "/events/solo-singing.jpg",
        description: "Individual vocal performance.",
        minMembers: 1,
        maxMembers: 1,
        registrationFee: 200,
        prizePool: "₹15,000",
        date: "Feb 16, 2026",
        time: "2:00 PM",
        venue: "Music Hall",
        coordinator: { name: "Arun Kumar", phone: "+91 98765 43213" },
        guidelines: ["2 songs", "Any language", "Karaoke allowed"],
        judgingCriteria: [
          { name: "Vocal Quality", weight: 35 },
          { name: "Pitch", weight: 25 },
          { name: "Expression", weight: 25 },
          { name: "Presence", weight: 15 },
        ],
      },
      {
        id: "battle-of-bands",
        name: "Battle of Bands",
        tagline: "Unleash the Thunder.",
        poster: "/events/battle-bands.jpg",
        description: "Band competition with live instruments.",
        minMembers: 4,
        maxMembers: 8,
        registrationFee: 1500,
        prizePool: "₹75,000",
        date: "Feb 17, 2026",
        time: "6:00 PM",
        venue: "Open Air Theatre",
        coordinator: { name: "Vikram Singh", phone: "+91 98765 43214" },
        guidelines: [
          "15-20 minutes set",
          "1 original required",
          "Live instruments only",
        ],
        judgingCriteria: [
          { name: "Musical Skill", weight: 30 },
          { name: "Originality", weight: 25 },
          { name: "Coordination", weight: 25 },
          { name: "Stage Presence", weight: 20 },
        ],
      },
      {
        id: "instrumental",
        name: "Instrumental",
        tagline: "Strings of Emotion.",
        poster: "/events/instrumental.jpg",
        description: "Solo instrumental performance.",
        minMembers: 1,
        maxMembers: 1,
        registrationFee: 250,
        prizePool: "₹12,000",
        date: "Feb 16, 2026",
        time: "11:00 AM",
        venue: "Music Hall",
        coordinator: { name: "Meera Nair", phone: "+91 98765 43215" },
        guidelines: ["5-8 minutes", "Any instrument", "Bring own instrument"],
        judgingCriteria: [
          { name: "Technique", weight: 35 },
          { name: "Musicality", weight: 30 },
          { name: "Composition", weight: 20 },
          { name: "Presentation", weight: 15 },
        ],
      },
    ],
  },
  {
    id: "drama",
    name: "Drama",
    tagline: "The Stage Awaits.",
    icon: "🎭",
    poster: "/events/drama-poster.jpg",
    description: "Bring characters to life through dramatic performance.",
    totalPrize: "₹1,10,000",
    events: [
      {
        id: "street-play",
        name: "Street Play",
        tagline: "Theatre Without Boundaries.",
        poster: "/events/street-play.jpg",
        description: "Street theatre addressing social issues.",
        minMembers: 10,
        maxMembers: 25,
        registrationFee: 500,
        prizePool: "₹40,000",
        date: "Feb 17, 2026",
        time: "10:00 AM",
        venue: "College Ground",
        coordinator: { name: "Deepak Rao", phone: "+91 98765 43216" },
        guidelines: ["15-20 minutes", "Social theme", "Minimal props"],
        judgingCriteria: [
          { name: "Message", weight: 30 },
          { name: "Acting", weight: 30 },
          { name: "Script", weight: 25 },
          { name: "Energy", weight: 15 },
        ],
      },
      {
        id: "stage-play",
        name: "Stage Play",
        tagline: "Drama Comes Alive.",
        poster: "/events/stage-play.jpg",
        description: "Full theatrical production.",
        minMembers: 8,
        maxMembers: 20,
        registrationFee: 1000,
        prizePool: "₹60,000",
        date: "Feb 18, 2026",
        time: "3:00 PM",
        venue: "Main Auditorium",
        coordinator: { name: "Kavitha Menon", phone: "+91 98765 43217" },
        guidelines: [
          "25-35 minutes",
          "Script required",
          "Tech support provided",
        ],
        judgingCriteria: [
          { name: "Script", weight: 25 },
          { name: "Acting", weight: 30 },
          { name: "Direction", weight: 25 },
          { name: "Production", weight: 20 },
        ],
      },
      {
        id: "mono-acting",
        name: "Mono Acting",
        tagline: "One Artist. Many Faces.",
        poster: "/events/mono-acting.jpg",
        description: "Solo theatrical performance.",
        minMembers: 1,
        maxMembers: 1,
        registrationFee: 150,
        prizePool: "₹10,000",
        date: "Feb 17, 2026",
        time: "2:00 PM",
        venue: "Seminar Hall",
        coordinator: { name: "Suresh Pillai", phone: "+91 98765 43218" },
        guidelines: ["5-8 minutes", "Minimal props"],
        judgingCriteria: [
          { name: "Character", weight: 35 },
          { name: "Expression", weight: 30 },
          { name: "Script", weight: 20 },
          { name: "Voice", weight: 15 },
        ],
      },
    ],
  },
  {
    id: "tech",
    name: "Tech",
    tagline: "Code. Create. Conquer.",
    icon: "💻",
    poster: "/events/tech-poster.jpg",
    description: "Hackathons, coding battles, and design challenges.",
    totalPrize: "₹1,45,000",
    events: [
      {
        id: "hackathon",
        name: "Hackathon",
        tagline: "Build. Ship. Repeat.",
        poster: "/events/hackathon.jpg",
        description: "24-hour coding marathon.",
        minMembers: 2,
        maxMembers: 4,
        registrationFee: 500,
        prizePool: "₹1,00,000",
        date: "Feb 15-16",
        time: "9:00 AM",
        venue: "CS Block",
        coordinator: { name: "Rajesh Kumar", phone: "+91 98765 43219" },
        guidelines: ["24 hours", "Theme on spot", "Meals provided"],
        judgingCriteria: [
          { name: "Innovation", weight: 30 },
          { name: "Technical", weight: 30 },
          { name: "Problem Solving", weight: 25 },
          { name: "Presentation", weight: 15 },
        ],
      },
      {
        id: "code-rush",
        name: "Code Rush",
        tagline: "Think Fast. Code Faster.",
        poster: "/events/code-rush.jpg",
        description: "Competitive programming contest.",
        minMembers: 1,
        maxMembers: 2,
        registrationFee: 200,
        prizePool: "₹25,000",
        date: "Feb 16, 2026",
        time: "10:00 AM",
        venue: "Computer Lab",
        coordinator: { name: "Sneha Iyer", phone: "+91 98765 43220" },
        guidelines: ["3 hours", "C/C++/Java/Python"],
        judgingCriteria: [
          { name: "Problems Solved", weight: 60 },
          { name: "Time", weight: 40 },
        ],
      },
      {
        id: "ui-ux",
        name: "UI/UX Design",
        tagline: "Design Thinking.",
        poster: "/events/ui-ux.jpg",
        description: "Create stunning interfaces.",
        minMembers: 1,
        maxMembers: 2,
        registrationFee: 250,
        prizePool: "₹20,000",
        date: "Feb 17, 2026",
        time: "11:00 AM",
        venue: "Design Studio",
        coordinator: { name: "Anita Desai", phone: "+91 98765 43221" },
        guidelines: ["5 hours", "Figma/Adobe XD"],
        judgingCriteria: [
          { name: "UX", weight: 35 },
          { name: "Visual", weight: 30 },
          { name: "Innovation", weight: 20 },
          { name: "Feasibility", weight: 15 },
        ],
      },
    ],
  },
  {
    id: "art",
    name: "Art",
    tagline: "Express Beyond Words.",
    icon: "🎨",
    poster: "/events/art-poster.jpg",
    description: "Traditional and modern art expressions.",
    totalPrize: "₹35,000",
    events: [
      {
        id: "face-painting",
        name: "Face Painting",
        tagline: "Faces as Canvas.",
        poster: "/events/face-painting.jpg",
        description: "Transform faces into art.",
        minMembers: 1,
        maxMembers: 1,
        registrationFee: 150,
        prizePool: "₹8,000",
        date: "Feb 15, 2026",
        time: "11:00 AM",
        venue: "Art Room",
        coordinator: { name: "Lakshmi Nair", phone: "+91 98765 43222" },
        guidelines: ["2 hours", "Bring own model"],
        judgingCriteria: [
          { name: "Creativity", weight: 40 },
          { name: "Technique", weight: 30 },
          { name: "Theme", weight: 30 },
        ],
      },
      {
        id: "rangoli",
        name: "Rangoli",
        tagline: "Colors on Ground.",
        poster: "/events/rangoli.jpg",
        description: "Traditional floor art.",
        minMembers: 1,
        maxMembers: 2,
        registrationFee: 200,
        prizePool: "₹12,000",
        date: "Feb 16, 2026",
        time: "9:00 AM",
        venue: "College Lawn",
        coordinator: { name: "Sunita Devi", phone: "+91 98765 43223" },
        guidelines: ["3 hours", "4x4 feet area"],
        judgingCriteria: [
          { name: "Design", weight: 35 },
          { name: "Colors", weight: 30 },
          { name: "Neatness", weight: 35 },
        ],
      },
      {
        id: "photography",
        name: "Photography",
        tagline: "Frame the Moment.",
        poster: "/events/photography.jpg",
        description: "Capture the fest.",
        minMembers: 1,
        maxMembers: 1,
        registrationFee: 200,
        prizePool: "₹15,000",
        date: "Feb 15-18",
        time: "All Day",
        venue: "Campus",
        coordinator: { name: "Arjun Reddy", phone: "+91 98765 43224" },
        guidelines: ["5 best photos", "DSLR/Phone"],
        judgingCriteria: [
          { name: "Composition", weight: 35 },
          { name: "Creativity", weight: 35 },
          { name: "Technical", weight: 30 },
        ],
      },
    ],
  },
  {
    id: "literary",
    name: "Literary",
    tagline: "Words That Move.",
    icon: "📚",
    poster: "/events/literary-poster.jpg",
    description: "For poets, debaters, and storytellers.",
    totalPrize: "₹35,000",
    events: [
      {
        id: "debate",
        name: "Debate",
        tagline: "Words as Weapons.",
        poster: "/events/debate.jpg",
        description: "Battle of logic and rhetoric.",
        minMembers: 2,
        maxMembers: 2,
        registrationFee: 200,
        prizePool: "₹15,000",
        date: "Feb 16, 2026",
        time: "10:00 AM",
        venue: "Seminar Hall",
        coordinator: { name: "Dr. Sharma", phone: "+91 98765 43225" },
        guidelines: ["3+2 min format", "Topics 30 min prior"],
        judgingCriteria: [
          { name: "Content", weight: 35 },
          { name: "Delivery", weight: 30 },
          { name: "Rebuttal", weight: 35 },
        ],
      },
      {
        id: "poetry",
        name: "Poetry Slam",
        tagline: "Verses from Heart.",
        poster: "/events/poetry.jpg",
        description: "Spoken word poetry.",
        minMembers: 1,
        maxMembers: 1,
        registrationFee: 100,
        prizePool: "₹8,000",
        date: "Feb 17, 2026",
        time: "3:00 PM",
        venue: "Open Mic",
        coordinator: { name: "Neha Gupta", phone: "+91 98765 43226" },
        guidelines: ["3-5 minutes", "Original only"],
        judgingCriteria: [
          { name: "Content", weight: 40 },
          { name: "Delivery", weight: 35 },
          { name: "Impact", weight: 25 },
        ],
      },
      {
        id: "quiz",
        name: "Quiz",
        tagline: "Knowledge is Power.",
        poster: "/events/quiz.jpg",
        description: "Test your knowledge.",
        minMembers: 2,
        maxMembers: 3,
        registrationFee: 150,
        prizePool: "₹12,000",
        date: "Feb 18, 2026",
        time: "11:00 AM",
        venue: "Seminar Hall",
        coordinator: { name: "Prof. Iyer", phone: "+91 98765 43227" },
        guidelines: ["Prelims + Finals", "2-3 members"],
        judgingCriteria: [
          { name: "Correct Answers", weight: 80 },
          { name: "Speed", weight: 20 },
        ],
      },
    ],
  },
  {
    id: "fashion",
    name: "Fashion",
    tagline: "Style That Speaks.",
    icon: "👗",
    poster: "/events/fashion-poster.jpg",
    description: "Walk the ramp, make a statement.",
    totalPrize: "₹1,05,000",
    events: [
      {
        id: "fashion-show",
        name: "Fashion Show",
        tagline: "Walk. Wow. Win.",
        poster: "/events/fashion-show.jpg",
        description: "Team fashion show.",
        minMembers: 10,
        maxMembers: 18,
        registrationFee: 2000,
        prizePool: "₹75,000",
        date: "Feb 18, 2026",
        time: "7:00 PM",
        venue: "Main Auditorium",
        coordinator: { name: "Priya Kapoor", phone: "+91 98765 43228" },
        guidelines: ["12-15 minutes", "Theme mandatory"],
        judgingCriteria: [
          { name: "Theme", weight: 25 },
          { name: "Costumes", weight: 30 },
          { name: "Walk", weight: 25 },
          { name: "Choreography", weight: 20 },
        ],
      },
      {
        id: "mr-ms",
        name: "Mr. & Ms. YouthVibe",
        tagline: "Grace. Talent. Personality.",
        poster: "/events/mr-ms.jpg",
        description: "Personality contest.",
        minMembers: 1,
        maxMembers: 1,
        registrationFee: 300,
        prizePool: "₹30,000",
        date: "Feb 18, 2026",
        time: "5:00 PM",
        venue: "Main Auditorium",
        coordinator: { name: "Rohit Mehta", phone: "+91 98765 43229" },
        guidelines: ["3 rounds", "Talent required"],
        judgingCriteria: [
          { name: "Personality", weight: 30 },
          { name: "Talent", weight: 30 },
          { name: "Confidence", weight: 25 },
          { name: "Presentation", weight: 15 },
        ],
      },
    ],
  },
  {
    id: "gaming",
    name: "Gaming",
    tagline: "Game On!",
    icon: "🎮",
    poster: "/events/gaming-poster.jpg",
    description: "E-sports battleground.",
    totalPrize: "₹1,05,000",
    events: [
      {
        id: "bgmi",
        name: "BGMI",
        tagline: "Chicken Dinner!",
        poster: "/events/bgmi.jpg",
        description: "Battle Royale tournament.",
        minMembers: 4,
        maxMembers: 4,
        registrationFee: 400,
        prizePool: "₹50,000",
        date: "Feb 15, 2026",
        time: "12:00 PM",
        venue: "Gaming Arena",
        coordinator: { name: "Aman Gupta", phone: "+91 98765 43230" },
        guidelines: ["Squad mode", "Own devices"],
        judgingCriteria: [
          { name: "Placement", weight: 60 },
          { name: "Kills", weight: 40 },
        ],
      },
      {
        id: "valorant",
        name: "Valorant",
        tagline: "Aim. Shoot. Dominate.",
        poster: "/events/valorant.jpg",
        description: "5v5 tactical shooter.",
        minMembers: 5,
        maxMembers: 5,
        registrationFee: 500,
        prizePool: "₹40,000",
        date: "Feb 16, 2026",
        time: "2:00 PM",
        venue: "Computer Lab",
        coordinator: { name: "Karan Singh", phone: "+91 98765 43231" },
        guidelines: ["5v5", "BO3 format"],
        judgingCriteria: [{ name: "Rounds Won", weight: 100 }],
      },
      {
        id: "fifa",
        name: "FIFA",
        tagline: "Virtual Football.",
        poster: "/events/fifa.jpg",
        description: "1v1 FIFA championship.",
        minMembers: 1,
        maxMembers: 1,
        registrationFee: 150,
        prizePool: "₹15,000",
        date: "Feb 17, 2026",
        time: "11:00 AM",
        venue: "Gaming Zone",
        coordinator: { name: "Siddharth", phone: "+91 98765 43232" },
        guidelines: ["1v1 knockout", "PS5 provided"],
        judgingCriteria: [{ name: "Match Victory", weight: 100 }],
      },
    ],
  },
];

const EventsPage = () => {
  useGSAP(() => {
    gsap.from(".hero-text", {
      opacity: 0,
      y: 40,
      duration: 0.8,
      ease: "power3.out",
    });
    gsap.from(".comp-card", {
      opacity: 0,
      y: 30,
      duration: 0.5,
      stagger: 0.08,
      ease: "power2.out",
      delay: 0.3,
    });
  }, []);

  const totalEvents = competitionsData.reduce(
    (acc, c) => acc + c.events.length,
    0,
  );

  return (
    <section className="min-h-screen bg-milk">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-milk/95 backdrop-blur-sm border-b border-dark-brown/10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src="/images/yv4.png" alt="YouthVibe" className="h-10" />
          </Link>
          <Link
            to="/manager/login"
            className="px-5 py-2 bg-dark-brown text-milk font-bold rounded-lg hover:bg-mid-brown transition-colors"
          >
            Register
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="pt-28 pb-16 px-6">
        <div className="max-w-6xl mx-auto text-center hero-text">
          <h1 className="text-6xl md:text-8xl font-bold text-dark-brown mb-4">
            EVENTS
          </h1>
          <p className="text-dark-brown/60 text-lg font-paragraph max-w-xl mx-auto">
            {competitionsData.length} competitions • {totalEvents} events • ₹7L+
            prizes
          </p>
        </div>
      </div>

      {/* Competitions Grid */}
      <div className="max-w-7xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {competitionsData.map((comp) => (
            <Link
              key={comp.id}
              to={`/events/${comp.id}`}
              className="comp-card group"
            >
              <div className="bg-dark-brown rounded-3xl overflow-hidden hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 h-full">
                {/* Image Section */}
                <div className="relative bg-milk h-56 flex items-center justify-center overflow-hidden">
                  <img
                    src={`https://picsum.photos/seed/${comp.id}/400/300`}
                    alt={comp.name}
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
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{comp.icon}</span>
                    <h3 className="text-2xl font-bold text-milk">
                      {comp.name}
                    </h3>
                  </div>
                  <p className="text-milk/70 text-sm font-paragraph mb-3">
                    {comp.tagline}
                  </p>
                  <p className="text-milk/50 text-xs font-paragraph mb-4 line-clamp-2">
                    {comp.description}
                  </p>

                  {/* Stats Row */}
                  <div className="flex items-center gap-4 mb-4 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="text-light-brown">📅</span>
                      <span className="text-milk/60 font-paragraph">
                        Feb 15-18
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-light-brown">📍</span>
                      <span className="text-milk/60 font-paragraph">
                        Various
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
                        {comp.totalPrize}
                      </span>
                    </div>
                    <span className="px-4 py-2 bg-milk/10 text-milk text-sm rounded-full font-medium group-hover:bg-light-brown group-hover:text-dark-brown transition-colors">
                      {comp.events.length} events →
                    </span>
                  </div>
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
