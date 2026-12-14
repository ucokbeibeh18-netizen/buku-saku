import { prisma } from "@/lib/prisma";
import { authorizeApiRequest } from "@/lib/api-auth";

export async function GET(request: Request) {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  const habits = await prisma.dailyHabit.findMany({
    orderBy: { title: "asc" },
  });

  return Response.json(habits);
}
