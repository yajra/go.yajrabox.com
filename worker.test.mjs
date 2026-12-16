import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import packages from "./packages.js";
import worker from "./public/_worker.js";

function request(path, method = "GET", env = {}) {
  return worker.fetch(new Request("https://go.yajrabox.com" + path, { method }), env);
}

for (const [name, repo, child] of [
  ["acl", "laravel-acl-go", "migrations"],
  ["address", "laravel-address-go", "migrations"],
  ["datatables", "laravel-datatables-go", "editor"],
  ["oracle", "laravel-oracle-go", "oci"],
]) {
  const source = "https://github.com/yajra/" + repo;
  test(`Go discovers the ${name} root from package paths`, async () => {
    for (const suffix of ["", "/", "/" + child, "/v2/subpackage"]) {
      const path = `/${name}${suffix}?go-get=1`;
      const response = await request(path);
      assert.equal(response.status, 200);
      assert.match(response.headers.get("Content-Type"), /^text\/html/);
      assert.equal(response.headers.get("Cache-Control"), "no-store");
      const tag = `<meta name="go-import" content="go.yajrabox.com/${name} git ${source}">`;
      assert.ok((await response.text()).includes("<head>" + tag + "</head>"));
      const head = await request(path, "HEAD");
      assert.equal(head.status, 200);
      assert.equal(await head.text(), "");
    }
  });

  test(`browsers see the fixed ${name} source URL`, async () => {
    const response = await request(`/${name}/${child}?next=https://invalid.example`);
    assert.equal(response.status, 302);
    assert.equal(response.headers.get("Location"), source);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
  });
}

test("discovery never claims unknown module roots", async () => {
  for (const path of ["/", "/other", "/acl-extra", "/acl%2Fmigrations", "/constructor"]) {
    assert.equal((await request(path + "?go-get=1")).status, 404);
  }
  const post = await request("/acl?go-get=1", "POST");
  assert.equal(post.status, 405);
  assert.equal(post.headers.get("Allow"), "GET, HEAD");
});

test("each registered module appears on the home page and resolves to its repository", async () => {
  const index = await readFile(new URL("./public/index.html", import.meta.url));
  const env = { ASSETS: { fetch: () => new Response(index) } };
  const page = await (await request("/", "GET", env)).text();
  assert.ok(!page.includes("<!-- packages -->"));
  for (const [slug, pkg] of packages) {
    assert.match(slug, /^[a-z][a-z0-9-]*$/);
    assert.match(pkg.repository, /^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+$/);
    assert.ok(page.includes(`href="/${slug}"`));
    assert.ok(page.includes(`href="https://pkg.go.dev/go.yajrabox.com/${slug}"`));
    assert.ok(page.includes(`go get go.yajrabox.com/${slug}@latest`));
    const response = await request(`/${slug}/child?go-get=1`);
    assert.ok((await response.text()).includes(`go.yajrabox.com/${slug} git https://github.com/${pkg.repository}`));
  }
  assert.equal(await (await request("/", "HEAD", env)).text(), "");
});
