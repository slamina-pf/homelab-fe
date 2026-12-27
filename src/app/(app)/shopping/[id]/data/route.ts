import { jsonResult } from "@/lib/jsonResult";
import { getShoppingList } from "@/lib/shopping";

/**
 * A list and its items as JSON, for the page to load them again when a live event says they
 * changed. Not a Server Action: those run one at a time, so a reload would hold up the taps.
 */
export async function GET(_request: Request, ctx: RouteContext<"/shopping/[id]/data">) {
  return jsonResult(await getShoppingList((await ctx.params).id));
}
