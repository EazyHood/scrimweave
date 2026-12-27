# Scrimweave

**Which pick should we practice before Game 5?** Scrimweave is a pre-match worksheet for coaches planning a hard Fearless series. Give it both teams’ pools, the draft so far and a list of realistic drills. It shows where two roles are counting on the same pick and which practice would actually free up a slot.

[Open the worksheet](https://eazyhood.github.io/scrimweave/?lang=en) · [Abrir en español](https://eazyhood.github.io/scrimweave/?lang=es) · [Bilingual field guide](FIELD_GUIDE.md) · [How IntelliJ IDEA helped catch a bad assumption](AI_SHOWCASE.md)

![Harbor covers nine of ten slots. Kiln and Kite can go Top. Kite and Moss can go Jungle. Four jobs are competing for three names.](media/shared-pick.jpg)

## Run the coaching exercise

**[Download the practice kit](https://github.com/EazyHood/scrimweave/releases/download/v1.0.0/scrimweave-kit.zip)** for the standalone worksheet, seven checkpoints, two pool tables, two read-only handouts and a bilingual guide. Extract the archive and open `scrimweave.html`. See [how to load the scenarios](FIELD_GUIDE.md).

Open [docs/index.html](docs/index.html) from a downloaded copy of this repository in a current desktop browser with JavaScript enabled. The page works as a single local file. To serve the same file on loopback with Node 24, run `npm start` and visit http://127.0.0.1:4907/. No installation, account, secret or data feed is needed to use the worksheet.

The example is **Harbor 2–1 Forge**. All callsigns, bans and results are synthetic. Thirty picks have already left the pool. If the series goes the distance, Harbor needs two Top and two Jungle picks. Kite appears on both lists. The four cells have just three choices.

1. In **Coverage**, try **Cedar** at Top. Now Mid has to share. Six slots have five options. Click **Reset trials**.
2. **Try Drift in Jungle**. Ten slots fit, but only four of those ten assignments have a backup. **Test 2 drills** adds Cedar at Top and Tern at Mid. Every single loss has a response. Look under **Without Finch** to see the four changes.
3. In **Test a loss**, pick **Finch** and click **Remove**. Select **Compare both sides**. Each side can fill ten seats alone. When the two practice partners share picks, eight seats compete for seven options. **Test 1 drill** tries Stone at Top for Forge and brings the shared plan to 20/20.
4. Undo the Stone trial and Finch’s removal. Under **Forge’s bans**, click **Test past openings** and copy the Game 3 opening. This creates a separate scenario. Repeating those three bans leaves Jungle empty in Game 4. In **Pools**, add Wren to Harbor’s existing Jungle practice options, save, then try Wren. The staff can now decide whether to spend a session on that fallback.
5. **Run sheet** prepares the agenda. Save a read-only copy or print to PDF. **File → Save workbook** keeps the editable scenarios for the next meeting.

[Ver la vista en español con los relevos](media/relevos.jpg) · [Preparar las siete situaciones paso a paso](FIELD_GUIDE.md#español)

## Run your own session

- Start a **New series** and supply your own rosters in **Pools**. Paste five role rows or edit them in place. Use the same aliases across both teams and games. Practice trials stay separate from the ready pool.
- In **Draft room**, confirm blue side and the first drafting team independently for each game. Both are editable before its first move. Enter picks in draft order. Quick entry accepts a completed game. A missing ban stays unknown. Only complete, still-legal enemy openings can be copied. Your three bans stay blank in the copy.
- Click a previous turn to branch or rewind. A workbook stores up to eight scenarios. Each accepts up to 300 distinct pick names. Save one before opening another. Undo history is in memory, capped at 60 edits and shorter for large workbooks.
- Score a game or leave the result unrecorded. The worksheet stops at a clinch or the game limit and marks partial scores. Coverage counts all potential games remaining to the series limit.
- For staff preparation only. Scrimweave has no account, game client, API, in-game overlay or live player connection. It reads the workbook and the choices entered by staff. There is no tracking or remote analysis. The web host receives normal page requests when you open the hosted version.
- Browser storage is opt-in. **Remember on this device** uses local storage, which can be read by others with access to that profile and by pages on the same origin. For confidential plans, use a private local copy and save a file. Storage permissions vary for local files. Workbooks are plain JSON. They contain both teams’ pools, trials, notes and history. A read-only export excludes notes and history by default but can still reveal planned lineups and options. Review it before sharing.

## What the numbers mean

One **slot** is one role in one game. One **drill** adds one eligible pick to one role for one team. Every name can be used once in the series. The result measures feasible coverage. Coaches decide whether a lineup works together and whether a drill is realistic. We make no win-rate, player-quality or time-saved claims.

| Coaching question | Computation | Code |
| --- | --- | --- |
| Do the roles fit? | Match current locks first, maximize filled slots, then minimize new drills. A conflicting set of locks is reported separately. | [Kotlin engine](loom/Reserve.kt) |
| What exactly is short? | Count the names available to a set of slots. Current and future roles form at most ten groups. If four slots share three options, every full assignment is impossible. | [Coverage](src/analysis.mjs) |
| How many extra drills protect against any one additional loss? | Try only repairs that add a choice to a failing group. Recheck the proposed plan. The search stops after 640 nodes or a depth limit of 28. A verified plan whose minimum remains unproved is labeled accordingly. | [Practice search](src/analysis.mjs) |
| What moves if a pick disappears? | Find the shortest chain from the vacated slot to a spare option. Current locks must stay in the current game. | [Substitution paths](src/pivots.mjs) |
| Can both sides run the scrim? | Count a shared pick once across up to 50 slots. Give the selected team priority in a partial plan. When a full repair exists, minimize additional drills across both teams. | [Two-team comparison](src/scrim.mjs) |

A single loss removes a currently available option from the remaining plan. The staff may rearrange unplayed slots. Three simultaneous bans pose a different question. Ordinary bans expire after their game. The [ban log](src/openings.mjs) reports the actual observations and never estimates the probability of a repeat.

The model follows the [shared retirement rule](https://lolesports.com/en-US/news/lol-esports-in-2025) and the [separate choice of side and first pick](https://lolesports.com/en-GB/news/season-start-2026-lol-esports). Confirm the format with your competition organizer.

## Build and check

Use Node 24 with npm. The checked-in [browser module](src/core/reserve.mjs) is generated from [Reserve.kt](loom/Reserve.kt) and [Browser.kt](loom/Browser.kt). The standard build uses that module.

```sh
npm ci
npm test
npm run kit
npm run evidence
```

`kit` regenerates the single-page distribution, audits the embedded script and fonts, checks eight read-only exports and creates `.build/field-kit/`. Open `scrimweave.html` there and load `harbor.scrim.json` as described in the [guide](FIELD_GUIDE.md). The pack also includes both pool tables, two read-only agendas and a license. `evidence` runs seeded checks of training subsets, response paths and collisions between teams. See [verification details](CHECKS.md).

To rebuild the engine, use Java 21 on `PATH` and the Kotlin compiler supplied with IntelliJ IDEA. Set `IDEA_HOME` to the installation directory that contains `plugins/Kotlin/kotlinc`. Alternatively set `KOTLIN_HOME` to that folder itself, with `lib/kotlin-stdlib-js.klib` present. After `npm ci` run `npm run verify`. This compiles the JVM checks, rebuilds the ES module, runs the tests, compares both targets and rebuilds the kit. Run `npm run evidence` separately. The authoring build used IntelliJ IDEA 2026.3.2, Kotlin 2.4.10-release-377, Microsoft OpenJDK 21.0.11 and Node 24.16.0 on Windows.

## Credits

An independent project by EazyHood with OpenAI Codex. The entrant set the goals and quality criteria and delegated concept development, implementation, testing and browser work to Codex. The [workflow account](AI_SHOWCASE.md) details the division of work. All example data is invented. No match feed, team records, game artwork or publisher icons are bundled.

Original code and artwork are [MIT licensed](LICENSE). Kotlin runtime portions carry [Apache 2.0](src/core/APACHE-2.0.txt) and the [included notices](src/core/NOTICE.txt). The build embeds Archivo and Saira Condensed with their SIL Open Font Licenses. Open **File → Method & credits → Included licenses** in the app for the full notices.

Scrimweave isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
