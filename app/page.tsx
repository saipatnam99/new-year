import type { Metadata } from "next";
import NewYearExperience from "@/components/new-year-experience";
import { getPersonalization } from "@/lib/personalization";

type SearchParams = Record<string, string | string[] | undefined>;

function toSearchParams(values: SearchParams) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === "string") search.set(key, value);
    else value?.forEach((entry) => search.append(key, entry));
  }
  return search;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ message?: string | string[] }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const message = Array.isArray(params.message) ? params.message[0] : params.message;

  return {
    title: "Happy New Year 2027 | A Magical Beginning",
    robots: message ? { index: false, follow: false } : { index: true, follow: true },
    alternates: { canonical: "/" },
  };
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = toSearchParams(await searchParams);
  return (
    <NewYearExperience
      initialDetails={getPersonalization(params)}
      initialSkipAnimations={params.get("skip") === "1"}
    />
  );
}
