import { prisma } from "@/lib/prisma";
import { validateTriggerLogInput } from "@/lib/log-validation";
import { authorizeApiRequest } from "@/lib/api-auth";

export async function GET(request: Request) {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  const logs = await prisma.triggerLog.findMany({
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  return Response.json(logs);
}

export async function POST(request: Request) {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json(
        { error: "Body harus berupa JSON yang valid." },
        { status: 400 },
      );
    }

    throw error;
  }

  const validation = validateTriggerLogInput(body);
  if (!validation.success) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  const log = await prisma.triggerLog.create({ data: validation.data });

  return Response.json(log, { status: 201 });
}
