import { prisma } from "@/lib/prisma";
import { validateTemplateInput } from "@/lib/template-validation";
import { authorizeApiRequest } from "@/lib/api-auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  const { id } = await params;
  const template = await prisma.chatTemplate.findUnique({ where: { id } });

  if (!template) {
    return Response.json({ error: "Template tidak ditemukan." }, { status: 404 });
  }

  if (!template.isCustom) {
    return Response.json(
      { error: "Template bawaan tidak dapat diubah." },
      { status: 403 },
    );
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

  const updatedTemplate = await prisma.chatTemplate.update({
    where: { id },
    data: validation.data,
  });

  return Response.json(updatedTemplate);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  const { id } = await params;
  const template = await prisma.chatTemplate.findUnique({ where: { id } });

  if (!template) {
    return Response.json({ error: "Template tidak ditemukan." }, { status: 404 });
  }

  if (!template.isCustom) {
    return Response.json(
      { error: "Template bawaan tidak dapat dihapus." },
      { status: 403 },
    );
  }

  await prisma.chatTemplate.delete({ where: { id } });

  return Response.json({ deleted: true });
}
