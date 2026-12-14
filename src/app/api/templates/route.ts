import { prisma } from "@/lib/prisma";
import { validateTemplateInput } from "@/lib/template-validation";
import { authorizeApiRequest } from "@/lib/api-auth";

export async function GET(request: Request) {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  const templates = await prisma.chatTemplate.findMany({
    orderBy: { createdAt: "asc" },
  });

  return Response.json(templates);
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

  const validation = validateTemplateInput(body);
  if (!validation.success) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  const template = await prisma.chatTemplate.create({
    data: { ...validation.data, isCustom: true },
  });

  return Response.json(template, { status: 201 });
}
