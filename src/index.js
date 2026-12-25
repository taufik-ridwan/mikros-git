// Requests that match a file in public/ are served as static assets.
// Everything else reaches this Worker.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/hello") {
      return Response.json({
        message: "Hello from the Mikros Worker",
        time: new Date().toISOString(),
      });
    }

    return env.ASSETS.fetch(request);
  },
};
