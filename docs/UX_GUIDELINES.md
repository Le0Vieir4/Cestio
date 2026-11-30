# Cestio — UX guidelines

## Principles

1. Speed in the supermarket: prioritize quick checking, immediate totals and nearby actions.
2. Financial clarity: distinguish planned, actual, partial and confirmed values.
3. Calm interface: clear hierarchy, minimal ornament, compact rows and predictable behavior.
4. Offline confidence: no account gate, preserve confirmed edits, expose write errors and recovery.
5. Inclusive interaction: support touch, keyboard and TalkBack; never require gesture-only or color-only interaction.

## Interaction details

- One tap checks a known-price item; price/quantity corrections are optional and must not overwrite planning. Unknown price requires explicit entry; free items use zero.
- Preserve actual values when unchecking. Pending-first ordering must not cause accidental adjacent taps; restore focus to the changed item or a predictable next item.
- Show last confirmed price as a suggestion with provenance/date when available. Do not present it as a live market price.
- Use bottom sheets for short context-preserving tasks; allow full-screen fallback when the keyboard or large text reduces usable space.
- Save validated changes automatically where appropriate; form edits commit only on Save. Communicate failures and offer retry; no false success.
- Confirm finalization with pending items and unreviewed prices. Finalized purchases are read-only. Explain differences without claiming savings when quantities differ.
- Warn before deleting active lists or replacing local data. Backup files may contain personal spending information.

## Accessibility acceptance checks

48 dp minimum targets, normal text contrast 4.5:1 and essential control contrast 3:1; check real state combinations. Verify screen-reader labels for checkboxes, totals, filters and icon actions; keep logical focus order and modal focus restoration. Test Android font scaling, long pt-BR labels, screen sizes and safe areas. Never truncate financial values or use placeholder-only labels. Support reduced motion; avoid flashing. Use numeric keyboards that allow decimal commas and accessible error messages.

## Research / usability test proposal

Ask representative users to create a list, add a new product, check five items, correct a price and quantity, reopen the app offline and finalize with one pending item. Observe errors and task completion without prompting; assess whether users can explain the distinction between cart total and final spending. Repeat with larger text and one-handed operation. Define quantitative targets after initial observation; no usability tests have been run.
