# Frontend agent instructions

Every new or changed user-facing feature must be complete in **Bosnian (BS),
English (EN), and Japanese (JA)**. This includes calculators, explanations,
forms, errors, loading/empty states, navigation, accessibility labels, maps,
legends and exports. Add all three translations in the same change; do not
leave an English fallback in BS or JA.

Use the existing `lib/i18n/uiText.ts` helpers and catalogues. Use `useTr()` for
components without a language prop so mounted components update immediately.
Translate complete sentences with placeholders. Preserve API keys, CSS,
scientific notation, proper names and user-entered content. Persist language
selection and use its locale for dates and numbers.

Run `npm run i18n:export` after catalogue changes to synchronize the sibling
backend's PDF catalogue, then `npm run i18n:check`, relevant tests and
`npm run build`. Verify changed screens and exports in BS/EN/JA; add meaningful
regressions for missing translations and live language changes.

Follow the parent workspace AGENTS.md coordination rules when present.
