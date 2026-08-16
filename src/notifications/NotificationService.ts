/**
 * Node/test fallback. Metro selects `.native.ts` on iOS/Android and `.web.ts`
 * for web. Keeping this no-op implementation lets pure TypeScript tooling
 * resolve the module without loading Expo's native notification package.
 */
export { notificationService } from './NotificationService.web';
