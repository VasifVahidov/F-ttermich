# Part 10 summary

FütterMich now has real local expiry reminders.

- local iOS/Android notifications; no remote push service
- permission requested only after a user action
- configurable reminder time
- configurable 0/1/3/7-day lead times
- optional estimated-freshness reminders
- correct MHD versus Verbrauchsdatum wording
- grouped notifications instead of one alert per food item
- automatic rescheduling after pantry or settings changes
- `/expiry` deep link when a reminder is tapped
- web-safe no-op adapter
- backward-compatible settings migration and snapshot schema 5
- pure planner tests and runtime assertions
