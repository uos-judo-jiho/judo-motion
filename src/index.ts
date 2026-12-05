/** Importing this registers <judo-motion> in the browser. Safe to import during server rendering. */
import { CHARACTERS as characters, GIS as gis } from "./characters/index";
import type { CharacterId, GiId } from "./ids";
import { TECHNIQUES as techniques, findTechnique } from "./techniques/index";
import { describe } from "./techniques/info";
import type { TechniqueInfo } from "./techniques/info";

// Everything the metadata-only entry offers, so either import works for it.
export * from "./catalog";
export { JudoMotionElement } from "./gpu/element";
export type { MatMode } from "./gpu/element";
export type { TechniqueInfo } from "./techniques/info";
export { CAMERA_VIEWS } from "./core/camera";
export type { CameraView } from "./core/camera";

export interface Option<Id extends string> {
  readonly id: Id;
  readonly ko: string;
}

/** Lists for building pickers. */
export const TECHNIQUES: readonly TechniqueInfo[] = techniques.map(describe);
export const CHARACTERS: readonly Option<CharacterId>[] = characters.map(
  ({ id, ko }) => ({ id, ko }),
);
export const GIS: readonly Option<GiId>[] = gis.map(({ id, ko }) => ({
  id,
  ko,
}));

/** Look up a playable ID or resolve a base name to its default variant. */
export function getTechniqueInfo(id: string): TechniqueInfo | undefined {
  const technique = findTechnique(id);
  return technique && describe(technique);
}
