# The Comeback

ELEVEN FOR GLORY – VERSION 1.0 (FINAL PRODUCT SPECIFICATION)

Overview

Create a premium football strategy game called Eleven for Glory.

The player starts 5-0 down on aggregate after the first leg of a European semi-final.

Their objective is to draft the greatest possible XI from iconic football teams and attempt the impossible:

Overturn the 5-0 deficit and win the tie.

The game should feel like a premium football experience rather than a simple simulator.

Visual identity should remain dark, elegant and cinematic.

⸻

HOMEPAGE

Background

Use a cinematic night-time football stadium.

Floodlights should illuminate the pitch with subtle fog and lighting effects.

The atmosphere should feel like the biggest European night imaginable without referencing any copyrighted competition branding.

Very subtle animated lighting is encouraged.

⸻

Title

ELEVEN FOR GLORY

Large.

Premium.

Gold typography.

⸻

Dynamic Tagline

Each homepage load should randomly display one of these:

* Five goals behind. Eleven decisions to rewrite history.

* Every legend began with an impossible night.

* Some comebacks are remembered forever. Others never happen.

* History remembers winners. Football remembers miracles.

* One team. One night. One impossible mission.

* Great teams win. Legendary teams overturn 5-0.

* Can your XI achieve what football says is impossible?

* The trophy is gone… unless your XI says otherwise.

⸻

Main CTA

Large premium gold button.

Text:

MAKE HISTORY

This starts the game.

⸻

Small secondary button

How To Play

⸻

Tiny footer

Version 1.0

⸻

RULES

Keep the rules concise.

Display them in one elegant card.

Text:

* 11 rounds. 32 iconic teams. Pick one player from each squad.

* Build a balanced 4-3-3.

* Players only fit their natural positions.

* Every choice is final.

* Chemistry comes from players sharing the same national team.

* Overturn the 5-0 deficit.

* Level after 90 minutes goes to Extra Time, then penalties.

Do not mention away goals.

Bottom CTA:

START DRAFT

⸻

TEAM DATABASE

Use exactly 32 iconic club teams.

Each club appears only once.

Every team contains its strongest historical starting XI.

No substitutes.

Every team provides exactly 11 selectable players.

Teams:

1. Arsenal 2003/04

2. Chelsea 2004/05

3. Manchester United 2007/08

4. Manchester City 2022/23

5. Liverpool 2018/19

6. Leicester City 2015/16

7. Tottenham Hotspur 2016/17

8. Barcelona 2010/11

9. Real Madrid 2016/17

10. Atlético Madrid 2013/14

11. Valencia 2003/04

12. AC Milan 2006/07

13. Inter Milan 2009/10

14. Juventus 2014/15

15. Roma 2000/01

16. Napoli 2022/23

17. Bayern Munich 2012/13

18. Borussia Dortmund 2012/13

19. Bayer Leverkusen 2023/24

20. Wolfsburg 2008/09

21. Monaco 2016/17

22. Paris Saint-Germain 2024/25

23. Ajax 2018/19

24. Porto 2003/04

25. Benfica 2013/14

26. Celtic 2002/03

27. Galatasaray 1999/00

28. Sevilla 2019/20

29. Villarreal 2020/21

30. Fiorentina 2022/23

31. Lazio 1999/00

32. Newcastle United 2022/23

⸻

TEAM TIERS

Hidden from the player.

Legendary (5)

* Barcelona

* Real Madrid

* Manchester City

* Bayern Munich

* Manchester United

Exceptional (10)

* Liverpool

* AC Milan

* Inter Milan

* Arsenal

* Chelsea

* Atlético Madrid

* Borussia Dortmund

* Ajax

* Porto

* Paris Saint-Germain

Very Good (10)

* Juventus

* Napoli

* Bayer Leverkusen

* Leicester City

* Monaco

* Valencia

* Tottenham

* Wolfsburg

* Sevilla

* Newcastle

Okay (5)

* Roma

* Benfica

* Villarreal

* Lazio

* Fiorentina

Average (2)

* Celtic

* Galatasaray

⸻

DRAFT GENERATION

Never reveal tiers.

Generate one of four hidden draft types.

Standard Draft (Most Common)

* Legendary ×3

* Exceptional ×3

* Very Good ×3

* Others ×2

Lucky Draft (~15%)

* Legendary ×3

* Exceptional ×4

* Very Good ×2

* Others ×2

Legendary Draft (~10%)

* Legendary ×4

* Exceptional ×3

* Very Good ×2

* Others ×2

Dream Draft (~5%)

* Legendary ×4

* Exceptional ×4

* Very Good ×1

* Others ×2

For the final two “Others” slots:

* 80% chance = Okay

* 20% chance = Average

Players should never know which draft type they received.

⸻

PLAYER DATABASE

Each player displays only:

* Player Name

* National Flag

* Nationality

* Club

* Season

