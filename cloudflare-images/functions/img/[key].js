// Serves original images from a private R2 bucket through the Pages site origin.
async function handle(context, headOnly = false) {
  const { params, env, request } = context;
  const name = decodeURIComponent(String(params.key || ""));
  if (!/^[A-Za-z0-9._-]+\.(jpe?g|png|webp)$/i.test(name)) {
    return new Response(headOnly ? null : "Not found", { status: 404 });
  }

  const object = await env.IMAGES.get(`originals/${name}`);
  if (!object) return new Response(headOnly ? null : "Not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", /\.png$/i.test(name) ? "image/png" : /\.webp$/i.test(name) ? "image/webp" : "image/jpeg");
  }
  headers.set("Content-Length", String(object.size));
  headers.set("ETag", object.httpEtag);
  headers.set("Cache-Control", "public, max-age=3600");
  const download = new URL(request.url).searchParams.has("download");
  headers.set("Content-Disposition", `${download ? "attachment" : "inline"}; filename="${name}"`);
  return new Response(headOnly ? null : object.body, { headers });
}

export const onRequestGet = (context) => handle(context, false);
export const onRequestHead = (context) => handle(context, true);
