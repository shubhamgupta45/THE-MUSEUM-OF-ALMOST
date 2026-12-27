import empire from "../content/empire.json";
import republic from "../content/republic.json";
import luna from "../content/luna.json";
import { validate, type World, type Item } from "./schema";
export const worlds = [luna, empire, republic].map(validate);
export function route(w: World, x?: Item) {
  return "/realities/" + w.slug + (x ? "/items/" + x.slug : "");
}
export function find(slug: string) {
  return worlds.find((w) => w.slug === slug);
}
