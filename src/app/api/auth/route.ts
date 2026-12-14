import { authorizeApiRequest } from "@/lib/api-auth";

export async function GET(request: Request) {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  return Response.json({ authenticated: true });
}
