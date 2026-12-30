import { X_DROP_TYPE_LABELS, getXDrop } from "@/lib/x-drops";
import { xOg } from "@/lib/x-og";

export const alt = "Free drop from FrankX on X";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const drop = getXDrop(slug);
  if (!drop) return new Response("Not found", { status: 404 });

  return xOg({
    eyebrow: `${X_DROP_TYPE_LABELS[drop.type]} · Free drop from X`,
    title: drop.title,
    subtitle: drop.summary,
    footer: `frankx.ai/x/${drop.slug}`,
  });
}
