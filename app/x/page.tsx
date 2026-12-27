import { Suspense } from "react";
import { createMetadata } from "@/lib/seo";
import { getAllXDrops } from "@/lib/x-drops";
import XHero from "@/components/x/x-hero";
import XHubClient from "@/components/x/x-hub-client";
import XHubSkeleton from "@/components/x/x-hub-skeleton";
import XCircleCta from "@/components/x/circle-cta";

export const metadata = createMetadata({
  title: "Free Drops from X | Skills, Guides & Prompts",
  description:
    "Free skill packs, guides, prompt packs, and tools shared by Frank on X. Every drop is open now: a public GitHub repo, a prompt to copy, and the steps to use it.",
  path: "/x",
  image: "/x/opengraph-image",
});

export default function XHubPage() {
  const drops = getAllXDrops();
  return (
    <main className="min-h-screen bg-[#0a0a0b] text-white">
      <XHero drops={drops} />

      <div className="pt-10 md:pt-12">
        <Suspense fallback={<XHubSkeleton />}>
          <XHubClient drops={drops} />
        </Suspense>
      </div>

      <XCircleCta />
    </main>
  );
}
