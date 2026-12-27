import { jsonResult } from "@/lib/jsonResult";
import { getShoppingLists } from "@/lib/shopping";

/** The lists as JSON, for the page to load them again when a live event says they changed. */
export async function GET() {
  return jsonResult(await getShoppingLists());
}
