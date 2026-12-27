# Checking Scrimweave

These are repeatable engineering checks using synthetic inputs. Claims about a competitive advantage or team adoption would need evidence from coaches.

## Exercise the assumptions

Follow [the practice room](FIELD_GUIDE.md) to import a seven-scenario workbook. The exercise below also works in a clean copy of the page without importing any files.

| Change in Match 04 | Expected result | Why this matters |
| --- | --- | --- |
| No changes | 9/10 | Top and Jungle count Kite twice. |
| Try Cedar in Top | 9/10 | Six slots now depend on five picks across three roles. |
| Reset trials and try Drift | 10/10, four positions have cover | Completing a lineup can leave it fragile. |
| Test the two remaining drills | 10/10, ten positions have cover | Losing any single unlocked pick has a response after reassignment. |
| Inspect **Without Finch** | Four changes | Moving Tern alone opens a second vacancy. |
| Remove Finch in **Test a loss** | 10/10 on each side separately, 19/20 together | Eight seats compete for seven remaining options. |
| Compare both sides and test the proposed drill | 20/20 together | One new pairing, Stone at Top for Forge, supplies a distinct pick. |

The example keeps the staff’s choices explicit. In a separate branch after all three drills, repeat Forge’s Game 3 opening. Banning Kite, Drift and Moss at once removes Harbor’s three Jungle options for this game. The ordinary bans expire for Game 5. Try Wren in Jungle to restore the slot and remove Wren again to check the dependency.

## Repeat the engineering checks

Use the [setup instructions](README.md#build-and-check). Reference run with Node 24.16.0 on Windows, Java 21 and IntelliJ IDEA’s bundled Kotlin 2.4.10 compiler.

| Command | Recorded scope |
| --- | --- |
| `npm test` | 65 passing tests including draft order, locks, aliases, passed bans, score limits, undo, storage conflicts, large Unicode tables, backup routes, opening replays and handouts. |
| `npm run kotlin` | Compiled the JVM checks and the browser engine with compiler warnings as errors. Checked 28,000 assignments, including 15,891 complete plans and 1,465 pick conflicts. Produced separate joint assignments. |
| `npm run check` | Requires the preceding Kotlin step. Compared 3,072 single-team outputs including shortage witnesses and exposure, plus 512 joint allocations, element by element. |
| `npm run kit` | Built the HTML, verified that the script matches its content security policy, checked embedded fonts and licenses, exercised eight read-only exports and regenerated the seven scenarios. |

`npm run verify` runs the four stages in dependency order. The IDE’s formatter and project inspection are separate authoring tools. They are unnecessary to play through the exercise.

## Independent checks

`npm run evidence` prints three JSON reports. Elapsed time varies by machine. Counts refer to generated cases and search steps. None are usage metrics.

- [Training and losses](tools/proof.mjs), seed 1938493. The [reference implementation](test/oracle.mjs) assigns individual seats. It enumerated 1,023,152 candidate training subsets and tested 6,393,623 single removals across 10,000 synthetic sheets. All 4,778 cases with a feasible one-loss guarantee matched the exact minimum, including plans that needed no training. A separate set of 1,800 sheets covered 303,428 subsets of unavailable picks.
- On 2,000 additional larger cases the stress test deliberately limited the search to 100 nodes. One returned a verified schedule with an unproved minimum. The app allows 640 nodes. It distinguishes a proven minimum from a sufficient set and offers no new drills when the assumptions make the target impossible.
- [Replacement routes](tools/check-routes.mjs), seed 91524. Verified responses or lack of cover for 69,530 losses across 10,000 generated sheets. For the 9,259 losses with one or two games left, a [separate enumeration](test/path-oracle.mjs) checked minimum changes directly.
- [Joint practice](tools/check-pair.mjs), seed 90210. Checked both perspectives on 2,600 sheets. The 5,200 views included 1,100 collisions. The [independent comparison](test/two-sided.mjs) examined 19,637 subsets on small cases. Counts from opposite views can refer to the same scrim.

## Additional browser checks

The same single-page build was served on loopback in Edge. The session covered both languages, branching a draft, reopening the seven scenarios, entering both sides’ moves, testing a loss, rehearsing a partner drill and saving a read-only sheet. Print layout was checked in A4 and US Letter previews. Local-file storage depends on the browser. The distributable HTML is byte-identical to the served page. A user can always choose the loopback route above.

A saved workbook is editable. The read-only HTML carries no executable script. Keep both private if the lineups are sensitive. Notes and earlier drafts can be excluded from that handout, while current drills and absences remain visible.
