# go.yajrabox.com

[Go packages for Laravel](https://go.yajrabox.com/) use stable import paths while
the source and version tags live on GitHub. The same [package list](packages.js)
drives the home page, API documentation links, browser redirects and Go module discovery.

```sh
go get go.yajrabox.com/acl@latest
go get go.yajrabox.com/datatables@latest
```

A browser visit to a module opens its repository. When the Go tool requests
`?go-get=1` on a module or any of its subpackages, the [Worker](public/_worker.js)
returns a [go-import tag](https://go.dev/ref/mod#vcs-find) for the module root.
Unknown module names return HTTP 404.

## Add a package

1. Add one entry to [packages.js](packages.js). Use the first path segment as
   the key and the public GitHub owner and repository as `repository`.
2. Run the tests and deploy the registry. Existing DNS and HTTPS settings
   cover every path on this hostname.
3. In the package repository, declare `module go.yajrabox.com/<key>` in
   `go.mod`. Update imports, examples and release checks, then push the change.
4. Verify the new module from a clean Go project. Use the commit hash until
   the first tag if a proxy has cached an earlier revision.

For example, a package at `go.yajrabox.com/reports` would use this entry.

```js
["reports", {
  name: "Reports",
  repository: "yajra/laravel-reports-go",
  description: "Build reports in Laravel for Go.",
}],
```

## Test and deploy

Run the Node.js tests from the repository root. They use built-in modules.
To preview with [Wrangler](https://developers.cloudflare.com/pages/functions/advanced-mode/),
run the local Pages server and open [localhost:8788](http://localhost:8788/).

```sh
node --test worker.test.mjs
wrangler pages dev public --port 8788
```

GitHub Actions runs tests on pushes to `main` and on pull requests.
Production deployment is manual. From a clean `main` checkout, use Wrangler
signed in to the YajraBox account. Wrangler bundles the package list with the Worker.

```sh
wrangler pages deploy public --project-name yajrabox-go --branch main
```

Cloudflare Pages serves the custom domain `go.yajrabox.com` through a proxied
CNAME to `yajrabox-go.pages.dev`. Check the discovery responses and module
resolution after deployment.

```sh
curl -fsS 'https://go.yajrabox.com/acl/migrations?go-get=1'
curl -fsS 'https://go.yajrabox.com/datatables/editor?go-get=1'
GOPROXY=direct go list -m go.yajrabox.com/acl@latest
GOPROXY=direct go list -m go.yajrabox.com/datatables@latest
```
