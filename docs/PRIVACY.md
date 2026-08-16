# Privacy

FütterMich is built with one hard commitment: **your food data, your pantry, and everything the app learns about you stay on your device.** There is no account, cloud profile, analytics, telemetry, tracker, ad SDK or partner data feed.

## What data exists

The following user data is written to the local app database (`fuettermich.db`) on the device. It is not transmitted by FütterMich.

- **Pantry** — ingredients, quantities, dates, storage locations and notes.
- **Pantry input history** — recent text or manual entries used to speed up repeated input.
- **Barcode mappings** — a scanned GTIN and the ingredient/product information you chose to remember for it.
- **Taste profile** — recipe ratings and bounded ingredient-affinity adjustments.
- **Cooking history** — recipes marked as cooked, including date and servings.
- **Saved recipes** — recipe IDs you starred.
- **Settings** — language, stove scale, allergens, diet tags, spice tolerance and local reminder preferences.
- **Installed pack metadata and content** — downloaded cuisine, knowledge, search or barcode-index packs stored for offline use.

## What data does not exist

- No account, email address, phone number, real name or advertising profile.
- No location, contacts, calendar or photo-library access.
- No advertising identifier such as IDFA or GAID.
- No behavioural analytics such as screen views, dwell time or marketing attribution.
- No cloud copy of pantry contents, barcode scans, product corrections or preferences.

## Internet use

The internet is used only when the user explicitly browses, downloads or updates an optional content pack. Registry metadata and pack files are fetched, integrity-checked and installed locally. Installed content works offline afterward and can be removed from the Downloads screen.

Normal pantry use, barcode lookup against installed packs, saved local corrections, recipe matching and cooking instructions do not require a network connection.


## Local expiry reminders

Expiry reminders are scheduled by the operating system on this device. FütterMich does not obtain a remote push token and does not send pantry contents to a notification server.

- Permission is requested only when reminders are enabled or a test reminder is requested.
- Notification data contains only the local route and local pantry identifiers needed to open the expiry screen.
- Turning reminders off cancels pending FütterMich expiry notifications.
- The web preview does not schedule device notifications.

## Camera and barcode scanning

The camera permission is requested only after the user opens the barcode scanner. The scanner reads supported retail barcode formats on the device.

- Camera frames are not saved to the photo library or app storage.
- Images, frames, barcode values and product names are not uploaded by the scanner.
- A scanned barcode is retained only when it becomes part of a pantry entry or when the user chooses to remember a local product mapping.
- Unknown barcodes are not guessed. The user selects an installed ingredient and confirms the details.

Denying camera permission does not block the rest of the app. A barcode can also be entered manually.

## Export, import and erase

All three controls live under **Settings → Privacy**:

- **Export** creates a JSON snapshot of local user data, including pantry entries, preferences, history and saved barcode mappings.
- **Import** validates a supported snapshot before replacing local user data. A failed import leaves the current data unchanged.
- **Delete all** clears pantry data, preferences, history, saved recipes, barcode mappings and user-installed content state from the app.

## Recipes and food-safety copy

Best-before dates (MHD) are quality dates, not safety limits. Use-by dates (Verbrauchsdatum) are safety limits. FütterMich treats them differently. For high-risk products it stays conservative and does not encourage sensory testing. It never asks the user to taste food that may be unsafe.

## Security

Local data is kept inside the operating system's per-app sandbox. Device-level encryption and screen-lock protection are provided by iOS or Android. See `docs/SECURITY.md` for the implementation boundaries.

If you find an unintended network call, data leak or checksum bypass, please report it as a security issue.
