---
description: "The self-hosted RustXNG metasearch backend for ctx.web: how deployments search through a local RustXNG JSON API without credentials."
kind: "package-reference"
---

# @kinetick-labs/kh-web-rustxng

## Summary

With `kh-web-rustxng`, the harness searches the web through a self-hosted [RustXNG](https://github.com/RustXNG/RustXNG) metasearch server over its JSON search API and returns the server's ranked sources without sending credentials. Choose it when a deployment already runs RustXNG (or will run it locally) and wants free web search that keeps engine policy and result ranking on that server. It provides search only: page retrieval stays with a fetch provider such as `kh-web-fetch-http`, and `kh-tool-web` owns the model-facing `web_search` presentation.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
  - [Design philosophy](#design-philosophy)
  - [Source map](#source-map)
  - [Request path](#request-path)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

Mount the provider in a composition that already loads the web service; it registers as the `rustxng` search provider, so `ctx.web.search()` selects it automatically when it is the only usable search backend — or pin it with `searchProvider: rustxng`.

### When to choose it

Choose this backend when the deployment runs a RustXNG metasearch server reachable over HTTP(S) and wants web search with no API key or per-search fee. The server must be running before searches succeed: availability is configuration-only, so a stopped or unreachable server fails each search with `WEB_PROVIDER_ERROR` rather than switching providers silently.

### Minimal configuration

Load the web service and the provider; the defaults target a local RustXNG server on its default loopback bind (`http://127.0.0.1:29483`).

```yaml
- name: '@kinetick-labs/kh-web'
  config:
    searchProvider: rustxng
- name: '@kinetick-labs/kh-web-rustxng'
```

| Field | Default | Meaning |
|---|---|---|
| `baseURL` | `http://127.0.0.1:29483` | RustXNG HTTP base URL without `/search`; an `http(s)` URL without credentials, query, or fragment |
| `timeoutMs` | `30,000` | Per-search HTTP timeout in milliseconds within the deadline range |

Both fields are volatile: a saved settings change applies to the next search without remounting the plugin. An invalid `baseURL` or `timeoutMs` makes the provider unavailable (`available()` returns false), so a pinned id fails with `WEB_PROVIDER_CONFIGURED_UNAVAILABLE` and auto-selection ignores it. The generated [configuration catalog](../../../docs/config-catalog.md#kinetick-labskh-web-rustxng) is the exhaustive source for every accepted field and its JSDoc.

### What a search returns

Each search sends one `GET {baseURL}/search?q=…&format=json` request (adding `max_results` when the caller supplies a positive `maxResults`, capped at RustXNG's 200-result maximum) and translates the JSON `results[]` array into normalized `WebSearchSource` entries: `url` and non-empty `title` as given, RustXNG's `content` excerpt as `snippet`, and a non-empty `publishedDate` string as `publishedAt`. RustXNG returns no generated answer text, so the result has no `content`; the service still enforces `maxResults` on the returned list.

```text
const result = await ctx.web.search({ query: 'rust metasearch', maxResults: 5 })
// result.sources[0] = { url, title?, snippet?, publishedAt? }
```

### Transport behavior

The provider accepts only a validated HTTP(S) base URL and appends `/search` to any base path prefix, so a RustXNG server mounted under a reverse-proxy path works. Requests are GETs with `Accept: application/json`, a fixed product `User-Agent`, `redirect: 'error'` (redirects are never followed), and the configured timeout as a deadline on an abort signal derived from the caller's signal. The response body is read as text, then decoded as JSON; structural mismatches reject the whole response instead of returning partial sources.

### Failures and recovery

Every failure is a `WebError`. A caller signal aborted before or during the request gives `WEB_ABORTED`. Configuration errors (an unusable `baseURL` or `timeoutMs` reaching a direct provider call), unreachable servers, redirects, timeouts, non-2xx responses, invalid JSON, and invalid response shapes give `WEB_PROVIDER_ERROR` with a message naming the search endpoint and, where relevant, the configured budget or server error detail. Non-2xx messages include `HTTP <status>` plus the server's JSON `error` text or a bounded raw-text excerpt, and transport failures add the recovery guidance to check the server and `web-rustxng.baseURL`. Errors do not retry and do not fall back to another search provider.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

This section explains the design decisions behind the provider; the observable behavior is fully covered in [Use this package](#use-this-package).

### Design philosophy

The package keeps one separation and one availability rule:

- **Retrieval vs. presentation.** This provider builds the RustXNG request, checks its own configuration, and maps the JSON response into the seam vocabulary; `kh-tool-web` owns prompt guidance, source display, excerpt bounding, and the model-facing timeout wrapper.
- **Configuration-only availability.** `available()` performs no network call, so selection stays deterministic; the provider reports a missing or stopped server as a search-time `WEB_PROVIDER_ERROR` naming the endpoint rather than hiding the operation's configured provider.
- **Volatile settings read per operation.** The plugin hands the provider a thunk reading `config.baseURL.get()` and `config.timeoutMs.get()`, so a saved settings update applies to the next search without re-registering on `ctx.web`.

### Source map

| File | Role |
|---|---|
| [`src/index.ts`](src/index.ts) | Function plugin entry: `name`, `inject`, schemastery `Config`, and provider registration on `ctx.web` |
| [`src/provider.ts`](src/provider.ts) | `RustxngSearchProvider`, base URL/timeout validation, JSON mapping, request failure classification |

### Request path

`search()` validates the base URL and timeout, immediately rejects an already-aborted signal, builds `{baseURL}/search` with `q`, `format=json`, and optional bounded `max_results`, and arms the deadline. The `fetch` call uses `redirect: 'error'`; its error path classifies a fired deadline as a timeout error, a caller abort as `WEB_ABORTED`, and anything else as a transport failure with recovery guidance. The body is decoded as JSON; `mapSearchResponse()` rejects a missing or non-array `results` and any entry without a non-empty string `url` or with non-string `title`, `content`, or `publishedDate` (null is tolerated for the last two).

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

Read these pages when the package-level contract is not enough. They move from the shared vocabulary to the service, its other backends, the model-facing tools, and the configuration catalog.

- [Web subsystem](../../../docs/subsystems/web.md) — the exhaustive search/fetch request and result vocabulary, provider availability, and error codes.
- [Web package map](../README.md) — the package family and each role.
- [kh-web](../web/README.md) — the web service this provider registers into and its selection rules.
- [kh-tool-web](../tool-web/README.md) — the model-facing `web_search` tool that renders this provider's sources.
- [Generated configuration catalog](../../../docs/config-catalog.md#kinetick-labskh-web-rustxng) — every accepted config field and its source declaration.

-----

<a id="model-experience"></a>
## Model Experience

Indirectly, through `kh-tool-web`, which renders this provider's normalized sources as the `web_search` result list and surfaces its `WebError` message when a search fails.

#### KV Cache effect

No direct invalidation; the named consumer owns any request-prefix changes.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

These limits define when the provider is a poor fit. They are current package constraints.

- **No generated answers or full page text** — RustXNG's `content` excerpt becomes `snippet`; the provider never produces a result-level `content` answer or requests raw page content.
- **Result quality and engine failures follow the RustXNG server** — engines, ranking, deduplication, rate limiting, and upstream policy live in the self-hosted server; upstream failures surface as that server's HTTP error.
- **No authentication support** — `baseURL` rejects embedded credentials and the provider sends no token; a server that requires authentication must be reached through a boundary that handles it outside this provider.
- **One request, bounded count** — there is no pagination or retry; `max_results` is capped at 200 and response size is bounded only by the server and the timeout.
- **Strict response validation** — a malformed `results` array rejects the whole search rather than returning the valid subset of sources.
- **No availability probe** — a stopped server is detected only when a search runs, not when the provider is selected.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
