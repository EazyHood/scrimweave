# Ten green cells and one bad assumption

The first useful result from IntelliJ IDEA’s Kotlin toolchain was a failed check.

A coach can fill the two remaining games by practicing Drift in Jungle. In the first test, the engine returned **two** when asked how many lost picks would break coverage. Remove Drift and the original hole opens straight back up. Was the coach safe to stop after one drill?

## The distinction hidden in a Boolean

The first JVM run stopped inside `example()` with `IllegalStateException: Check failed` at the original `WeaveChecks.kt:20`. The test had asked `fit(true)` about every drill the staff **could** practice. It expected an answer about the one drill they had **chosen**.

These questions can give identical lineups and opposite recommendations. The matcher needs only Drift to produce a full assignment. If Drift then disappears, a different plan with Cedar at Top and Tern at Mid still works **if both were trained**.

The fix was to keep two explicit checks in [the JVM example](test/WeaveChecks.kt#L18-L25) and expose trial choices on the worksheet.

```kotlin
val one = pool.fit(true)
check(one.complete && one.drills == 1 && one.proof.loss == 2)
val approved = ready.copyOf()
approved[11] = 2
check(Ledger(2, approved, drills, status).fit(false).proof.loss == 1)
```

Here `11` is Drift’s zero-based index, `2` is the Jungle bit and `loss` counts how many available picks must disappear before some slot is impossible to fill. The same number can mean two different things even in five lines of code. In the interface, a coach sees the **practice names**, which slots each can cover and the actual replacement path.

## How to challenge it

Open **Match 04** in [the worksheet](https://eazyhood.github.io/scrimweave/?lang=en). Try Drift. Inspect the uncovered responses. Add the two remaining drills. Under **If a pick disappears**, select **Without Finch**. Follow the vacancy across the lineup.

| Place | Before | After |
| --- | --- | --- |
| Game 4 Bot | Finch | Tern |
| Game 5 Mid | Tern | Cedar |
| Game 5 Top | Cedar | Kite |
| Game 5 Jungle | Kite | Drift |

Replacing Finch directly would fail. Reassigning three other slots makes room for a backup. The [path finder](src/pivots.mjs) searches for a shortest legal route. The [independent checks](test/path-oracle.mjs) try alternative assignments on small cases.

## What each tool contributed

- **IntelliJ IDEA 2026.3.2** ran its command-line formatter on the three Kotlin files using the [project style](.idea/codeStyles/Project.xml). Its inspections caught unused imports in the build script and tests. Its JVM project view also flagged browser exports as unused. The JavaScript callers exercise those exports, so the bridge stayed. The [inspection profile](.idea/inspectionProfiles/Weave.xml) and [module](scrimweave.iml) are included.
- **The Kotlin compiler bundled with that IDE** built one [allocation engine](loom/Reserve.kt) for two targets. The JVM emits test vectors. Kotlin/JS produces the [ES module](src/core/reserve.mjs) that actually runs in the worksheet. Comparing results catches target differences. Separate brute-force checks are still necessary because both targets can share the same mistake.
- **OpenAI Codex** selected and elaborated the concept, wrote the implementation, ran the build and Edge exercises, prepared the materials and operated the browser under the entrant’s instructions. EazyHood set the goals and acceptance criteria, including originality, practical use and quality, and authorized publication. No coaching staff participated in this test. The exercise uses fictional teams. No Junie or Air usage is claimed.

## Repeat the check

Follow the [compiler setup](README.md#build-and-check) and run `npm run verify`. The JVM example runs before the seeded tests. In a throwaway copy, change the first `one.proof.loss == 2` check to `== 1` and run `npm run kotlin`. The JVM stops on that check. Restore it and rerun `npm run verify`. [The recorded run](CHECKS.md) compares 3,072 single-team and 512 two-team examples across targets.

The decision the coach takes away is concrete. With one drill available, train Drift and flag the dependency. With three, the room can rehearse a response to any single loss. Repeating an entire opening ban sequence is the next test.
