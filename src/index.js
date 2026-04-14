/**
* Welcome to Cloudflare Workers! This is your first worker.
*
* - Run inpm run dev' in your terminal to start a development server
* - Open a browser tab at http://localhost:8787/ to see your worker in action
* - Run 'npm run deploy to publish your worker
*
* Learn more at https://developers.cloudflare.com/workers/
*/

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Cloudflare Access identity
    const email =
      request.headers.get("cf-access-authenticated-user-email") ||
      "unauthenticated-user";

    const country =
      request.headers.get("cf-ipcountry") || "XX";

    const timestamp = new Date().toISOString();

    // -----------------------------
    // /secure/{country} → R2 FLAG
    // -----------------------------
    if (
      url.pathname.startsWith("/secure/") &&
      url.pathname !== "/secure"
    ) {
      const selectedCountry = url.pathname.split("/secure/")[1];

      // Fetch from R2 bucket
      const object = await env.FLAGS_BUCKET.get(
        `${selectedCountry}.png`
      );

      if (!object) {
        return new Response("Flag not found", { status: 404 });
      }

      return new Response(object.body, {
        headers: {
          "content-type": "image/png",
        },
      });
    }

    // -----------------------------
    // /secure → identity page
    // -----------------------------
    if (url.pathname === "/secure") {
      const html = `
        <html>
          <body>
            <p>
              ${email} authenticated at ${timestamp} from
              <a href="/secure/${country}">${country}</a>
            </p>
          </body>
        </html>
      `;

      return new Response(html, {
        headers: { "content-type": "text/html" },
      });
    }

    return new Response("Not Found", { status: 404 });
  },
};
