import packages from "../packages.js";

const domain = "go.yajrabox.com";
const html = { "Content-Type": "text/html; charset=utf-8" };

function escapeText(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

const sections = Array.from(packages, ([slug, pkg]) => `
    <section>
      <div class="links">
        <h2><a href="/${slug}">${escapeText(pkg.name)}</a></h2>
        <a href="https://pkg.go.dev/${domain}/${slug}" aria-label="Go docs for ${slug}">Go docs</a>
      </div>
      <p>${escapeText(pkg.description)}</p>
      <code>go get ${domain}/${slug}@latest</code>
    </section>`).join("\n");

export default {
  async fetch(request, env) {
    const head = request.method === "HEAD";
    if (!head && request.method !== "GET") {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }

    const url = new URL(request.url);
    const discovery = url.searchParams.get("go-get") === "1";
    if (url.pathname === "/" && !discovery) {
      if (head) return new Response(null, { headers: html });
      const template = await env.ASSETS.fetch(new URL("/", url));
      if (!template.ok) return template;
      const page = (await template.text()).replace("<!-- packages -->", () => sections);
      return new Response(page, { headers: html });
    }

    // Go also looks up subpackages and verifies the prefix at the module root.
    const name = url.pathname.split("/")[1];
    const pkg = packages.get(name);
    if (!pkg) {
      return new Response(null, { status: 404 });
    }
    const source = "https://github.com/" + pkg.repository;

    // A browser redirect must never be cached as a Go discovery response.
    const headers = { "Cache-Control": "no-store" };
    if (!discovery) {
      return new Response(null, { status: 302, headers: { ...headers, Location: source } });
    }

    const tag = `<meta name="go-import" content="${domain}/${name} git ${source}">`;
    return new Response(head ? null : `<!doctype html><html><head>${tag}</head></html>`, {
      headers: { ...headers, ...html },
    });
  },
};
