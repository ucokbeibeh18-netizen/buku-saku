import { PrismaClient } from "@prisma/client";
import {
  defaultChatTemplates,
  defaultDailyHabits,
} from "../src/lib/default-data";

const prisma = new PrismaClient();

async function main() {
  for (const template of defaultChatTemplates) {
    await prisma.chatTemplate.upsert({
      where: { id: template.id },
      create: template,
      update: template,
    });
  }

  for (const habit of defaultDailyHabits) {
    await prisma.dailyHabit.upsert({
      where: { id: habit.id },
      create: habit,
      update: {
        title: habit.title,
        description: habit.description,
      },
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error("Gagal mengisi data awal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
