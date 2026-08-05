# Fix Legend Name Persistence

## What the checks show

- Storage is already `localStorage`, not `sessionStorage` (`comeback.device_id` and `comeback.legend_name`), so tab/browser closing is not the cause.
- The Hall of Legends holds exactly one row: `LOKE`, comeback count 1, created and last updated at the same timestamp. So the second comeback was never recorded — the re-prompt happened and the save afterwards did not go through (a second name would have been rejected as "already exists").
- Root cause in the code: the "have we met before?" decision is based purely on the saved *name* key. The device ID is stored separately, and nothing ever verifies identity against the leaderboard itself. If the name key is missing for any reason — a different origin (preview vs. published site have separate storage), a private window, a cleared key — the player is treated as brand new even though their device ID and their leaderboard row still exist. The name they type is then rejected as taken, so nothing is recorded.

## The fix

1. Make the device ID the single source of truth for identity, and create it as soon as a match ends in a win (not only when the record call fires).
2. Before showing any modal, look up the leaderboard entry for that device ID. If a row exists:
   - never show the name form,
   - re-cache the name locally (self-healing),
   - increment the count and update the latest Man of the Match,
   - show "Welcome back, {Name}! · Comeback #X Complete · Your Hall of Legends entry has been updated."
3. Only show the name form when there is genuinely no stored device identity and no leaderboard row for it.
4. If the typed name is already taken, keep the clear message and let the player choose another — no duplicate rows are ever created.
5. Add a short recovery path on the form: a "This is my name — I've played before" option that links the existing entry to the current device when the stored identity was lost, guarded so it can only be used when the device has no entry yet.
6. Verify end-to-end in a browser: win → name saved → reload with the name key deleted (device key kept) → confirm the welcome-back path fires and the existing row increments to ×2 instead of a new row appearing.

## Technical notes

- `src/lib/legends.ts`: add a `fetchLegendByDevice(deviceId)` read against `legends` (anon reads are already allowed), call `getDeviceId()` eagerly, and cache the name whenever it is learned.
- `src/components/LegendClaim.tsx`: resolve identity from the device lookup instead of the local name key before choosing form vs. welcome-back phase.
- Recovery step 5 needs a small security-definer database routine that attaches an existing legend name to a device only when that device has no entry, so it cannot be used to hijack another player's row. If you'd rather keep it strictly minimal, we can skip step 5 — the rest of the fix already prevents the re-prompt.
- Note: the preview URL and the published URL are separate origins with separate local storage, so an identity created on one will not appear on the other. That is browser behaviour, not something the app can share without accounts.
