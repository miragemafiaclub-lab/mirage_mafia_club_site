import { createContext, useContext } from "react";
import { resolveRoute, type Route } from "./routes";

export const RouteContext = createContext<Route>(resolveRoute("/"));

/** The page being shown: which one, in which language. */
export function useRoute(): Route {
  return useContext(RouteContext);
}