* Natural Position(s)

* Overall Rating

Overall Rating should use the official EA FIFA / EA Sports FC Overall Rating from the edition immediately following that season.

Examples:

* Barcelona 2010/11 → FIFA 12

* Manchester United 2007/08 → FIFA 09

* Bayern 2012/13 → FIFA 14

* Manchester City 2022/23 → EA Sports FC 24

Keep ratings unchanged wherever possible.

Only make ±1 adjustments where there is overwhelming historical consensus.

Do not create custom rating systems.

⸻

PLAYER SELECTION

Every draft round displays one team.

Show:

Club

Season

Eleven players.

Player cards display:

Flag

Player Name

Position

Overall Rating

When a player is selected:

Lock them permanently.

Update the mini pitch.

⸻

POSITION SELECTION

If multiple positions are available:

Display all options.

Example:

CB

RB

If only one position exists:

Still display the button.

Never auto-select.

⸻

PLAYER RATING BADGE

Use:

Solid yellow circle.

Black rating text.

No dark outline.

Ratings must always be easily readable.

⸻

TEAM REVIEW

Display:

Full pitch.

Entire selected XI.

Overall Team Rating.

Chemistry.

Bottom CTA:

SIMULATE

⸻

MATCH ENGINE

Calculate comeback strength using:

Overall Team Rating — 40%

Average Overall Rating of all eleven selected players.

Every player contributes equally.

⸻

Team Balance — 30%

Evaluate only:

* Attacking Threat

* Midfield Control & Versatility

* Defensive Solidity

Balanced teams should outperform teams overloaded in one area.

⸻

Chemistry — 20%

Chemistry is based ONLY on shared nationality.

More players from the same national team increase chemistry.

No club chemistry.

No league chemistry.

No era chemistry.

⸻

Match Momentum — 10%

Momentum events include:

* Early goal

* Red card

* Second yellow leading to a red card

* Extra-time goal

* Missed penalty

* Penalty specialists improving shootout success

Momentum should influence matches but never overpower team quality.

⸻

Even the strongest possible XI should only overturn the deficit roughly 2–3% of the time.

Never reveal probabilities.

⸻

MATCH SIMULATION

Simulation should feel like a real knockout tie.

Display:

Live aggregate score.

Live timeline.

Live commentary.

Realistic goal timings.

No repeated goal patterns.

Generate believable momentum swings.

⸻

Possible events:

⚽ Goal

🟨 Yellow Card

🟥 Red Card

⚽ Penalty Goal

❌ Penalty Miss

🧤 Great Save

🥅 Own Goal

🎯 Free Kick Goal

💥 Long-range Goal

🪵 Hits the Post

⸻

If aggregate is level:

Proceed to:

EXTRA TIME

If still level:

PENALTY SHOOTOUT

Penalty specialists should have a greater chance of converting.

⸻

OPPOSITION

Never display the opponent’s club.

Always use real footballers as opposition goalscorers.

Allow players to guess the opposition from the names.

⸻

END SCREEN

Pause briefly after the final whistle before revealing the outcome.

Display:

Dynamic title.

Examples:

Football Immortality

Against All Odds

Write History

Comeback Complete

Miracle Under The Lights

Heartbreak

So Near

Cruel Ending

Agony From The Spot

Nerves Of Steel

Total Humiliation

Reality Check

Outclassed

Display a fitting subtitle beneath the title.

⸻

Show:

Final second-leg score.

Final aggregate score.

If applicable:

Penalty shootout score.

⸻

Display complete match timeline.

Include:

Goals.

Cards.

Penalties.

Own goals.

Free kicks.

Long-range goals.

Great saves.

⸻

Display opposition goalscorers ( Real footballer names).

Do not reveal the opponent.

⸻

Display the user’s complete selected XI exactly as it appeared on the pitch.

Show:

Player

Nationality

Overall Rating

Position

⸻

Display:

Overall Team Rating.

Chemistry.

⸻

Display:

Man of the Match.

⸻

After a short pause, reveal two premium buttons:

MAKE HISTORY AGAIN

HOME

Do not use “Play Again.”

⸻

VISUAL STYLE

Premium.

Minimal.

Elegant.

Dark stadium aesthetic.

Gold accents.

White typography.

Modern football presentation.

Animations should feel smooth and premium without becoming distracting.

⸻

DESIGN PHILOSOPHY

Reward football knowledge—not hidden stats.

The player should make decisions based on:

* Recognizing iconic teams.

* Knowing which players fit each position.

* Understanding national team chemistry.

* Building a balanced XI.

* Choosing penalty specialists wisely.

Every draft should feel unique.

Every simulation should tell a different football story.

Every successful comeback should feel like a once-in-a-lifetime achievement.

The finished product should feel like a premium football strategy game that players immediately want to replay.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://eleven-goal-comeback.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/4aac3d28-cb35-4c4f-86de-b31d524567fb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
