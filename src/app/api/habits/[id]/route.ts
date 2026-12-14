import { prisma } from "@/lib/prisma";
import { authorizeApiRequest } from "@/lib/api-auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json({ error: "Body harus berupa JSON yang valid." }, { status: 400 });
    }

    throw error;
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("isCompleted" in body) ||
    typeof body.isCompleted !== "boolean"
  ) {
    return Response.json(
      { error: "isCompleted wajib berupa boolean." },
      { status: 400 },
    );
  }

  const { id } = await params;
  const habit = await prisma.dailyHabit.findUnique({ where: { id } });

  if (!habit) {
    return Response.json({ error: "Kebiasaan tidak ditemukan." }, { status: 404 });
  }

  const updatedHabit = await prisma.dailyHabit.update({
    where: { id },
    data: { isCompleted: body.isCompleted },
  });

  return Response.json(updatedHabit);
}
