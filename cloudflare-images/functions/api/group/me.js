// Returns the role of the current access code / owner GitHub token.
import { preflight, authenticate, reply } from "../../_group.js";

export const onRequestOptions = ({ request }) => preflight(request);

export async function onRequestGet({ request, env }) {
  const auth = await authenticate(request, env);
  if (auth.error) return auth.error;
  return reply({ ok: true, ...auth.actor }, 200, request);
}

export async function onRequest() {
  return new Response("Method Not Allowed", { status: 405 });
}
