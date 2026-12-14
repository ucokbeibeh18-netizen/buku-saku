import { timingSafeEqual } from "node:crypto";

export function authorizeApiRequest(request: Request): Response | null {
  const expectedToken = process.env.API_ACCESS_TOKEN;

  if (!expectedToken) {
    if (process.env.NODE_ENV !== "production") {
      return null;
    }

    return Response.json(
      { error: "Backend access token is not configured." },
      { status: 503 },
    );
  }

  const authorization = request.headers.get("authorization");
  const providedToken = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";
  const expected = Buffer.from(expectedToken);
  const provided = Buffer.from(providedToken);

  if (
    provided.length !== expected.length ||
    !timingSafeEqual(provided, expected)
  ) {
    return Response.json(
      { error: "Kode akses tidak valid." },
      { status: 401 },
    );
  }

  return null;
}
