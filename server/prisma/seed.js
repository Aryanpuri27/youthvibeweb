// Database seed file for YouthVibe 2026
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // ============================================
  // COMPETITIONS (Events) with Sub-Events
  // Competition-level fees and prizes; coordinator unified to Prasoon Sharma
  const competitionsData = [
    {
      name: "Dance Odyssey",
      slug: "dance-odyssey",
      tagline: "One Stage. Many Stories.",
      icon: "💃",
      description:
        "Dance Odyssey unites Story in Motion, Step Sync, and Heritage Moves under one competition format.",
      posterUrl:
        "https://images.unsplash.com/photo-1547153760-18fc86324498?w=800&q=80",
      color: "#e91e63",
      totalPrize: "82,000",
      basePrice: 3500,
      pricePerMember: 0,
      minTeamSize: 1,
      maxTeamSize: 30,
      sortOrder: 1,
      subEvents: [
        {
          name: "Story in Motion",
          slug: "story-in-motion",
          tagline: "Express the story with rhythm",
          description:
            "Theme-based dance performance around story, folklore, mythology, social issue, life experience, or dance form.",
          posterUrl:
            "https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?w=800&q=80",
          minMembers: 1,
          maxMembers: 30,
          registrationFee: 3500,
          prizePool: "82,000",
          date: new Date("2026-04-14T10:00:00"),
          time: "10:00 AM",
          venue: "Main Auditorium",
          guidelines:
            "General: 4-5 min including setup; registration mandatory; Dance Odyssey registration covers all rounds and prizes.\n" +
            "Song approval: submit track 48 hours before event.\n" +
            "Tech: MP3 only; submit via USB before performance; bring backup music.\n" +
            "Theme: present a clear story / social issue / folklore / mythology / life experience / dance form.\n" +
            "Props allowed (self-managed); costumes must be pre-verified by coordinators.\n" +
            "Prohibited: vulgar choreography/gestures/lyrics/costumes; fire/water/glass/hazardous props; dangerous equipment; exceeding time; damage to venue; external assistance; offensive or discriminatory content; substance-abuse references.\n" +
            "Dress code: no vulgar or revealing outfits; no deep necklines/backless/excessively cropped costumes; skirts above the knee require stockings; costumes must suit a university audience; violations may lead to disqualification.",
          judgingCriteria: [
            { name: "Theme interpretation", weight: 20 },
            { name: "Choreography creativity", weight: 20 },
            { name: "Synchronization", weight: 20 },
            { name: "Expressions & stage presence", weight: 20 },
            { name: "Overall impact", weight: 20 },
          ],
          sortOrder: 1,
        },
        {
          name: "Step Sync",
          slug: "step-sync",
          tagline: "Dance Fusion Showcase",
          description:
            "Fusion dance round where each team must present at least two clearly identifiable dance styles.",
          posterUrl:
            "https://images.unsplash.com/photo-1504609813442-a8924e83f76e?w=800&q=80",
          minMembers: 1,
          maxMembers: 30,
          registrationFee: 3500,
          prizePool: "82,000",
          date: new Date("2026-04-14T15:00:00"),
          time: "3:00 PM",
          venue: "Main Auditorium",
          guidelines:
            "General: 4-5 min including setup; registration mandatory; Dance Odyssey registration covers all rounds and prizes.\n" +
            "Song approval: submit track 48 hours before event.\n" +
            "Tech: MP3 only; submit via USB before performance; bring backup music.\n" +
            "Round focus: present at least two clearly identifiable dance styles with smooth transitions.\n" +
            "Props and costumes allowed (self-managed); costumes must be pre-verified by coordinators.\n" +
            "Prohibited: vulgar choreography/gestures/lyrics/costumes; fire/water/glass/hazardous props; dangerous equipment; exceeding time; damage to venue; external assistance; offensive or discriminatory content; substance-abuse references.\n" +
            "Dress code: no vulgar or revealing outfits; no deep necklines/backless/excessively cropped costumes; skirts above the knee require stockings; costumes must suit a university audience; violations may lead to disqualification.",
          judgingCriteria: [
            { name: "Style fusion technique", weight: 20 },
            { name: "Technical execution", weight: 20 },
            { name: "Choreography creativity", weight: 20 },
            { name: "Synchronization", weight: 20 },
            { name: "Audience engagement", weight: 20 },
          ],
          sortOrder: 2,
        },
        {
          name: "Heritage Moves",
          slug: "heritage-moves",
          tagline: "One Stage, Many Cultures",
          description:
            "Folk dance round representing one state or one country with cultural authenticity.",
          posterUrl:
            "https://images.unsplash.com/photo-1535525153412-5a42439a210d?w=800&q=80",
          minMembers: 1,
          maxMembers: 30,
          registrationFee: 3500,
          prizePool: "82,000",
          date: new Date("2026-04-15T10:00:00"),
          time: "10:00 AM",
          venue: "Open Air Theatre",
          guidelines:
            "General: 4-5 min including setup; registration mandatory; Dance Odyssey registration covers all rounds and prizes.\n" +
            "Song approval: submit track 48 hours before event.\n" +
            "Tech: MP3 only; submit via USB before performance; bring backup music.\n" +
            "Round focus: represent one state or one country; dance form must be folk; cultural authenticity is mandatory; declare the region during registration.\n" +
            "Props allowed (self-managed); costumes must be pre-verified by coordinators.\n" +
            "Prohibited: vulgar choreography/gestures/lyrics/costumes; fire/water/glass/hazardous props; dangerous equipment; exceeding time; damage to venue; external assistance; offensive or discriminatory content; substance-abuse references.\n" +
            "Dress code: no vulgar or revealing outfits; no deep necklines/backless/excessively cropped costumes; skirts above the knee require stockings; costumes must suit a university audience; violations may lead to disqualification.",
          judgingCriteria: [
            { name: "Cultural authenticity", weight: 20 },
            { name: "Technical execution", weight: 20 },
            { name: "Costume presentation", weight: 20 },
            { name: "Traditional choreography", weight: 20 },
            { name: "Synchronization", weight: 20 },
          ],
          sortOrder: 3,
        },
      ],
    },
    {
      name: "Music Rhapsody",
      slug: "music-rhapsody",
      tagline: "Where Creativity Meets Rhythm",
      icon: "🎵",
      description:
        "Music Rhapsody includes Classic Unplugged, Original Beats & Rap Battle, and Live Instrumental Showcase.",
      posterUrl:
        "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80",
      color: "#9c27b0",
      totalPrize: "52,000",
      basePrice: 3500,
      pricePerMember: 0,
      minTeamSize: 1,
      maxTeamSize: 30,
      sortOrder: 2,
      subEvents: [
        {
          name: "Classic Unplugged",
          slug: "classic-unplugged",
          tagline: "Old melodies with a new soul",
          description:
            "Acoustic reinterpretation of Bollywood classics from the 1950s to 1990s.",
          posterUrl:
            "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800&q=80",
          minMembers: 1,
          maxMembers: 10,
          registrationFee: 3500,
          prizePool: "52,000",
          date: new Date("2026-04-15T11:00:00"),
          time: "11:00 AM",
          venue: "Music Hall",
          guidelines:
            "General: team up to 30; 4-5 min including setup; registration mandatory; Music Rhapsody registration covers all rounds and prizes.\n" +
            "Tech: MP3 track if used; submit via USB; backup track recommended; arrange instruments yourself.\n" +
            "Round format: 1-10 participants; 100% acoustic (no electronic backing); reinterpret Bollywood classics from 1950s-1990s.\n" +
            "Vocals: at least one vocalist; backing vocals allowed.\n" +
            "Reinterpretation: tempo/scale/arrangement/genre can change (jazz/folk/unplugged).\n" +
            "Song approval: submit selected song 48 hours before the event.\n" +
            "Don’ts: vulgar content; hazardous props; time overruns; stage damage; external assistance; substance-abuse references; discriminatory/offensive content.\n" +
            "Dress code: outfits must be respectful and suitable for a university audience.",
          judgingCriteria: [
            { name: "Creativity & uniqueness of reinterpretation", weight: 20 },
            { name: "Vocal quality & expression", weight: 20 },
            { name: "Instrumental skill & arrangement", weight: 20 },
            { name: "Preservation of original essence", weight: 20 },
            { name: "Overall musical harmony", weight: 20 },
          ],
          sortOrder: 1,
        },
        {
          name: "Original Beats & Rap Battle",
          slug: "original-beats-rap-battle",
          tagline: "Where creativity meets rhythm",
          description:
            "Original songs/rap platform showcasing lyrical creativity, authenticity, and performance energy.",
          posterUrl:
            "https://images.unsplash.com/photo-1598387993441-a364f854c3e1?w=800&q=80",
          minMembers: 1,
          maxMembers: 10,
          registrationFee: 3500,
          prizePool: "52,000",
          date: new Date("2026-04-15T15:00:00"),
          time: "3:00 PM",
          venue: "Music Hall",
          guidelines:
            "General: team up to 30; 4-5 min including setup; registration mandatory; Music Rhapsody registration covers all rounds and prizes.\n" +
            "Tech: MP3 track if used; submit via USB; backup track recommended; arrange instruments yourself.\n" +
            "Round format: 1-10 participants; lyrics must be 100% original; languages allowed: Hindi/English/Punjabi/Regional/Mixed.\n" +
            "Performance formats: original singing or rap; with live instruments; with DJ/producer; or a cappella.\n" +
            "Submissions: lyrics and brief theme/message due 48 hours before event; credit any beats used.\n" +
            "Don’ts: plagiarism or reused verses; vulgar or offensive content; hazardous materials; time overruns; stage damage; external assistance; substance-abuse references; discriminatory/offensive content.\n" +
            "Dress code: outfits must be respectful and suitable for a university audience.",
          judgingCriteria: [
            { name: "Lyrical creativity & originality", weight: 20 },
            { name: "Flow, rhythm & delivery", weight: 20 },
            { name: "Stage presence & energy", weight: 20 },
            { name: "Technical skill & clarity", weight: 20 },
            { name: "Overall impact", weight: 20 },
          ],
          sortOrder: 2,
        },
        {
          name: "Live Instrumental Showcase",
          slug: "live-instrumental-showcase",
          tagline: "Experience music without words",
          description:
            "Purely instrumental round for solo or group performances with creative soundscape building.",
          posterUrl:
            "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&q=80",
          minMembers: 1,
          maxMembers: 10,
          registrationFee: 3500,
          prizePool: "52,000",
          date: new Date("2026-04-16T11:00:00"),
          time: "11:00 AM",
          venue: "Music Hall",
          guidelines:
            "General: team up to 30; 4-5 min including setup; registration mandatory; Music Rhapsody registration covers all rounds and prizes.\n" +
            "Tech: MP3 track if used; submit via USB; backup track recommended; arrange instruments yourself.\n" +
            "Round format: 1-10 participants; entirely instrumental (no vocals). Solo or group allowed.\n" +
            "Electronics: effects, loop stations, live sampling, synthesizers allowed; no limit on instruments.\n" +
            "Don’ts: vulgar content; hazardous materials; time overruns; stage damage; external assistance; substance-abuse references; discriminatory/offensive content.\n" +
            "Dress code: outfits must be respectful and suitable for a university audience.",
          judgingCriteria: [
            { name: "Musical composition & creativity", weight: 20 },
            { name: "Technical proficiency", weight: 20 },
            { name: "Soundscape creation", weight: 20 },
            { name: "Musical harmony & balance", weight: 20 },
            { name: "Overall impact & engagement", weight: 20 },
          ],
          sortOrder: 3,
        },
      ],
    },
    {
      name: "The Grand Open Mic Arena",
      slug: "grand-open-mic-arena",
      tagline: "Voice. Expression. Presence.",
      icon: "🎤",
      description:
        "A three-round unplugged platform: Mic Spotlight, Alfaaz Unplugged, and Stage Saga.",
      posterUrl:
        "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800&q=80",
      color: "#ff7043",
      totalPrize: "32,000",
      basePrice: 1000,
      pricePerMember: 0,
      minTeamSize: 1,
      maxTeamSize: 4,
      sortOrder: 3,
      subEvents: [
        {
          name: "Mic Spotlight",
          slug: "mic-spotlight",
          tagline: "Humor meets talent",
          description:
            "Stand-up comedy or mimicry/impressions performance based on voice, expressions, and stage presence.",
          posterUrl:
            "https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=800&q=80",
          minMembers: 1,
          maxMembers: 4,
          registrationFee: 1000,
          prizePool: "32,000",
          date: new Date("2026-04-16T14:00:00"),
          time: "2:00 PM",
          venue: "Open Mic Stage",
          guidelines:
            "General: 4-5 min max including setup; team registers, but each round performance is solo; registration covers all rounds and prizes.\n" +
            "Tech: unplugged; only microphone and basic stage setup provided; no props, instruments, or electronic devices.\n" +
            "Round format: stand-up comedy or mimicry/impressions; 1-4 participants allowed per team for this round.\n" +
            "Content: original encouraged; mimicry must include at least three different impressions; rely on voice, expressions, stage presence.\n" +
            "Prohibited: props/equipment; vulgar, offensive, or discriminatory content; external assistance; time overruns; damage to stage; unauthorized material. Judges' decision final.\n" +
            "Dress code: respectful and suitable for a university audience.",
          judgingCriteria: [
            { name: "Humor effectiveness & engagement", weight: 20 },
            { name: "Timing & delivery", weight: 20 },
            { name: "Accuracy/variety of impressions", weight: 20 },
            { name: "Creativity & originality", weight: 20 },
            { name: "Stage presence", weight: 20 },
          ],
          sortOrder: 1,
        },
        {
          name: "Alfaaz Unplugged",
          slug: "alfaaz-unplugged",
          tagline: "Poetry, Shayari & Mushaira",
          description:
            "Poetry/spoken-word recitation round for expressive and emotive performance.",
          posterUrl:
            "https://images.unsplash.com/photo-1474631245212-32dc3c8310c6?w=800&q=80",
          minMembers: 1,
          maxMembers: 4,
          registrationFee: 1000,
          prizePool: "32,000",
          date: new Date("2026-04-16T16:00:00"),
          time: "4:00 PM",
          venue: "Open Mic Stage",
          guidelines:
            "General: 4-5 min max including setup; team registers, but performance is solo; registration covers all rounds and prizes.\n" +
            "Tech: unplugged; microphone only; props/instruments not allowed.\n" +
            "Round format: Poetry/Shayari/spoken word; languages: Hindi/English/Punjabi/Regional; original compositions strongly encouraged.\n" +
            "Submission: written copy of poem must be provided to judges for reference. 1-4 participants allowed per team for this round.\n" +
            "Prohibited: props/instruments; vulgar, offensive, or discriminatory content; external assistance; time overruns; damage to stage; unauthorized material. Judges' decision final.\n" +
            "Dress code: respectful and suitable for a university audience.",
          judgingCriteria: [
            { name: "Emotional depth & message", weight: 20 },
            { name: "Linguistic creativity & originality", weight: 20 },
            { name: "Recitation quality & expression", weight: 20 },
            { name: "Audience engagement", weight: 20 },
            { name: "Overall impact", weight: 20 },
          ],
          sortOrder: 2,
        },
        {
          name: "Stage Saga",
          slug: "stage-saga",
          tagline: "Theatre that speaks to society",
          description:
            "Short solo theatrical round featuring monologue, character act, or dramatic scene.",
          posterUrl:
            "https://images.unsplash.com/photo-1569930784237-ea65a652d9da?w=800&q=80",
          minMembers: 1,
          maxMembers: 4,
          registrationFee: 1000,
          prizePool: "32,000",
          date: new Date("2026-04-17T11:00:00"),
          time: "11:00 AM",
          venue: "Seminar Hall",
          guidelines:
            "General: 4-5 min max including setup; team registers, but performance is solo; registration covers all rounds and prizes.\n" +
            "Tech: unplugged; microphone only; props/instruments not allowed.\n" +
            "Round format: solo monologue, character act, or short dramatic scene; focus on acting ability, dialogue delivery, and character portrayal.\n" +
            "Participation: 1-4 participants allowed per team for this round.\n" +
            "Prohibited: props/instruments/electronics; vulgar, offensive, or discriminatory content; external assistance; time overruns; damage to stage; unauthorized material. Judges' decision final.\n" +
            "Dress code: respectful and suitable for a university audience.",
          judgingCriteria: [
            { name: "Acting skills & character portrayal", weight: 20 },
            { name: "Expression & dialogue delivery", weight: 20 },
            { name: "Creativity & storytelling", weight: 20 },
            { name: "Stage presence & engagement", weight: 20 },
            { name: "Overall dramatic impact", weight: 20 },
          ],
          sortOrder: 3,
        },
      ],
    },
    // Standalone tech competitions
    {
      name: "Aerogenesis",
      slug: "aerogenesis",
      tagline: "Drone Racing Championship",
      icon: "🚁",
      description:
        "High-speed quadcopter racing challenge with lap-time based rankings.",
      posterUrl:
        "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80",
      color: "#1e88e5",
      totalPrize: "20,100",
      basePrice: 800,
      pricePerMember: 0,
      minTeamSize: 1,
      maxTeamSize: 4,
      sortOrder: 5,
      subEvents: [
        {
          name: "Aerogenesis",
          slug: "aerogenesis-main",
          tagline: "Drone Racing Championship",
          description:
            "High-speed quadcopter racing challenge with lap-time based rankings.",
          posterUrl:
            "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80",
          minMembers: 1,
          maxMembers: 4,
          registrationFee: 800,
          prizePool: "20,100",
          date: new Date("2026-04-14T12:00:00"),
          time: "12:00 PM",
          venue: "Tech Arena",
          guidelines:
            "Team: up to 4 members; one designated pilot; others may be spotter/technician/coordinator; registration mandatory.\n" +
            "Drone: quadcopters only; min 4-inch prop; max frame 450 mm wheelbase; weight 550-900 g with battery.\n" +
            "Race format: two official laps per team; best lap counts; tie-breaker lap possible; official judges record timings.\n" +
            "Safety: mandatory pre-flight inspection; disarm immediately after crashes; flying outside race zone prohibited; unsafe drones may be disqualified.\n" +
            "Prohibited: unsafe flying, interference with other drones, damaging arena. Judges' decision final.",
          judgingCriteria: [
            { name: "Best Lap Time", weight: 40 },
            { name: "Control", weight: 20 },
            { name: "Safety", weight: 20 },
            { name: "Consistency", weight: 20 },
          ],
          sortOrder: 1,
        },
      ],
    },
    {
      name: "RC Strike",
      slug: "rc-strike",
      tagline: "Robotics Football Showdown",
      icon: "🤖",
      description:
        "Wireless manual robots compete in football-style 1v1 or 2v2 matches.",
      posterUrl:
        "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=800&q=80",
      color: "#1565c0",
      totalPrize: "20,100",
      basePrice: 800,
      pricePerMember: 0,
      minTeamSize: 1,
      maxTeamSize: 4,
      sortOrder: 6,
      subEvents: [
        {
          name: "RC Strike",
          slug: "rc-strike-main",
          tagline: "Robotics Football Showdown",
          description:
            "Wireless manual robots compete in football-style 1v1 or 2v2 matches.",
          posterUrl:
            "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=800&q=80",
          minMembers: 1,
          maxMembers: 4,
          registrationFee: 800,
          prizePool: "20,100",
          date: new Date("2026-04-15T11:00:00"),
          time: "11:00 AM",
          venue: "Robotics Arena",
          guidelines:
            "Team: up to 4 members; registration mandatory. Match formats: 1v1 or 2v2; defend your goal and score.\n" +
            "Robot: max size 30x30x30 cm; max weight 5 kg (±5%); wireless manual control; battery securely integrated.\n" +
            "Mobility: wheels or tracks allowed; flying robots, suction/glue, or arena-damaging mechanisms not allowed.\n" +
            "Safety: must pass inspection; unsafe robots may be disqualified; batteries enclosed.\n" +
            "Don’ts: damaging arena surface; dangerous mechanisms; intentional interference with opponents. Judges' decision final.",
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
      name: "Velocity Cup",
      slug: "velocity-cup",
      tagline: "RC Racing Challenge",
      icon: "🏎️",
      description:
        "Remote-controlled car race focused on speed, stability, and precision.",
      posterUrl:
        "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=800&q=80",
      color: "#0d47a1",
      totalPrize: "20,100",
      basePrice: 800,
      pricePerMember: 0,
      minTeamSize: 1,
      maxTeamSize: 4,
      sortOrder: 7,
      subEvents: [
        {
          name: "Velocity Cup",
          slug: "velocity-cup-main",
          tagline: "RC Racing Challenge",
          description:
            "Remote-controlled car race focused on speed, stability, and precision.",
          posterUrl:
            "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=800&q=80",
          minMembers: 1,
          maxMembers: 4,
          registrationFee: 800,
          prizePool: "20,100",
          date: new Date("2026-04-16T11:00:00"),
          time: "11:00 AM",
          venue: "Race Track Arena",
          guidelines:
            "Team: 4 participants; registration mandatory.\n" +
            "Vehicle: max dimensions 400x350x200 mm; wireless, battery-operated only; rubber tires required; functional braking system required.\n" +
            "Race: cars must be race-ready; must not leave debris; starting before referee signal is penalized; attempts to damage other vehicles lead to disqualification.\n" +
            "Safety: operate within arena control range; bring spare batteries.\n" +
            "Prohibited: fuel engines; deliberate collisions; damaging the racetrack. Judges' decision final.",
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
    // Standalone runway competitions
    {
      name: "Fashion Reboot",
      slug: "fashion-reboot",
      tagline: "Mr. & Ms. YouthVibe",
      icon: "👗",
      description: "Solo runway and personality showcase.",
      posterUrl:
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
      color: "#d81b60",
      totalPrize: "20,100",
      basePrice: 800,
      pricePerMember: 0,
      minTeamSize: 1,
      maxTeamSize: 1,
      sortOrder: 8,
      subEvents: [
        {
          name: "Fashion Reboot",
          slug: "fashion-reboot-main",
          tagline: "Solo runway and personality showcase",
          description:
            "Solo fashion event combining ramp walk, self introduction, and Q&A.",
          posterUrl:
            "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
          minMembers: 1,
          maxMembers: 1,
          registrationFee: 800,
          prizePool: "20,100",
          date: new Date("2026-04-17T17:00:00"),
          time: "5:00 PM",
          venue: "Main Auditorium",
          guidelines:
            "Solo event; age 16+; report 30 minutes before scheduled segment; registration mandatory.\n" +
            "Bring your own outfits and styling materials; music (if needed) must be MP3 on USB before performance; props allowed only if safe and non-damaging.\n" +
            "Ramp Walk: present confident runway walk with posture, attitude, and presentation aligned to the theme.\n" +
            "Self Introduction & Q&A: introduce yourself; judges may ask questions to evaluate communication and spontaneity.\n" +
            "Regulations: vulgarity prohibited; organizers may disqualify inappropriate performances; judges' decisions final.\n" +
            "General note: participants may also enter Paridhaan; organizers not responsible for quick costume changes; final authority rests with Team Department of Youth Capital.",
          judgingCriteria: [
            { name: "Ramp walk technique", weight: 25 },
            { name: "Confidence & attitude", weight: 25 },
            { name: "Styling & presentation", weight: 20 },
            { name: "Communication & clarity", weight: 15 },
            { name: "Overall personality", weight: 15 },
          ],
          sortOrder: 1,
        },
      ],
    },
    {
      name: "Paridhaan",
      slug: "paridhaan",
      tagline: "Group Runway Revolution",
      icon: "🧥",
      description:
        "Group fashion walk highlighting coordination, choreography, and costume design.",
      posterUrl:
        "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80",
      color: "#c2185b",
      totalPrize: "20,100",
      basePrice: 800,
      pricePerMember: 0,
      minTeamSize: 8,
      maxTeamSize: 15,
      sortOrder: 9,
      subEvents: [
        {
          name: "Paridhaan",
          slug: "paridhaan-main",
          tagline: "Group Runway Revolution",
          description:
            "Group fashion walk highlighting coordination, choreography, and costume design.",
          posterUrl:
            "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80",
          minMembers: 8,
          maxMembers: 15,
          registrationFee: 800,
          prizePool: "20,100",
          date: new Date("2026-04-17T19:00:00"),
          time: "7:00 PM",
          venue: "Main Auditorium",
          guidelines:
            "Group event (8-15 participants); age 16+; registration mandatory; report 30 minutes before performance.\n" +
            "Schedule: Day 01 optional rehearsal/presentation; Day 02 final parade.\n" +
            "Performance window: 15 minutes including setup/clearance; actual stage time 5-7 minutes; T-shaped ramp provided.\n" +
            "Teams must bring their own props, costumes, and accessories; submit two copies of soundtrack (MP3/WAV 320 kbps) before event.\n" +
            "May include up to 10 additional support members (designer/choreographer/makeup/manager).\n" +
            "Prohibited: fire/candles/cigarettes/alcohol/hazardous materials; vulgar or inappropriate costumes; damaging the stage; unsafe props.\n" +
            "Facilities: shared green room provided. Judges/organizers may stop performances if inappropriate; decisions are final; participants in Fashion Reboot may also join Paridhaan but must manage costume changes themselves.",
          judgingCriteria: [
            { name: "Coordination", weight: 20 },
            { name: "Creativity & theme relevance", weight: 20 },
            { name: "Confidence", weight: 20 },
            { name: "Styling", weight: 20 },
            { name: "Overall presentation & impact", weight: 20 },
          ],
          sortOrder: 1,
        },
      ],
    },
    // Standalone sports competitions
    {
      name: "YouthVibe Box Cricket Tournament",
      slug: "box-cricket",
      tagline: "Fast format. High intensity.",
      icon: "🏏",
      description:
        "6-over box cricket tournament emphasizing quick decision-making and teamwork.",
      posterUrl:
        "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&q=80",
      color: "#43a047",
      totalPrize: "20,100",
      basePrice: 2500,
      pricePerMember: 0,
      minTeamSize: 6,
      maxTeamSize: 8,
      sortOrder: 10,
      subEvents: [
        {
          name: "YouthVibe Box Cricket Tournament",
          slug: "box-cricket-main",
          tagline: "Fast format. High intensity.",
          description:
            "6-over box cricket tournament emphasizing quick decision-making and teamwork.",
          posterUrl:
            "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&q=80",
          minMembers: 6,
          maxMembers: 8,
          registrationFee: 2500,
          prizePool: "20,100",
          date: new Date("2026-04-14T09:00:00"),
          time: "9:00 AM",
          venue: "Box Cricket Ground",
          guidelines:
            "Team: 6 on field + 2 substitutes (total 8).\n" +
            "Match format: 6 overs per side; box cricket rules apply unless specified.\n" +
            "Bowling: max 3-step run-up; each player bowls exactly 1 over; ball bouncing twice before crease is a No Ball; two beamers by same bowler removes them from bowling.\n" +
            "Scoring: Front net direct = 6 runs; front net after floor = 4 runs; side nets direct = 1 run; running between wickets allowed.\n" +
            "Special: direct hit over nets without touching = OUT; net catch before ground = OUT.\n" +
            "Extras: No-ball/Wide = +2 runs; No-ball gives Free Hit; Overs 1-5 extras not re-bowled; final over extras re-bowled.\n" +
            "Power over: 6th over power; runs doubled; each wicket -5 runs.\n" +
            "Conduct: discipline and sportsmanship required; disrespect or damage may lead to penalties; organizers may modify rules/schedule; their decision is final.",
          judgingCriteria: [
            { name: "Match performance", weight: 40 },
            { name: "Strategy & execution", weight: 20 },
            { name: "Discipline", weight: 20 },
            { name: "Sportsmanship", weight: 20 },
          ],
          sortOrder: 1,
        },
      ],
    },
    {
      name: "YouthVibe Football Tournament",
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
      sortOrder: 11,
      subEvents: [
        {
          name: "YouthVibe Football Tournament",
          slug: "football-tournament-main",
          tagline: "Tactical play and teamwork",
          description:
            "Competitive football tournament with extra time and penalties for tie-breaks.",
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
            "Team: 11 on field + 4 substitutes (total 15).\n" +
            "Match duration: 25 minutes per half; 10-minute halftime.\n" +
            "Tie-break: extra time 10 minutes per half; if still tied, penalty shootout.\n" +
            "Conduct: discipline, respect for referees/opponents; violent or aggressive conduct forbidden; damage to field/infrastructure prohibited.\n" +
            "Organizer rights: may modify rules, adjust schedules, make final decisions; final authority with Department of Youth Capital.",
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
      name: "YouthVibe Chess Championship",
      slug: "chess-championship",
      tagline: "Strategy under pressure",
      icon: "♟️",
      description: "Individual rapid knockout chess tournament.",
      posterUrl:
        "https://images.unsplash.com/photo-1528819622765-d6bcf132f793?w=800&q=80",
      color: "#4caf50",
      totalPrize: "20,100",
      basePrice: 800,
      pricePerMember: 0,
      minTeamSize: 1,
      maxTeamSize: 1,
      sortOrder: 12,
      subEvents: [
        {
          name: "YouthVibe Chess Championship",
          slug: "chess-championship-main",
          tagline: "Strategy under pressure",
          description: "Individual rapid knockout chess tournament.",
          posterUrl:
            "https://images.unsplash.com/photo-1528819622765-d6bcf132f793?w=800&q=80",
          minMembers: 1,
          maxMembers: 1,
          registrationFee: 800,
          prizePool: "20,100",
          date: new Date("2026-04-16T10:00:00"),
          time: "10:00 AM",
          venue: "Chess Hall",
          guidelines:
            "Format: rapid knockout; 15 minutes per player; increment may be added if clocks available.\n" +
            "Tie-break: blitz tie-break if drawn; arbiter may decide final format.\n" +
            "Conduct: discipline and respect for officials; damage to venue prohibited; organizer decisions are final.",
          judgingCriteria: [
            { name: "Result", weight: 50 },
            { name: "Strategy", weight: 20 },
            { name: "Time Mgmt", weight: 15 },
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
      basePrice: 800,
      pricePerMember: 0,
      minTeamSize: 1,
      maxTeamSize: 1,
      sortOrder: 13,
      subEvents: [
        {
          name: "YouthVibe Badminton Championship",
          slug: "badminton-championship-main",
          tagline: "Agility, endurance, precision",
          description:
            "Knockout singles championship for men and women with standard best-of-3 format.",
          posterUrl:
            "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&q=80",
          minMembers: 1,
          maxMembers: 1,
          registrationFee: 800,
          prizePool: "20,100",
          date: new Date("2026-04-17T09:00:00"),
          time: "9:00 AM",
          venue: "Badminton Court",
          guidelines:
            "Categories: Men's Singles and Women's Singles; registration mandatory.\n" +
            "Format: knockout draws; best of 3 games to 21 points; win by 2; at 29-29 next point wins.\n" +
            "Tie-break: standard badminton rules apply.\n" +
            "Conduct: discipline and respect for officials/opponents; damage to venue prohibited; organizer decisions are final.",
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
  ];

  // Create competitions with sub-events
  for (const competition of competitionsData) {
    const { subEvents, ...eventData } = competition;
    const normalizedSubEvents = subEvents.map((sub) => ({
      coordinatorName: "Prasoon Sharma",
      coordinatorPhone: "+91 72520 19809",
      ...sub,
    }));

    const event = await prisma.event.upsert({
      where: { slug: eventData.slug },
      update: {
        ...eventData,
        startDate: new Date("2026-04-14"),
        endDate: new Date("2026-04-17"),
      },
      create: {
        id: uuidv4(),
        ...eventData,
        startDate: new Date("2026-04-14"),
        endDate: new Date("2026-04-17"),
      },
    });

    console.log(`✅ Created competition: ${event.name}`);

    for (const subEvent of normalizedSubEvents) {
      await prisma.subEvent.upsert({
        where: {
          eventId_slug: {
            eventId: event.id,
            slug: subEvent.slug,
          },
        },
        update: {
          ...subEvent,
          eventId: event.id,
        },
        create: {
          id: uuidv4(),
          ...subEvent,
          eventId: event.id,
        },
      });
      console.log(`   └─ Sub-event: ${subEvent.name}`);
    }
  }

  console.log("\n✅ All competitions and sub-events created!");

  // ============================================
  // ADMIN USERS
  // ============================================

  const adminPassword = await bcrypt.hash("YouthVibe2026!", 12);

  const admins = [
    {
      id: uuidv4(),
      email: "admin@youthvibe.in",
      password: adminPassword,
      name: "Super Admin",
      role: "SUPER_ADMIN",
    },
    {
      id: uuidv4(),
      email: "organizer@youthvibe.in",
      password: adminPassword,
      name: "Event Organizer",
      role: "ORGANIZER",
    },
    {
      id: uuidv4(),
      email: "judge@youthvibe.in",
      password: adminPassword,
      name: "Competition Judge",
      role: "JUDGE",
    },
  ];

  for (const admin of admins) {
    await prisma.admin.upsert({
      where: { email: admin.email },
      update: admin,
      create: admin,
    });
  }
  console.log("✅ Admin users created");

  // ============================================
  // ANNOUNCEMENTS
  // ============================================

  const announcements = [
    {
      id: uuidv4(),
      title: "Early Bird Registration Open!",
      content: "Register before Feb 1st and get 20% off on all events!",
      category: "ALL",
      isActive: true,
      priority: "HIGH",
    },
    {
      id: uuidv4(),
      title: "Hackathon Theme Revealed",
      content:
        "This year's hackathon theme: 'AI for Good'. Build solutions that make a difference!",
      category: "TECHNICAL",
      isActive: true,
      priority: "NORMAL",
    },
    {
      id: uuidv4(),
      title: "Accommodation Available",
      content:
        "Limited hostel rooms available for outstation participants. Book now!",
      category: "ALL",
      isActive: true,
      priority: "NORMAL",
    },
  ];

  for (const announcement of announcements) {
    await prisma.announcement.upsert({
      where: { id: announcement.id },
      update: announcement,
      create: announcement,
    });
  }
  console.log("✅ Announcements created");

  console.log("\n🎉 Database seeding completed successfully!");
  console.log("\n📋 Summary:");
  console.log(`   - ${competitionsData.length} Competitions`);
  console.log(
    `   - ${competitionsData.reduce((acc, c) => acc + c.subEvents.length, 0)} Sub-events`,
  );
  console.log(`   - ${admins.length} Admin users`);
  console.log(`   - ${announcements.length} Announcements`);
  console.log("\n🔐 Admin Login:");
  console.log("   Email: admin@youthvibe.in");
  console.log("   Password: YouthVibe2026!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
