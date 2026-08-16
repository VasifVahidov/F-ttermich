# Responsive UI pass

This revision keeps the home screen layout intact and normalizes the remaining app screens.

## Breakpoints used

- Phone: below 600 px
- Compact/tablet: below roughly 850–980 px, depending on the screen
- Desktop: centered content, maximum width 1180 px

## Main corrections

- Consistent page-title, section-title, card-title, body, and navigation-label sizes
- Shared centered page shell with phone-safe horizontal padding
- Mobile stacking for hero sections, filters, stats, cards, forms, actions, and step controls
- Removed fixed-width button constraints that caused clipping
- Reduced oversized illustrations and hid decorative hero art where it crowded phone layouts
- Wrapped recipe metadata, nutrition values, category tabs, and ingredient groups
- Improved bottom navigation labels for narrow screens
- Preserved minimum touch targets for interactive controls
- Home page uses its previous spacing through `preserveLayout`

## Validation

All TSX files were syntax-transpiled successfully after the changes. A full dependency-based Expo build could not be run in the artifact environment because the configured package registry did not serve one locked dependency; run `npm install` and `npm run web` locally for final visual QA.
