/**
 * Compatibility adapter. Recipes now live in the bundled JSON content pack.
 */
import rawContents from '@/content/packs/bundled/alltag-grundlagen/contents.json';
import type { Recipe } from '@/domain/types';

export const ALLTAG_RECIPES = rawContents.recipes as unknown as Recipe[];
