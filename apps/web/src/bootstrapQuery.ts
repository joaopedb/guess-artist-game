import { queryOptions } from "@tanstack/react-query";

import { getBootstrap } from "./api";

/** One request at startup: catalog + every category's public state for the day. */
export const bootstrapQueryOptions = queryOptions({
  queryKey: ["bootstrap"],
  queryFn: getBootstrap,
  staleTime: 5 * 60 * 1000,
});
