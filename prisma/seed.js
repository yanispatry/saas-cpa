const { PrismaClient, Role } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const db = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";

  const admin = await db.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Admin",
      passwordHash: await bcrypt.hash("Admin123!", 10),
      role: Role.ADMIN
    }
  });

  const demoUser = await db.user.upsert({
    where: { email: "demo@linkflow.app" },
    update: {},
    create: {
      email: "demo@linkflow.app",
      name: "Demo User",
      passwordHash: await bcrypt.hash("Demo12345!", 10)
    }
  });

  await db.link.upsert({
    where: { slug: "abc123" },
    update: {},
    create: {
      userId: demoUser.id,
      destinationUrl: "https://vercel.com",
      slug: "abc123",
      clicks: 48,
      revenueEstimate: 0.312
    }
  });

  console.log("Seed complete");
  console.log({ admin: admin.email, demo: demoUser.email, sampleLink: "http://localhost:3000/go/abc123" });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
