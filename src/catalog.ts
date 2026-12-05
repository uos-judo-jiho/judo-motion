/**
 * Technique metadata without the player: no <judo-motion> registration, no renderer, no keyframes.
 * For pages that list, filter or validate techniques but play nothing, e.g. a technique index.
 */
import { CHARACTER_IDS, GI_IDS, TECHNIQUE_BASES, TECHNIQUE_IDS } from "./ids";
import type { CharacterId, GiId, TechniqueName } from "./ids";

export {
  CHARACTER_IDS,
  GI_IDS,
  GRIDS,
  TECHNIQUE_BASES,
  TECHNIQUE_IDS,
} from "./ids";
export type {
  CharacterId,
  GiId,
  Grid,
  TechniqueBase,
  TechniqueId,
  TechniqueName,
} from "./ids";
export { TECHNIQUE_CATEGORIES } from "./techniques/categories";
export type {
  TechniqueCategoryId,
  TechniqueCategoryInfo,
  TechniqueGroupId,
  TechniqueSubgroupId,
} from "./techniques/categories";
export { TECHNIQUE_CATALOG } from "./techniques/catalog";
export type { TechniqueCatalogEntry } from "./techniques/catalog";
export { TECHNIQUE_STATUS } from "./techniques/definitions";
export type {
  TechniqueCanonicalId,
  TechniqueDevelopmentMeta,
  TechniqueRelease,
  TechniqueStatus,
} from "./techniques/definitions";

const among = <T extends string>(list: readonly T[], id: string): id is T =>
  list.some((x) => x === id);

/** Narrow an arbitrary string, e.g. a URL parameter: a playable ID or a base name. */
export const isTechnique = (id: string): id is TechniqueName =>
  among(TECHNIQUE_IDS, id) || among(TECHNIQUE_BASES, id);
export const isCharacter = (id: string): id is CharacterId =>
  among(CHARACTER_IDS, id);
export const isGi = (id: string): id is GiId => among(GI_IDS, id);
