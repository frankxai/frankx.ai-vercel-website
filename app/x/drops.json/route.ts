import { xDropsJson } from "@/lib/x-drops-markdown";

export const dynamic = "force-static";

export function GET() {
  return Response.json(xDropsJson());
}
