import type { Ingredient, Lang, StorageLocation } from '@/domain/types';
export type VisionFoodCandidate = { id: string; ingredientId: string; customIngredient?: Ingredient; name: string; quantity?: number; unit?: string; confidence: number; location: StorageLocation; selected: boolean };
export async function recognizePantryPhoto(_imageUri: string, _ingredients: Ingredient[], lang: Lang): Promise<VisionFoodCandidate[]> { throw new Error(lang === 'de' ? 'Foto-KI ist nur in der iOS/Android-App verfügbar.' : 'Photo AI is only available in the iOS/Android app.'); }
