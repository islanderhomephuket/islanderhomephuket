import type { Metadata } from "next";
import { FeatureIntentPage, featureMetadata } from "@/components/property/feature-intent-page";

export async function generateMetadata(): Promise<Metadata> {
  return featureMetadata("monthly");
}

export default function Page() {
  return <FeatureIntentPage slug="monthly" />;
}
