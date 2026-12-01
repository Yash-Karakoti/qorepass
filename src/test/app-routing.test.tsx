import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches every QorePass screen instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const txHash = "909111CEB14A0EA5C8728D523B7B6D5CC0A8212EB56424ECE476D67CC9BAEC8D";
    const paths = [
      "/",
      "/scan",
      "/mint",
      `/passport/${txHash}`,
      "/verify",
      `/verify/${txHash}`,
      "/attack-lab",
    ];

    for (const path of paths) {
      const matches = router.matchRoutes(path);
      expect(matches.at(-1)?.routeId, path).not.toBe(rootRouteId);
    }
  });
});
