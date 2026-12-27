import java.io.File
import kotlin.random.Random

private fun example() {
    val ready = intArrayOf(1, 3, 2, 4, 4, 8, 8, 8, 16, 16, 16, 0)
    val status = IntArray(ready.size)
    val drills = IntArray(ready.size)
    val pool = Ledger(2, ready, drills, status)
    val start = pool.fit(false)
    check(start.filled == 9 && start.proof.supply == 3 && start.proof.demand == 4)
    check(start.proof.groups == 3 + (3 shl ROLES))
    drills[3] = 1
    val loan = pool.fit(true)
    check(loan.filled == 9 && loan.proof.demand == 6 && loan.proof.supply == 5)
    drills[7] = 4
    val pair = pool.fit(true)
    check(pair.complete && pair.drills == 2 && pair.proof.loss == 1)
    drills[11] = 2
    val one = pool.fit(true)
    // The entire practice catalogue can cover any one loss by switching plans.
    // Signing off only the cheapest drill leaves a single point of failure.
    check(one.complete && one.drills == 1 && one.proof.loss == 2)
    val approved = ready.copyOf()
    approved[11] = 2
    check(Ledger(2, approved, drills, status).fit(false).proof.loss == 1)
    status[11] = BANNED
    check(pool.fit(true).complete)
    status[11] = OUT
    check(pool.fit(true).drills == 2)
    check(!pool.fit(false).complete)
}

private fun checkPlan(ledger: Ledger, useDrills: Boolean, fit: Fit) {
    val used = BooleanArray(ledger.size)
    for ((s, k) in fit.slots.withIndex()) {
        if (k == -1) continue
        check(!used[k])
        used[k] = true
        val roles = if (useDrills) ledger.ready[k] or ledger.practice[k] else ledger.ready[k]
        check(roles and (1 shl (s % ROLES)) != 0)
        check(ledger.status[k] != OUT)
        check(ledger.status[k] != BANNED || s >= ROLES)
        check(ledger.status[k] != PICKED || s < ROLES)
    }
    check(fit.filled == used.count { it })
    check(fit.missingLocks == ledger.locks.count { !used[it] })
    if (!useDrills) check(fit.drills == 0)
    val proof = fit.proof
    if (proof.kind == TIGHT) {
        check(fit.complete && proof.loss > 0)
        val copy = ledger.status.copyOf()
        val removed = Ledger(ledger.games, ledger.ready, ledger.practice, copy)
        for (i in proof.exposure.dropLast(1)) copy[i] = OUT
        if (proof.loss > 1) check(removed.fit(useDrills).complete)
        copy[proof.exposure.last()] = OUT
        check(!removed.fit(useDrills).complete)
    }
}

fun main(args: Array<String>) {
    example()
    jointExamples(File(args.single()).resolveSibling("joint.txt"))
    val rng = Random(63189)
    var count = 0
    var full = 0
    var conflicts = 0
    val scenarios = 14000
    File(args.single()).bufferedWriter().use { out ->
        repeat(scenarios) { sample ->
            val games = rng.nextInt(1, 6)
            val names = if (sample % 800 == 0) 300 else rng.nextInt(0, 42)
            val ready = IntArray(names) { rng.nextInt(32) }
            val learn = IntArray(names) { rng.nextInt(32) and ready[it].inv() }
            val status = IntArray(names) {
                when (rng.nextInt(10)) {
                    0, 1 -> BANNED
                    2 -> OUT
                    else -> OPEN
                }
            }
            for (i in 0 until minOf(rng.nextInt(6), names)) status[i] = PICKED
            val pool = Ledger(games, ready, learn, status)
            val base = pool.fit(false)
            val extra = pool.fit(true)
            check(extra.missingLocks <= base.missingLocks)
            if (extra.missingLocks == base.missingLocks) check(extra.filled >= base.filled)
            if (base.complete) check(extra.complete && extra.drills == 0)
            for ((allow, plan) in listOf(false to base, true to extra)) {
                count++
                if (plan.complete) full++
                if (plan.missingLocks > 0) conflicts++
                checkPlan(pool, allow, plan)
                if (sample < 1536) {
                    val line = listOf(ready, learn, status, plan.wire()).joinToString("|") { it.joinToString(",") }
                    out.appendLine("$games|$allow|$line")
                }
            }
        }
    }
    println("$count assignments on the JVM, $full full plans, $conflicts pick conflicts")
}

private fun jointExamples(file: File) {
    val basic = IntArray(10) { if (it == 9) 1 else 0 }
    val offers = IntArray(100) { i -> if (i % 11 == 0) 1 else 0 }
    // The last lock must enter via a new drill in the first seat, pushing
    // the ready pick that was there into the tenth seat.
    offers[99] = 0
    offers[9] = 2
    offers[90] = 1
    val ans = joint(10, offers, basic)
    check(ans[0] == 9 && ans[9] == 0)
    val rng = Random(2099)
    file.bufferedWriter().use { out ->
        repeat(512) { sample ->
            val places = rng.nextInt(1, 6) * 10
            val count = if (sample == 0) 300 else rng.nextInt(0, 59)
            val flags = IntArray(count) { if (it < sample % 11) 1 else 0 }
            val cells = IntArray(count * places) { rng.nextInt(3) }
            val result = joint(places, cells, flags)
            val occupied = result.filter { it >= 0 }
            check(occupied.toSet().size == occupied.size)
            for ((i, name) in result.withIndex()) if (name != -1) check(cells[i * count + name] != 0)
            val body = listOf(cells, flags, result).joinToString("|") { it.joinToString(",") }
            out.appendLine("$places|$body")
        }
    }
    println("512 joint allocations on the JVM")
}
