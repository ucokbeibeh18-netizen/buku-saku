import { prisma } from "@/lib/prisma";
import { authorizeApiRequest } from "@/lib/api-auth";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const authorizationError = authorizeApiRequest(_request);
  if (authorizationError) {
    return authorizationError;
  }

  const { id } = await params;
  const log = await prisma.triggerLog.findUnique({ where: { id } });

  if (!log) {
    return Response.json({ error: "Catatan jurnal tidak ditemukan." }, { status: 404 });
  }

  await prisma.triggerLog.delete({ where: { id } });

  return Response.json({ deleted: true });
}
