// Shared competitions/sub-events data mirrored from server prisma seed
// Contains only plain data (no DB/Prisma). Dates are instantiated at load time.

export const competitionsData = [
  // Tech Titans Arena
  {
    name: "Aerogenesis - Drone Racing Championship",
    slug: "aerogenesis",
    tagline: "Drone Racing Championship",
    icon: "🚁",
    description:
      "High-speed quadcopter racing focused on control, safety, and the fastest lap times.",
    posterUrl:
      "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80",
    color: "#1e88e5",
    totalPrize: "32,000",
    basePrice: 399,
    pricePerMember: 0,
    minTeamSize: 1,
    maxTeamSize: 4,
    sortOrder: 1,
    subEvents: [
      {
        name: "Aerogenesis - Drone Racing Championship",
        slug: "aerogenesis",
        tagline: "Drone Racing Championship",
        description:
          "Thrilling quadcopter race on a timed course. Two official laps; best lap wins.",
        posterUrl:
          "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80",
        minMembers: 1,
        maxMembers: 4,
        registrationFee: 399,
        prizePool: "32,000",
        date: new Date("2026-04-14T12:00:00"),
        time: "12:00 PM",
        venue: "Tech Arena",
        guidelines:
          "Team: up to 4 with one pilot; others may be spotter/technician.\n" +
          "Drone: quadcopter; 4-inch+ props; up to 450 mm wheelbase; 550–900 g incl. battery.\n" +
          "Race: two official laps; best lap counts; tie-breaker laps if needed.\n" +
          "Safety: mandatory inspection; disarm after crashes; no flying outside race zone; unsafe drones disqualify.\n" +
          "Don’ts: unsafe flying, interfering with others, damaging arena, violating safety calls.",
        judgingCriteria: [
          { name: "Best lap time", weight: 40 },
          { name: "Control", weight: 20 },
          { name: "Safety", weight: 20 },
          { name: "Consistency", weight: 20 },
        ],
        sortOrder: 1,
      },
    ],
  },
  {
    name: "RC Strike - The Ultimate Robosoccer",
    slug: "rc-strike",
    tagline: "Robotics Football Showdown",
    icon: "🤖",
    description:
      "Wireless manual robots battle in 1v1 or 2v2 football-style matches.",
    posterUrl:
      "https://res.cloudinary.com/dqb0zmval/image/upload/v1774329225/bence-balla-schottner-deGn9vSwXIM-unsplash_b3kc1l.jpg",
    color: "#1565c0",
    totalPrize: "20,100",
    basePrice: 399,
    pricePerMember: 0,
    minTeamSize: 1,
    maxTeamSize: 4,
    sortOrder: 2,
    subEvents: [
      {
        name: "RC Strike - The Ultimate Robosoccer",
        slug: "rc-strike",
        tagline: "Robotics Football Showdown",
        description:
          "Fast-paced robosoccer. Score the most goals within match time.",
        posterUrl:
          "https://res.cloudinary.com/dqb0zmval/image/upload/v1774329225/bence-balla-schottner-deGn9vSwXIM-unsplash_b3kc1l.jpg",
        minMembers: 1,
        maxMembers: 4,
        registrationFee: 399,
        prizePool: "20,100",
        date: new Date("2026-04-15T11:00:00"),
        time: "11:00 AM",
        venue: "Robotics Arena",
        guidelines:
          "Match: formats 1v1 or 2v2; goals decide winners; tie → extra time; further tie → referee call.\n" +
          "Robot: max 30×30×30 cm; max 5 kg (±5%); wireless manual control; enclosed battery.\n" +
          "Mobility: wheels/tracks allowed; no flying, suction, glue, or arena-damaging mechanisms.\n" +
          "Safety: inspection required; unsafe robots disqualify.\n" +
          "Don’ts: damaging arena, destructive mechanisms, intentional interference.",
        judgingCriteria: [
          { name: "Goals", weight: 40 },
          { name: "Control", weight: 20 },
          { name: "Reliability", weight: 20 },
          { name: "Strategy", weight: 20 },
        ],
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Velocity Cup - RC Racing Championship",
    slug: "velocity-cup",
    tagline: "RC Racing Challenge",
    icon: "🏎️",
    description:
      "Remote-controlled car racing testing speed, stability, and precision on track.",
    posterUrl:
      "https://res.cloudinary.com/dqb0zmval/image/upload/v1774329464/anders-j-MekXOhHQVY4-unsplash_zynonk.jpg",
    color: "#0d47a1",
    totalPrize: "20,100",
    basePrice: 399,
    pricePerMember: 0,
    minTeamSize: 1,
    maxTeamSize: 4,
    sortOrder: 3,
    subEvents: [
      {
        name: "Velocity Cup - RC Racing Championship",
        slug: "velocity-cup",
        tagline: "RC Racing Challenge",
        description:
          "Wireless RC car race on a dynamic track; penalties for false starts or collisions.",
        posterUrl:
          "https://res.cloudinary.com/dqb0zmval/image/upload/v1774329464/anders-j-MekXOhHQVY4-unsplash_zynonk.jpg",
        minMembers: 1,
        maxMembers: 4,
        registrationFee: 399,
        prizePool: "20,100",
        date: new Date("2026-04-16T11:00:00"),
        time: "11:00 AM",
        venue: "Race Track Arena",
        guidelines:
          "Team: up to 4. Cars must be race-ready and wireless battery powered; rubber tires only.\n" +
          "Vehicle: max 400×350×200 mm; functional brakes required; fuel engines not allowed.\n" +
          "Race: no debris on track; false start penalized; deliberate damage disqualifies.\n" +
          "Safety: operate within control range; bring spare batteries.\n" +
          "Don’ts: fuel engines, deliberate collisions, racetrack damage.",
        judgingCriteria: [
          { name: "Timing", weight: 40 },
          { name: "Precision", weight: 20 },
          { name: "Stability", weight: 20 },
          { name: "Compliance", weight: 20 },
        ],
        sortOrder: 1,
      },
    ],
  },

  // Runway Royale
  {
    name: "Fashion Reboot - Mr. & Ms. YouthVibe",
    slug: "fashion-reboot",
    tagline: "Mr. & Ms. YouthVibe",
    icon: "👗",
    description:
      "Solo runway platform celebrating style, confidence, and personality with walk and intro rounds.",
    posterUrl:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
    color: "#d81b60",
    totalPrize: "22,000",
    basePrice: 399,
    pricePerMember: 0,
    minTeamSize: 1,
    maxTeamSize: 1,
    sortOrder: 4,
    subEvents: [
      {
        name: "Fashion Reboot - Mr. & Ms. YouthVibe",
        slug: "fashion-reboot",
        tagline: "Solo runway and personality showcase",
        description:
          "Solo fashion walk with self-introduction; posture, attitude, and styling under spotlight.",
        posterUrl:
          "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
        minMembers: 1,
        maxMembers: 1,
        registrationFee: 399,
        prizePool: "22,000",
        date: new Date("2026-04-17T17:00:00"),
        time: "5:00 PM",
        venue: "Main Auditorium",
        guidelines:
          "Type: solo; 16+; report 60 minutes before segment; background walk music provided.\n" +
          "Rounds: walk and self-introduction (talent optional); posture and presentation emphasized.\n" +
          "Props: allowed if safe and non-disruptive. Participants manage outfits/makeup.\n" +
          "Dress code: no vulgar/revealing outfits; deep neck/backless/cropped not allowed; above-knee requires stockings.",
        judgingCriteria: [
          { name: "Ramp walk technique", weight: 25 },
          { name: "Confidence & attitude", weight: 25 },
          { name: "Styling & presentation", weight: 20 },
          { name: "Stage presence", weight: 15 },
          { name: "Overall impact", weight: 15 },
        ],
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Paridhaan - A Group Runway Revolution",
    slug: "paridhaan",
    tagline: "Group Runway Revolution",
    icon: "🧥",
    description:
      "Group runway showcase with choreography, styling, and synchronized stage presence.",
    posterUrl:
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80",
    color: "#c2185b",
    totalPrize: "52,000",
    basePrice: 999,
    pricePerMember: 0,
    minTeamSize: 8,
    maxTeamSize: 15,
    sortOrder: 5,
    subEvents: [
      {
        name: "Paridhaan - A Group Runway Revolution",
        slug: "paridhaan",
        tagline: "Group Runway Revolution",
        description:
          "Coordinated group fashion walk with thematic choreography and costume design.",
        posterUrl:
          "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80",
        minMembers: 8,
        maxMembers: 15,
        registrationFee: 999,
        prizePool: "52,000",
        date: new Date("2026-04-17T19:00:00"),
        time: "7:00 PM",
        venue: "Main Auditorium",
        guidelines:
          "Time: max 15 minutes including setup/clearance; perform 5–7 minutes.\n" +
          "Team: 8–15 on stage; up to 10 support members; two soundtrack copies (MP3/WAV 320 kbps) due 48 hours prior.\n" +
          "Logistics: bring own props/costumes/accessories; green room shared; no hazardous materials or fire/water.\n" +
          "Dress code: no vulgar/revealing outfits; above-knee requires stockings; costumes must suit university audience.",
        judgingCriteria: [
          { name: "Coordination", weight: 20 },
          { name: "Creativity & theme relevance", weight: 20 },
          { name: "Confidence & attitude", weight: 20 },
          { name: "Costume design & styling", weight: 20 },
          { name: "Overall presentation", weight: 20 },
        ],
        sortOrder: 1,
      },
    ],
  },

  // Sports Arena
  {
    name: "YouthVibe Super League (Football)",
    slug: "football-tournament",
    tagline: "Tactical play and teamwork",
    icon: "⚽",
    description:
      "Competitive football tournament with extra time and penalties for tie-breaks.",
    posterUrl:
      "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80",
    color: "#2e7d32",
    totalPrize: "32,000",
    basePrice: 2500,
    pricePerMember: 0,
    minTeamSize: 11,
    maxTeamSize: 15,
    sortOrder: 6,
    subEvents: [
      {
        name: "YouthVibe Super League (Football)",
        slug: "football-tournament",
        tagline: "Tactical play and teamwork",
        description:
          "Structured football matches; ties resolved by extra time then penalties.",
        posterUrl:
          "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80",
        minMembers: 11,
        maxMembers: 15,
        registrationFee: 2500,
        prizePool: "32,000",
        date: new Date("2026-04-15T09:00:00"),
        time: "9:00 AM",
        venue: "Football Ground",
        guidelines:
          "Squad: 11 on field + 4 substitutes (15 total); registration mandatory.\n" +
          "Match: 25 min per half; 10-min halftime; tie → extra time (10 min/half) then penalties.\n" +
          "Conduct: discipline and sportsmanship required; violent conduct and field damage prohibited.\n" +
          "Organizer rights: may adjust rules/schedule; decisions final.",
        judgingCriteria: [
          { name: "Goals/Result", weight: 40 },
          { name: "Coordination", weight: 20 },
          { name: "Tactics", weight: 20 },
          { name: "Sportsmanship", weight: 20 },
        ],
        sortOrder: 1,
      },
    ],
  },
  {
    name: "YouthVibe Premier League (Cricket)",
    slug: "cricket-tournament",
    tagline: "Strategy. Teamwork. Performance.",
    icon: "🏏",
    description:
      "Structured cricket tournament with league, semi-final, and final overs formats.",
    posterUrl:
      "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&q=80",
    color: "#43a047",
    totalPrize: "32,000",
    basePrice: 2500,
    pricePerMember: 0,
    minTeamSize: 11,
    maxTeamSize: 15,
    sortOrder: 7,
    subEvents: [
      {
        name: "YouthVibe Premier League (Cricket)",
        slug: "cricket-tournament",
        tagline: "Strategy. Teamwork. Performance.",
        description:
          "Competitive cricket with league 10 overs, semis 12 overs, final 20 overs.",
        posterUrl:
          "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&q=80",
        minMembers: 11,
        maxMembers: 15,
        registrationFee: 2500,
        prizePool: "32,000",
        date: new Date("2026-04-14T09:00:00"),
        time: "9:00 AM",
        venue: "Cricket Ground",
        guidelines:
          "Squad: 11 playing + 4 subs; registration mandatory.\n" +
          "Format: league 10 overs; semis 12; final 20; powerplays 3/4/6 overs respectively.\n" +
          "Conduct: discipline and sportsmanship required; proper gear and attire.\n" +
          "Organizer rights: may modify rules/schedule; umpire/organizer decisions final.",
        judgingCriteria: [
          { name: "Match result", weight: 40 },
          { name: "Strategy & execution", weight: 20 },
          { name: "Discipline", weight: 20 },
          { name: "Sportsmanship", weight: 20 },
        ],
        sortOrder: 1,
      },
    ],
  },
  {
    name: "YouthVibe Chess League",
    slug: "chess-championship",
    tagline: "Strategy under pressure",
    icon: "♟️",
    description: "Individual rapid knockout chess tournament.",
    posterUrl:
      "https://images.unsplash.com/photo-1528819622765-d6bcf132f793?w=800&q=80",
    color: "#4caf50",
    totalPrize: "20,100",
    basePrice: 399,
    pricePerMember: 0,
    minTeamSize: 1,
    maxTeamSize: 1,
    sortOrder: 8,
    subEvents: [
      {
        name: "YouthVibe Chess League",
        slug: "chess-championship",
        tagline: "Strategy under pressure",
        description: "Rapid knockout chess; blitz tie-breaks if needed.",
        posterUrl:
          "https://images.unsplash.com/photo-1528819622765-d6bcf132f793?w=800&q=80",
        minMembers: 1,
        maxMembers: 1,
        registrationFee: 399,
        prizePool: "20,100",
        date: new Date("2026-04-16T10:00:00"),
        time: "10:00 AM",
        venue: "Chess Hall",
        guidelines:
          "Format: rapid knockout; 15 min per player; blitz tie-break on draw; arbiter may set format.\n" +
          "Conduct: discipline and respect required; venue damage prohibited; organizer decisions final.",
        judgingCriteria: [
          { name: "Result", weight: 50 },
          { name: "Strategy", weight: 20 },
          { name: "Time management", weight: 15 },
          { name: "Composure", weight: 15 },
        ],
        sortOrder: 1,
      },
    ],
  },
  {
    name: "YouthVibe Badminton Championship",
    slug: "badminton-championship",
    tagline: "Agility, endurance, precision",
    icon: "🏸",
    description:
      "Knockout singles championship for men and women with standard best-of-3 format.",
    posterUrl:
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&q=80",
    color: "#2e7d32",
    totalPrize: "20,100",
    basePrice: 399,
    pricePerMember: 0,
    minTeamSize: 1,
    maxTeamSize: 1,
    sortOrder: 9,
    subEvents: [
      {
        name: "YouthVibe Badminton Championship",
        slug: "badminton-championship",
        tagline: "Agility, endurance, precision",
        description:
          "Singles knockout tournament; best of three games to 21 with standard badminton rules.",
        posterUrl:
          "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&q=80",
        minMembers: 1,
        maxMembers: 1,
        registrationFee: 399,
        prizePool: "20,100",
        date: new Date("2026-04-17T09:00:00"),
        time: "9:00 AM",
        venue: "Badminton Court",
        guidelines:
          "Categories: Men's Singles and Women's Singles; registration mandatory; non-marking shoes required (barefoot allowed).\n" +
          "Format: knockout; best of 3 to 21; win by 2; at 29–29 next point wins.\n" +
          "Conduct: discipline and respect for officials/opponents; venue damage prohibited; organizer decisions final.",
        judgingCriteria: [
          { name: "Result", weight: 50 },
          { name: "Skill", weight: 20 },
          { name: "Movement", weight: 15 },
          { name: "Discipline", weight: 15 },
        ],
        sortOrder: 1,
      },
    ],
  },

  // Cultural
  {
    name: "Dance Odyssey",
    slug: "dance-odyssey",
    tagline: "One Stage. Many Stories.",
    icon: "💃",
    description:
      "Unified dance event covering story-led, fusion, and cultural choreography in one round.",
    posterUrl:
      "https://images.unsplash.com/photo-1547153760-18fc86324498?w=800&q=80",
    color: "#e91e63",
    totalPrize: "82,000",
    basePrice: 1999,
    pricePerMember: 0,
    minTeamSize: 1,
    maxTeamSize: 20,
    sortOrder: 10,
    subEvents: [
      {
        name: "Dance Odyssey",
        slug: "dance-odyssey",
        tagline: "One Stage. Many Stories.",
        description:
          "Present story-in-motion or fusion dance; 4–5 minutes including setup; styles must be clear and authentic.",
        posterUrl:
          "https://images.unsplash.com/photo-1535525153412-5a42439a210d?w=800&q=80",
        minMembers: 1,
        maxMembers: 20,
        registrationFee: 1999,
        prizePool: "82,000",
        date: new Date("2026-04-15T10:00:00"),
        time: "10:00 AM",
        venue: "Open Air Theatre",
        guidelines:
          "Duration: 4–5 min incl. setup; team 1–20 with up to 2 accompanists.\n" +
          "Music: MP3/live; submit track/tech needs 48 hours prior.\n" +
          "Performance: story-led or fusion; styles must be identifiable; cultural authenticity for traditional pieces.\n" +
          "Props/costumes: self-managed; no hazardous materials; follow dress code (no vulgar/revealing outfits; above-knee requires stockings).\n" +
          "Don’ts: vulgar content, hazardous props, stage damage, over time, offensive/abusive content, substance-abuse references.",
        judgingCriteria: [
          { name: "Theme interpretation", weight: 20 },
          { name: "Choreography creativity", weight: 20 },
          { name: "Synchronization", weight: 20 },
          { name: "Expressions & presence", weight: 20 },
          { name: "Overall impact", weight: 20 },
        ],
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Music Rhapsody",
    slug: "music-rhapsody",
    tagline: "Where Creativity Meets Rhythm",
    icon: "🎵",
    description:
      "Unified music event for acoustic, originals/rap, or instrumental sets in one showcase.",
    posterUrl:
      "https://res.cloudinary.com/dqb0zmval/image/upload/v1774329653/john-matychuk-gUK3lA3K7Yo-unsplash_dhmnjd.jpg",
    color: "#9c27b0",
    totalPrize: "52,000",
    basePrice: 999,
    pricePerMember: 0,
    minTeamSize: 1,
    maxTeamSize: 20,
    sortOrder: 11,
    subEvents: [
      {
        name: "Music Rhapsody",
        slug: "music-rhapsody",
        tagline: "Where Creativity Meets Rhythm",
        description:
          "Perform your strongest set—acoustic classic, original/rap, or instrumental; 4–5 minutes including setup.",
        posterUrl:
          "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800&q=80",
        minMembers: 1,
        maxMembers: 20,
        registrationFee: 999,
        prizePool: "52,000",
        date: new Date("2026-04-15T11:00:00"),
        time: "11:00 AM",
        venue: "Music Hall",
        guidelines:
          "Duration: 4–5 min incl. setup; team 1–20 with up to 2 accompanists.\n" +
          "Music: MP3/live; track/tech needs 48 hours prior; self-arranged instruments.\n" +
          "Performance: originals, covers, rap, unplugged, or instrumental; lyrics (if original) due 48 hours prior.\n" +
          "Content: no vulgar/offensive/discriminatory content; no substance-abuse references; costumes must suit university audience.\n" +
          "Don’ts: hazardous props, time breaches, stage damage, plagiarism.",
        judgingCriteria: [
          { name: "Creativity & originality", weight: 20 },
          { name: "Vocal/Instrumental skill", weight: 20 },
          { name: "Harmony/Arrangement", weight: 20 },
          { name: "Stage presence", weight: 20 },
          { name: "Overall impact", weight: 20 },
        ],
        sortOrder: 1,
      },
    ],
  },
  {
    name: "The Grand Open Mic Arena",
    slug: "grand-open-mic-arena",
    tagline: "Voice. Expression. Presence.",
    icon: "🎤",
    description:
      "Unified unplugged performance arena for stand-up, mimicry, poetry, spoken word, or solo theatre.",
    posterUrl:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800&q=80",
    color: "#ff7043",
    totalPrize: "32,000",
    basePrice: 499,
    pricePerMember: 0,
    minTeamSize: 1,
    maxTeamSize: 10,
    sortOrder: 12,
    subEvents: [
      {
        name: "The Grand Open Mic Arena",
        slug: "grand-open-mic-arena",
        tagline: "Voice. Expression. Presence.",
        description:
          "Solo or small-group unplugged acts: comedy, mimicry, poetry/shayari, spoken word, storytelling, or monologue.",
        posterUrl:
          "https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=800&q=80",
        minMembers: 1,
        maxMembers: 10,
        registrationFee: 499,
        prizePool: "32,000",
        date: new Date("2026-04-16T14:00:00"),
        time: "2:00 PM",
        venue: "Open Mic Stage",
        guidelines:
          "Duration: 4–5 min incl. setup; solo or group within limit; registration mandatory.\n" +
          "Tech: unplugged mic and basic stage; props/instruments/electronics self-arranged; keep minimal.\n" +
          "Performance: stand-up, mimicry (3+ impressions if mimicry), poetry/shayari/spoken word, storytelling, or monologue; Hindi/English; original encouraged.\n" +
          "Dress code: no vulgar/revealing outfits; above-knee requires stockings.\n" +
          "Don’ts: vulgar/offensive/discriminatory content, substance-abuse references, hazardous materials, stage damage, over time, external assistance.",
        judgingCriteria: [
          { name: "Content quality", weight: 20 },
          { name: "Delivery & timing", weight: 20 },
          { name: "Originality", weight: 20 },
          { name: "Audience engagement", weight: 20 },
          { name: "Stage presence", weight: 20 },
        ],
        sortOrder: 1,
      },
    ],
  },
];

// Flattened events list with parent competition metadata and default coordinators
export const eventsFlat = competitionsData.flatMap((competition) =>
  (competition.subEvents || []).map((sub) => ({
    ...sub,
    competition: {
      name: competition.name,
      slug: competition.slug,
      icon: competition.icon,
      color: competition.color,
      totalPrize: competition.totalPrize,
      basePrice: competition.basePrice,
      posterUrl: competition.posterUrl,
    },
    coordinatorName: sub.coordinatorName || "Prasoon Sharma",
    coordinatorPhone: sub.coordinatorPhone || "+91 72520 19809",
    subEvents: [],
  })),
);
