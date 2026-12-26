// Cloudflare Workers entry (production). See wrangler.jsonc and scripts/build-worker-assets.mjs.
//
// Same pipeline as the Node dev server (serve.ts): serveRequest() from server.ts.
// /_fabric (lib/fabric.ts) is answered here only, because it needs a database.
// The other difference is where files come from. Workers have no filesystem, so the release pages,
// public/ assets, _data/ fallback snapshots, and conformance reports are uploaded as static assets,
// read through the ASSETS binding, and listed from the build-time index dist/site-files.json.
// Precomputed metadata in dist/site-meta.json avoids hundreds of cold-start ASSETS.fetch reads.

import { FABRIC_LINK, type FabricDb, handleFabric, isFabricPath } from "./lib/fabric.ts";
import { GENDN_FABRIC } from "./lib/fabric-site.ts";
import { indexedSiteFS, setSiteFS } from "./lib/site-fs.ts";
import { setPrecomputedMeta, type SiteMeta } from "./lib/site-index.ts";
import { serveRequest } from "./server.ts";
import SITE_FILES from "./dist/site-files.json" with { type: "json" };
import SITE_META from "./dist/site-meta.json" with { type: "json" };

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** Messages and pull requests sent through /_fabric. */
  FABRIC_DB: FabricDb;
  /** Secrets: the Cloudflare Access application on /_fabric/admin, which does not exist without them. */
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
}

let installed = false;

function install(env: Env): void {
  if (installed) return;
  setPrecomputedMeta(SITE_META as SiteMeta);
  setSiteFS(indexedSiteFS(SITE_FILES as string[], async (path) => {
    const url = `https://assets.invalid/${path.split("/").map(encodeURIComponent).join("/")}`;
    const res = await env.ASSETS.fetch(new Request(url));
    return res.ok ? new Uint8Array(await res.arrayBuffer()) : null;
  }));
  installed = true;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (isFabricPath(new URL(request.url).pathname)) {
      return handleFabric(request, GENDN_FABRIC, {
        db: env.FABRIC_DB,
        asset: (path) => env.ASSETS.fetch(new Request(`https://assets.invalid/_fabric/${path}`)),
        peer: request.headers.get("cf-connecting-ip"),
        access: env,
      });
    }
    install(env);
    const response = await serveRequest(request);
    if (response.headers.get("content-type")?.startsWith("text/html")) {
      response.headers.append("link", FABRIC_LINK);
    }
    return response;
  },
};
