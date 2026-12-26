// What /_fabric says about gendn. The protocol itself is lib/fabric.ts.

import type { FabricSite } from "./fabric.ts";

export const GENDN_FABRIC: FabricSite = {
  name: "gendn",
  about: "gendn is reference documentation for web platform APIs that ship in Chrome before MDN " +
    "has a page for them.",
  licence: "Apache-2.0",
  fork: `Run your own copy of gendn (Apache-2.0)

  git clone https://github.com/PaulKinlan/gendn
  cd gendn
  npm ci
  npm run dev

That serves the site at http://localhost:3000 with Node 22.18 or later, without /_fabric.
To deploy it to your own Cloudflare account, change these in wrangler.jsonc, then run
npx wrangler deploy:
  - name: your Worker's name
  - d1_databases: the id from "npx wrangler d1 create <name>"`,
  data: {
    description: "Every published page, its ChromeStatus feature and demo, and the latest " +
      "conformance results. Each page's own files are in the source, under v<milestone>/<slug>/.",
    links: {
      pages: "/api/features.json",
      demos: "/_fabric/source/live/route-bindings.json",
      conformance: "/_fabric/source/live/reports/conformance/results.json",
    },
  },
  examplePath: "server.ts",
};
