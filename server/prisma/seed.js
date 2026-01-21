// Database seed file for YouthVibe 2026
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create Events
  const events = [
    {
      id: uuidv4(),
      name: "Music Battle",
      slug: "music",
      description:
        "Showcase your musical talent in this epic battle of bands and solo performers.",
      maxTeamSize: 10,
      minTeamSize: 2,
      basePrice: 500,
      pricePerMember: 50,
      startDate: new Date("2026-02-20"),
      endDate: new Date("2026-02-22"),
    },
    {
      id: uuidv4(),
      name: "Dance Revolution",
      slug: "dance",
      description:
        "Express yourself through movement in various dance styles and competitions.",
      maxTeamSize: 20,
      minTeamSize: 2,
      basePrice: 600,
      pricePerMember: 40,
      startDate: new Date("2026-02-23"),
      endDate: new Date("2026-02-25"),
    },
    {
      id: uuidv4(),
      name: "Tech Summit",
      slug: "technical",
      description:
        "Hackathons, coding competitions, and technical challenges await.",
      maxTeamSize: 5,
      minTeamSize: 2,
      basePrice: 400,
      pricePerMember: 100,
      startDate: new Date("2026-02-26"),
      endDate: new Date("2026-02-28"),
    },
    {
      id: uuidv4(),
      name: "Arts Festival",
      slug: "arts",
      description:
        "Painting, sculpture, photography and creative arts showcase.",
      maxTeamSize: 40,
      minTeamSize: 2,
      basePrice: 450,
      pricePerMember: 30,
      startDate: new Date("2026-03-01"),
      endDate: new Date("2026-03-03"),
    },
  ];

  for (const event of events) {
    await prisma.event.upsert({
      where: { slug: event.slug },
      update: event,
      create: event,
    });
  }
  console.log("✅ Events created");

  // Create Admin users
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

  // Create sample teams for testing
  const sampleTeams = [
    {
      id: uuidv4(),
      teamName: "Rhythm Makers",
      leaderName: "Rahul Sharma",
      leaderEmail: "rahul@example.com",
      leaderPhone: "+919876543210",
      leaderWhatsapp: "+919876543210",
      gender: "male",
      collegeName: "IIT Delhi",
      competition: "music",
      status: "PAID",
      paymentStatus: "SUCCESS",
      registrationCode: "MUS-26-1234",
      idCardUrl: "https://example.com/id.jpg",
      bonafideUrl: "https://example.com/bonafide.pdf",
      teamLogoUrl: "https://example.com/logo.png",
    },
    {
      id: uuidv4(),
      teamName: "Dance Dynamos",
      leaderName: "Priya Singh",
      leaderEmail: "priya@example.com",
      leaderPhone: "+919876543211",
      leaderWhatsapp: "+919876543211",
      gender: "female",
      collegeName: "NID Ahmedabad",
      competition: "dance",
      status: "SUBMITTED",
      paymentStatus: "PENDING",
    },
    {
      id: uuidv4(),
      teamName: "Code Warriors",
      leaderName: "Amit Kumar",
      leaderEmail: "amit@example.com",
      leaderPhone: "+919876543212",
      leaderWhatsapp: "+919876543212",
      gender: "male",
      collegeName: "BITS Pilani",
      competition: "technical",
      status: "DRAFT",
      paymentStatus: "PENDING",
    },
  ];

  for (const team of sampleTeams) {
    await prisma.team.upsert({
      where: {
        leaderEmail_competition: {
          leaderEmail: team.leaderEmail,
          competition: team.competition,
        },
      },
      update: team,
      create: team,
    });
  }
  console.log("✅ Sample teams created");

  // Create sample team members
  const teamMembers = [
    {
      teamName: "Rhythm Makers",
      members: [
        {
          name: "Vijay Patel",
          email: "vijay@example.com",
          phone: "+919876543220",
          whatsapp: "+919876543220",
          gender: "male",
          role: "Vocalist",
        },
        {
          name: "Sneha Gupta",
          email: "sneha@example.com",
          phone: "+919876543221",
          whatsapp: "+919876543221",
          gender: "female",
          role: "Guitarist",
        },
        {
          name: "Raj Malhotra",
          email: "raj@example.com",
          phone: "+919876543222",
          whatsapp: "+919876543222",
          gender: "male",
          role: "Drummer",
        },
      ],
    },
    {
      teamName: "Dance Dynamos",
      members: [
        {
          name: "Kavita Rao",
          email: "kavita@example.com",
          phone: "+919876543230",
          whatsapp: "+919876543230",
          gender: "female",
          role: "Lead Dancer",
        },
        {
          name: "Arjun Nair",
          email: "arjun@example.com",
          phone: "+919876543231",
          whatsapp: "+919876543231",
          gender: "male",
          role: "Choreographer",
        },
      ],
    },
  ];

  for (const { teamName, members } of teamMembers) {
    const team = await prisma.team.findFirst({ where: { teamName } });
    if (team) {
      for (const member of members) {
        await prisma.teamMember.create({
          data: {
            id: uuidv4(),
            teamId: team.id,
            ...member,
          },
        });
      }
    }
  }
  console.log("✅ Sample team members created");

  console.log("🎉 Seeding completed!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
