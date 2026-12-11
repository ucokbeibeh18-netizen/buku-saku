import { prisma } from "@/lib/prisma";

export async function GET() {
  const habits = await prisma.dailyHabit.findMany({
    orderBy: { title: "asc" },
  });

  return Response.json(habits);
}
