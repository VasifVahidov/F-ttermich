import type { Ingredient, Lang } from '@/domain/types';
import type { VisionFoodCandidate } from './PantryVision.native';
export type { VisionFoodCandidate } from './PantryVision.native';
export async function recognizePantryPhoto(_imageUri: string, _ingredients: Ingredient[], lang: Lang): Promise<VisionFoodCandidate[]> { throw new Error(lang === 'de' ? 'Foto-KI ist nur in der iOS/Android-App verfügbar.' : 'Photo AI is only available in the iOS/Android app.'); }
