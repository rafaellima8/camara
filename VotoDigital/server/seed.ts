import { db } from "./db";
import { users, sessions, proposals } from "@shared/schema";
import bcrypt from "bcrypt";

async function seed() {
  console.log("🌱 Starting database seed...");

  try {
    // Create admin user
    const adminPassword = await bcrypt.hash("admin123", 10);
    const [admin] = await db
      .insert(users)
      .values({
        username: "admin",
        password: adminPassword,
        fullName: "Administrador do Sistema",
        role: "admin",
        isActive: true,
      })
      .returning();

    console.log("✓ Created admin user");

    // Create vereadores
    const vereadorNames = [
      "João Silva Santos",
      "Maria Oliveira Costa",
      "Pedro Souza Lima",
      "Ana Paula Ferreira",
      "Carlos Eduardo Alves",
      "Juliana Martins Rocha",
      "Roberto Carlos Dias",
      "Fernanda Lima Santos",
      "Ricardo Mendes Silva",
      "Patrícia Costa Oliveira",
      "Marcos Paulo Souza",
      "Beatriz Ferreira Lima",
      "Lucas Henrique Alves",
      "Camila Rodrigues Costa",
      "Rafael Santos Martins",
    ];

    const vereadorPassword = await bcrypt.hash("vereador123", 10);

    for (const fullName of vereadorNames) {
      const username = fullName.toLowerCase()
        .split(" ")
        .slice(0, 2)
        .join(".");

      await db.insert(users).values({
        username,
        password: vereadorPassword,
        fullName,
        role: "vereador",
        isActive: true,
      });
    }

    console.log(`✓ Created ${vereadorNames.length} vereadores`);

    // Create a sample session
    const [session] = await db
      .insert(sessions)
      .values({
        title: "Sessão Ordinária",
        description: "Pautas regulares da câmara municipal",
        status: "agendada",
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        createdById: admin.id,
      })
      .returning();

    console.log("✓ Created sample session");

    // Create sample proposals
    const proposalData = [
      {
        title: "PL 045/2025 - Projeto de Lei sobre Mobilidade Urbana",
        description: "Dispõe sobre a implementação de ciclovias e faixas exclusivas para transporte público na área central do município.",
        orderIndex: 1,
      },
      {
        title: "PL 046/2025 - Projeto de Lei sobre Coleta Seletiva",
        description: "Institui programa municipal de coleta seletiva de resíduos sólidos e reciclagem.",
        orderIndex: 2,
      },
      {
        title: "PL 047/2025 - Projeto de Lei sobre Iluminação Pública",
        description: "Autoriza a modernização do sistema de iluminação pública com tecnologia LED.",
        orderIndex: 3,
      },
    ];

    for (const proposal of proposalData) {
      await db.insert(proposals).values({
        sessionId: session.id,
        ...proposal,
        voteType: "nominal",
        status: "pendente",
      });
    }

    console.log(`✓ Created ${proposalData.length} sample proposals`);

    console.log("\n✅ Database seeded successfully!");
    console.log("\nLogin credentials:");
    console.log("  Admin: username = admin, password = admin123");
    console.log("  Vereador: username = joao.silva, password = vereador123");
    
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

seed()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
