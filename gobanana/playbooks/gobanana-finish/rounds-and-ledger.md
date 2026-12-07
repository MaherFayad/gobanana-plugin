Reference, load on demand: Finished mode's run ledger (`design/gobanana/ROUNDS.md`), the build rounds and the time floor.

# GoBanana finish: rounds and the ledger

## The ledger

Write `design/gobanana/ROUNDS.md` right after the intake, from the template below. It is your memory after a context reset and the hand-off to any other agent: write each entry so a stranger could carry on from it alone. Keep the header current, add each round at the bottom, and label every number: measured (a command printed it) or eyeballed (a critic gave it).

```markdown
# GoBanana run ledger: <product>

Started: <YYYY-MM-DD HH:MM, zone>   Time: normal | floor <N>h | cap <N>h   Elapsed: <sum of round times>
Bar, 0 to 100 per axis: layout <80> | light and depth <80> | colour <80> | type and materials <80> | density <80> | motion <80, scored only on a clip or contact sheet>
Calibration offset: <none yet> (from <the user's estimate, date>)
Permissions: push <no> | publish <no>
Gate: Gate 1 <no> | Gate 2 <no> | first screen <not shown> | hand-off <no>
Best so far: round <N>, design/gobanana/screens/r<NN>/, files in design/gobanana/best/

## Decisions made without asking
- <time> <decision>, because <reason>

## User feedback inbox
- <time> "<their exact words>" | round <N> | open, or done: <screenshot that proves it>

## Round <NN>
Time: <start> to <end>   Focus: <page and gap>, because <inbox item | lowest score | largest gap>
Changes: <what changed, where>
Screenshots: design/gobanana/screens/r<NN>/
Critic scores, eyeballed (out of 10, calibrated; raw in brackets): <page: score, its 3 gaps>
Measured: <command>: <result, for example gb-measure 0 FAIL>
Not checked: <what, and why>
Next focus: <page and axis>
```

Defaults when the intake or the brief gives none: bar 9 out of 10 (a bar per axis from the brief reads as its lowest, divided by 10), time normal, push no, publish no. When the user rates the work ("this is a 60"), save the calibration offset as playbook `gobanana-draft/crit` says (their number minus the critic's score times 10) and add it to every later score.

## Decide, do not ask

After the intake, the only stops are the ones playbook `gobanana-finish` lists. Anything else you would ask: decide, log one line under Decisions with the reason, and go on. A message from the user mid run goes in the inbox in their exact words and is the next round's first focus; close it only with a screenshot that shows the fix.

## A round

Round 1 is the first screen (stage 10). Later rounds: the other pages (stages 10 and 11), then one focus each.

1. **Focus:** an open inbox item first, else the worst gap on the lowest scoring page.
2. **Change it.** Independent pages go to parallel `gb-builder` runs.
3. **Screenshot** every changed page at the stage 11 sizes into `design/gobanana/screens/rNN/`, and measure each once.
4. **Score** the screenshots with the critic loop of playbook `gobanana-draft/crit`: one fresh critic per changed page, its prompt and playbook `gobanana-draft/taste`, never the hero; add the calibration offset. Your own score is never logged as the critic's.
5. **Log** the round's entry.
6. **Post** each changed page to the board (playbook `gobanana-finish/stage-12-handoff`, step 1, while the room allows) and show the screenshots in the chat with a three line note. Then start the next round in the same turn; never end the turn to wait for a reply.

```text
Changed: the booking list now carries the hero's card rhythm and type scale.
Score (eyeballed, fresh critic): 7.6/10; gaps: type hierarchy in the list, a stray glow on the summary, nested cards.
Next: whole page on Checkout, the summary rail.
```

**The first screen gate.** Round 1 ends at the first screen stop of playbook `gobanana-finish/stages-8-11-build-and-review` (stage 10): no other page is built before the user approves it.

**A round that lowers a score** below the round before: fix it next round or copy back the files from `design/gobanana/best/`, and log which. When a round becomes the best so far, copy the files it changed there (paths kept). Commit or push only when the ledger's Permissions or the user say so.

## Time

**Normal** (the default): round 1 the first screen, round 2 the other pages, one fix pass; then stage 12. Nothing else waits or repeats.

**A floor of N hours:**

- Rounds of 30 to 90 minutes. Read the clock (`date`) at every round boundary and log it. Elapsed is the sum of round times, so waiting at a stop does not count.
- Before the first screen stop, run rounds on it until its critic score meets the bar, at most 3.
- Stop only when every page's critic score meets the bar (calibrated), the floor is reached, the first screen is approved and stage 12 is done. Everything at the bar before the floor means the bar was read too low: look harder (full size crops, below the fold, the phone width, the weakest page) and start another round.

**A cap of N hours:** plan rounds to end before the cap with time for stage 12 and the last entry; report what is still below the bar.

**Usage,** when you can read it (a usage command, or numbers the user gave): about 20% of a 5 hour window per hour, never 100%. Near a window's end, finish the current step and write the ledger, so a hard stop never lands mid change.
