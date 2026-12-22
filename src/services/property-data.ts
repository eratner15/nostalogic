/**
 * Browser-side property data. The bundled library is the committed snapshot of
 * the D1 corpus (data/corpus.json), so static pages render the same 120
 * properties the API serves. Scoring lives in src/lib/scoring.ts and is shared
 * with the Worker and the search agent.
 */
import corpus from "../../data/corpus.json";
import {
  scoreAll,
  type Property,
  type PropertyCategory,
  type PropertyScore,
  type TimingStage,
} from "@/lib/scoring";

export { scoreAll, scoreProperty } from "@/lib/scoring";
export type { Property, PropertyCategory, PropertyScore, TimingStage } from "@/lib/scoring";

export interface PropertyFilters {
  category?: PropertyCategory | "All";
  year?: string;
  query?: string;
  timing?: TimingStage | "All";
}

export const properties: Property[] = corpus as Property[];

export const categories: (PropertyCategory | "All")[] = ["All", "Movie", "TV", "Music", "Video Game", "Toy/Fad", "Tech", "Sports/Media"];
export const years = ["All", "1993", "1994", "1995", "1996", "1997", "1998"];

/**
 * Live library from the API, with the bundled list as the offline fallback.
 * The API returns camelCase Property fields; anything extra is ignored.
 */
export async function fetchPropertiesFromApi(): Promise<Property[] | null> {
  try {
    const res = await fetch("/api/properties", { headers: { accept: "application/json" } });
    if (!res.ok) return null;
    const data = (await res.json()) as { properties?: Property[] };
    if (!data.properties || data.properties.length === 0) return null;
    return data.properties;
  } catch {
    return null;
  }
}

export function getPropertiesFrom(list: PropertyScore[], filters: PropertyFilters = {}): PropertyScore[] {
  const query = filters.query?.trim().toLowerCase();
  return list.filter((property) => {
    const categoryMatches = !filters.category || filters.category === "All" || property.category === filters.category;
    const yearMatches = !filters.year || filters.year === "All" || String(property.year) === filters.year;
    const timingMatches = !filters.timing || filters.timing === "All" || property.timingStage === filters.timing;
    const queryMatches =
      !query ||
      [property.name, property.genre, property.briefDescription, property.tags.join(" "), property.currentSignal]
        .join(" ")
        .toLowerCase()
        .includes(query);
    return categoryMatches && yearMatches && timingMatches && queryMatches;
  });
}

export const scoredProperties: PropertyScore[] = scoreAll(properties);

export function getProperty(id: string): PropertyScore | undefined {
  return scoredProperties.find((property) => property.id === id);
}

export function getFeaturedProperties(limit = 6): PropertyScore[] {
  return scoredProperties.slice(0, limit);
}

export function getProperties(filters: PropertyFilters = {}): PropertyScore[] {
  return getPropertiesFrom(scoredProperties, filters);
}
