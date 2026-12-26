import { shelfData } from "./shelf-data.js";
export { shelfData as levels };
const catalog = new Map(shelfData.map((level) => [level.id, level]));
export const levelKind = (id) => catalog.get(Number(id))?.activity;
export const coverKind = (id) => catalog.get(Number(id))?.picture;
