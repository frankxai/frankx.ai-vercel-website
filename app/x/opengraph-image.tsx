import { xOg } from "@/lib/x-og";

export const alt =
  "Free drops from X: skills, guides, prompt packs, and assets from FrankX";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return xOg({
    eyebrow: "FrankX / Free drops from X",
    title: "Free drops from X, open to everyone.",
    subtitle:
      "Skills, guides, prompt packs, and assets shared by Frank on X. Open a drop, copy the prompt, or grab the repo.",
    footer: "frankx.ai/x",
  });
}
