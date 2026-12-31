export const relationshipTypes = [
  "friend",
  "family",
  "colleague",
  "professional",
  "special",
  "general",
] as const;

export type RelationshipType = (typeof relationshipTypes)[number];

export const themeNames = [
  "royal-gold",
  "midnight-blue",
  "purple-galaxy",
  "snowy-wonderland",
] as const;

export type ThemeName = (typeof themeNames)[number];

export type GreetingDetails = {
  relationship: RelationshipType;
  customMessage: string;
  theme: ThemeName;
  music: boolean;
};

const relationshipGreetings: Record<RelationshipType, string> = {
  friend:
    "Thank you for being part of my journey. May 2027 bring us more laughter, adventures, and unforgettable memories.",
  family:
    "May our family always be blessed with happiness, good health, love, and togetherness.",
  colleague:
    "Wishing you an incredible year of professional growth, exciting opportunities, happiness, and remarkable achievements.",
  professional:
    "May 2027 bring new opportunities, meaningful accomplishments, prosperity, and continued success.",
  special:
    "Some people make ordinary moments extraordinary. May this New Year bring you all the happiness and beautiful moments you deserve.",
  general:
    "Wishing you and your loved ones a joyful, healthy, peaceful, and prosperous New Year.",
};

export function getPersonalization(search: URLSearchParams): GreetingDetails {
  const requestedType = search.get("type")?.toLowerCase() as RelationshipType | undefined;
  const relationship = relationshipTypes.includes(requestedType as RelationshipType)
    ? (requestedType as RelationshipType)
    : "general";
  const requestedTheme = search.get("theme")?.toLowerCase() as ThemeName | undefined;
  const theme = themeNames.includes(requestedTheme as ThemeName)
    ? (requestedTheme as ThemeName)
    : "royal-gold";

  return {
    relationship,
    customMessage: cleanValue(search.get("message"), 280),
    theme,
    music: search.get("music") === "1",
  };
}

export function getRelationshipGreeting(relationship: RelationshipType) {
  return relationshipGreetings[relationship] ?? relationshipGreetings.general;
}

function cleanValue(value: string | null, maxLength: number) {
  return (value ?? "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, maxLength);
}
