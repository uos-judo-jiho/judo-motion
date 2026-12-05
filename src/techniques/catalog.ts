import { TECHNIQUE_IDS } from "../ids";
import type { TechniqueId } from "../ids";
import type { TechniqueCategoryId } from "./categories";
import {
  ANIMATION_CANONICAL_IDS,
  CANONICAL_IDS,
  TECHNIQUE_STATUS,
  definitionFor,
} from "./definitions";
import type {
  TechniqueCanonicalId,
  TechniqueDevelopmentMeta,
} from "./definitions";

export interface TechniqueCatalogEntry {
  readonly id: TechniqueCanonicalId;
  readonly ko: string;
  readonly romaji: string;
  readonly category: TechniqueCategoryId;
  /** Korean label provisionally translated in the source mapping. */
  readonly provisionalKo?: true;
  readonly animationIds: readonly TechniqueId[];
  readonly __meta: TechniqueDevelopmentMeta;
}

/** All Kodokan techniques, including entries without an animation. Loads no keyframes. */
export const TECHNIQUE_CATALOG: readonly TechniqueCatalogEntry[] =
  CANONICAL_IDS.map((id) => {
    const { since, ...definition } = definitionFor(id);
    const animationIds = TECHNIQUE_IDS.filter(
      (animation) => ANIMATION_CANONICAL_IDS[animation] === id,
    );
    return {
      id,
      ...definition,
      animationIds,
      __meta: {
        status: animationIds.length
          ? TECHNIQUE_STATUS.AVAILABLE
          : TECHNIQUE_STATUS.UNIMPLEMENTED,
        ...(since && { since }),
      },
    };
  });
