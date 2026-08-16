# Part 10 — local expiry reminders

Part 10 connects the existing expiry engine to real device-local notifications.
It does not use push tokens, a notification server, an account or background
pantry uploads.

## Flow

1. The user opens **Settings → Expiry reminders**.
2. Notification permission is requested only after the user turns reminders on
   or sends a test reminder.
3. The pure planner reads pantry batches, printed dates, ingredient shelf-life
   profiles and the user's reminder settings.
4. Items that share a reminder time are grouped into one calm notification.
5. Existing FütterMich expiry notifications are replaced whenever the pantry,
   language or reminder preferences change.
6. Tapping a notification opens `/expiry`.

## Date semantics

- `useByDate` is labelled as a use-by date.
- `bestBeforeDate` is labelled as MHD/best-before, not as an automatic safety
  failure.
- estimated shelf life is opt-in and explicitly described as an estimate.
- printed dates remain authoritative over estimates.
- notification copy never recommends tasting uncertain food.

## Queue limits

The planner groups multiple foods into a daily notification and caps the pending
queue at 40 reminders. That keeps the app below common operating-system pending
notification limits and avoids one notification per pantry batch.

## Expo Go and store builds

The feature uses local `expo-notifications` scheduling. It has a web no-op
adapter so the web preview remains usable. The same reminder planner and screen
are used by Expo Go, development builds and final store builds.

## Files

- `src/domain/reminders/expiryReminders.ts` — pure planning and copy
- `src/notifications/NotificationService.native.ts` — local iOS/Android adapter
- `src/notifications/NotificationService.web.ts` — explicit web fallback
- `src/notifications/useNotificationNavigation.ts` — safe internal navigation
- `app/reminders.tsx` — permission, timing, lead-day and preview UI
- `tests/reminders.test.ts` — planner assertions
