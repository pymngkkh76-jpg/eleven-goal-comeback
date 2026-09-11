# Add Hall of Rivals to the Temporary Name Screen

## Changes
- Add a **Hall of Rivals** button directly beneath the existing **Home** button on the temporary game-name screen.
- Link the button to the existing `/rivals` leaderboard.
- Match the existing black-and-gold button styling and mobile layout.

## Technical details
- Update only the temporary-name section in `src/routes/versus.tsx`.
- Leave the permanent-name screen, room flow, drafting, and leaderboard logic unchanged.
- Verify the button appears in the requested position and opens Hall of Rivals.
