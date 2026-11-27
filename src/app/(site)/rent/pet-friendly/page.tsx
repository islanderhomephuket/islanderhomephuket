import type { Metadata } from "next";
import { FeatureIntentPage, featureMetadata } from "@/components/property/feature-intent-page";

export async function generateMetadata(): Promise<Metadata> {
  return featureMetadata("pet-friendly");
}

export default function Page() {
  return <FeatureIntentPage slug="pet-friendly" />;
}
