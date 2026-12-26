import { createResource } from "solid-js";
import { loadOpenings } from "../../openings/load";

/** Lazily loads the openings database (own chunk, fetched on first use). */
export const useOpenings = () => createResource(loadOpenings)[0];
