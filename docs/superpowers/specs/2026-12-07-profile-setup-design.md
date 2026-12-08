# Profile page and setup

## Why

The profile is what later ingredient flags check products against: the salicylic-acid purchase is the case it exists for. The person is not a skincare expert, so setup should both suggest what to go carefully with and record what they've found themselves, without passing the app's general advice off as facts about their skin.

## Goals

- First launch runs a short setup; the Me page shows the result and can run setup again.
- The "avoid" list holds two kinds of entry, always shown apart: **suggested** (general advice for a skin type or concern, with a reason and a linked trusted source) and **mine** (something that reacted on this person, with what happened and when).
- Replace the hardcoded "David" greeting and the three starter products.
- Backup export and import get a home on the Me page.

## Non-goals

- Ingredient flags on products (next piece of work; it reads this profile).
- Complete advice coverage. The suggestion table starts small and grows; an unsupported skin type or concern simply gets no suggestions.
- Condition modules, cycle tracking, questionnaires (TODO.md).

## Anti-goals

- A suggestion without a source link, or with a source that hasn't been opened and checked.
- Suggestions added to the profile without the person accepting them.
- Wording that diagnoses ("you have sensitive skin") instead of recording what they chose.

## Approaches

1. **Suggestions plus own findings (picked by the user).** Setup proposes sourced cautions from skin type and concerns, the person keeps or dismisses each, and adds their own.
2. Own findings only, general advice deferred to the flags. Simpler, but day one knows nothing.
3. Suggestions only. Loses the log-is-evidence principle.

## Design

**Setup** (route `/setup`; the Log page sends there when no profile exists). One question per screen, every step skippable, a Back button, progress shown as "2 of 5":

1. Name (optional; the greeting drops the name if empty).
2. Skin type: Dry, Oily, Combination, Normal, Not sure. Single choice.
3. Concerns: Sensitive or reacts easily, Redness, Breakouts, Dryness or flaking, Dark spots, Eczema, Rosacea, Other. Multiple. Wording records the person's choice, not a diagnosis.
4. Suggestions: cautions matching steps 2–3, each with ingredient, why, and source link. Keep or dismiss each. If none match, say so plainly.
5. Your own: "Anything that has reacted on you before?" Ingredient or product name, what happened, roughly when. Repeatable, optional.

Finishing saves the profile and goes to the Log page. The starter products are no longer created for new installs; existing data is untouched.

**Redo setup** (Me page): runs the same steps prefilled. Own entries are always kept. Suggestions are re-evaluated: kept ones that still match stay, newly matching ones are offered.

**Me page:** name, skin type, concerns, then "Go carefully with" in two groups (Suggested, with source; Found myself, with what happened), each entry removable; own entries can be added here too. Then Backup: Export (downloads a JSON file) and Import (replaces everything after a confirm).

**Data:** `Profile` gains `name?` and `setupAt?`; avoid entries gain `origin: "suggested" | "mine"`, `suggestionId?`, `happened?`, `when?`. No index changes, so no Dexie version bump; backups stay compatible.

**Suggestion table** (`lib/cautions.ts`): id, ingredient, applies to (skin types and concerns), reason, source URL. First entries come only from pages opened and checked during the build (NHS, AAD, DermNet or similar); anything not confirmed is left out and noted in TODO.md.

## Left to the builder

Visual treatment within the existing world (panels, chips, mood tones), step transitions, and exact copy.
