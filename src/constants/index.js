// Competition Categories with details
const COMPETITION_CATEGORIES = [
  {
    id: "music",
    name: "Music",
    icon: "🎵",
    color: "#e3a458",
    description: "Solo/Band performances, Singing, Instrumental",
    minMembers: 1,
    maxMembers: 10,
    entryFee: 500,
    src: "/events/SINGING.jpeg",
  },
  {
    id: "dance",
    name: "Dance",
    icon: "💃",
    color: "#a02128",
    description: "Solo/Group dance, Choreography, Traditional & Western",
    minMembers: 1,
    maxMembers: 20,
    entryFee: 750,
    src: "/events/DANCE.jpeg",
  },
  {
    id: "technical",
    name: "Technical",
    icon: "💻",
    color: "#4a90d9",
    description: "Hackathons, Coding competitions, Robotics",
    minMembers: 2,
    maxMembers: 5,
    entryFee: 400,
    src: "/events/BGMI.jpeg",
  },
  {
    id: "arts",
    name: "Arts & Crafts",
    icon: "🎨",
    color: "#7cb342",
    description: "Painting, Sketching, Sculpture, Digital Art",
    minMembers: 1,
    maxMembers: 3,
    entryFee: 300,
    src: "/events/FASHION.jpeg",
  },
  {
    id: "fashion",
    name: "Fashion",
    icon: "👗",
    color: "#9c27b0",
    description: "Fashion shows, Costume design, Ramp walk",
    minMembers: 5,
    maxMembers: 25,
    entryFee: 1000,
    src: "/events/FASHION.jpeg",
  },
  {
    id: "gaming",
    name: "Gaming",
    icon: "🎮",
    color: "#ff5722",
    description: "BGMI, Valorant, FIFA, Chess tournaments",
    minMembers: 1,
    maxMembers: 5,
    entryFee: 250,
    src: "/events/BGMI.jpeg",
  },
  {
    id: "drama",
    name: "Drama & Theater",
    icon: "🎭",
    color: "#795548",
    description: "Skits, Street plays, One-act plays",
    minMembers: 5,
    maxMembers: 15,
    entryFee: 600,
    src: "/events/DANCE.jpeg",
  },
  {
    id: "sports",
    name: "Sports",
    icon: "🏆",
    color: "#ffc107",
    description: "Arm Wrestling, Athletics, Team sports",
    minMembers: 1,
    maxMembers: 12,
    entryFee: 350,
    src: "/events/ARMWRESTLING.jpeg",
  },
];

// Admin Panel Navigation
const ADMIN_NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "teams", label: "Teams", icon: "👥" },
  { id: "events", label: "Events", icon: "🎭" },
  { id: "payments", label: "Payments", icon: "💰" },
  { id: "announcements", label: "Announcements", icon: "📢" },
  { id: "guidelines", label: "Guidelines", icon: "📋" },
  { id: "judges", label: "Judges & Scores", icon: "⚖️" },
  { id: "judge-portal", label: "Judge Portal", icon: "👨‍⚖️" },
  { id: "reports", label: "Reports", icon: "📈" },
  { id: "settings", label: "Settings", icon: "⚙️" },
];

// Registration Status
const REGISTRATION_STATUS = {
  DRAFT: { label: "Draft", color: "bg-gray-100 text-gray-700", icon: "📝" },
  SUBMITTED: {
    label: "Submitted",
    color: "bg-yellow-100 text-yellow-700",
    icon: "⏳",
  },
  PAID: { label: "Paid", color: "bg-green-100 text-green-700", icon: "✅" },
  CANCELLED: {
    label: "Cancelled",
    color: "bg-red-100 text-red-700",
    icon: "❌",
  },
};

// Payment Status
const PAYMENT_STATUS = {
  PENDING: { label: "Pending", color: "bg-yellow-100 text-yellow-700" },
  SUCCESS: { label: "Success", color: "bg-green-100 text-green-700" },
  FAILED: { label: "Failed", color: "bg-red-100 text-red-700" },
  REFUNDED: { label: "Refunded", color: "bg-purple-100 text-purple-700" },
};

const flavorlists = [
  {
    name: "ARM WRESTLING",
    src: "/events/ARMWRESTLING.jpeg",
    color: "brown",
    rotation: "md:rotate-[-8deg] rotate-0",
  },
  {
    name: "BGMI",
    src: "/events/BGMI.jpeg",
    color: "red",
    rotation: "md:rotate-[8deg] rotate-0",
  },
  {
    name: "DANCE",
    src: "/events/DANCE.jpeg",
    color: "blue",
    rotation: "md:rotate-[-8deg] rotate-0",
  },
  {
    name: "FASHION",
    src: "/events/FASHION.jpeg",
    color: "orange",
    rotation: "md:rotate-[8deg] rotate-0",
  },
  {
    name: "SINGING",
    src: "/events/SINGING.jpeg",
    color: "white",
    rotation: "md:rotate-[-8deg] rotate-0",
  },
  {
    name: "VIDEOGRAPHY",
    src: "/events/VIDEOGRAPHY.jpeg",
    color: "black",
    rotation: "md:rotate-[8deg] rotate-0",
  },
];

const nutrientLists = [
  { label: "Performers", amount: "100+" },
  { label: "Colleges", amount: "10+" },
  { label: "Stage Plays", amount: "20+" },
  { label: "Fashion Artists", amount: "40+" },
  { label: "And", amount: "More" },
];

const cards = [
  {
    src: "/events/ARMWRESTLING.jpeg",
    rotation: "rotate-z-[-10deg]",
    name: "Madison",
    img: "/images/p1.png",
    translation: "translate-y-[-5%]",
  },
  {
    src: "/events/BGMI.jpeg",
    rotation: "rotate-z-[4deg]",
    name: "Alexander",
    img: "/images/p2.png",
  },
  {
    src: "/events/DANCE.jpeg",
    rotation: "rotate-z-[-4deg]",
    name: "Andrew",
    img: "/images/p3.png",
    translation: "translate-y-[-5%]",
  },
  {
    src: "/events/FASHION.jpeg",
    rotation: "rotate-z-[4deg]",
    name: "Bryan",
    img: "/images/p4.png",
    translation: "translate-y-[5%]",
  },
  {
    src: "/events/SINGING.jpeg",
    rotation: "rotate-z-[-10deg]",
    name: "Chris",
    img: "/images/p5.png",
  },
  {
    src: "/events/VIDEOGRAPHY.jpeg",
    rotation: "rotate-z-[4deg]",
    name: "Devante",
    img: "/images/p6.png",
    translation: "translate-y-[5%]",
  },
  {
    src: "/events/ARMWRESTLING.jpeg",
    rotation: "rotate-z-[-3deg]",
    name: "Melisa",
    img: "/images/p7.png",
    translation: "translate-y-[10%]",
  },
];

export {
  flavorlists,
  nutrientLists,
  cards,
  COMPETITION_CATEGORIES,
  ADMIN_NAV_ITEMS,
  REGISTRATION_STATUS,
  PAYMENT_STATUS,
};
