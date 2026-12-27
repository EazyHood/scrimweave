/*
 * Scrimweave, MIT. Five positions per game, one use per name in the series.
 * Input order is a stable tie-breaker. Scores here never represent strength.
 */
const val ROLES = 5
const val FULL = (1 shl ROLES) - 1
const val OPEN = 0
const val PICKED = 1
const val BANNED = 2
const val OUT = 3
const val SEALED = 0
const val SHORT = 1
const val TIGHT = 2
const val LOCKS = 3

private const val GROUPS = 2 * ROLES

class Ledger(
    val games: Int,
    val ready: IntArray,
    val practice: IntArray,
    val status: IntArray
) {
    init {
        require(games in 1..5)
        require(ready.size <= 300 && ready.size == practice.size && practice.size == status.size)
        require(ready.all { it in 0..FULL } && practice.all { it in 0..FULL })
        require(status.all { it in OPEN..OUT } && status.count { it == PICKED } <= ROLES)
    }

    val size = ready.size
    val places = games * ROLES
    val locks = status.indices.filter { status[it] == PICKED }

    // A neighbor group is one role today, or all its interchangeable future slots.
    fun neighbors(i: Int, includePractice: Boolean): Int {
        val positions = if (includePractice) ready[i] or practice[i] else ready[i]
        val future = if (games > 1) positions shl ROLES else 0
        return when (status[i]) {
            PICKED -> positions
            BANNED -> future
            OUT -> 0
            else -> positions or future
        }
    }

    fun fit(includePractice: Boolean): Fit {
        val edges = IntArray(size) { neighbors(it, includePractice) }
        val result = arrange(edges)
        val missing = locks.count { it !in result }
        val extra = result.indices.count { s ->
            result[s] >= 0 && (ready[result[s]] and (1 shl (s % ROLES))) == 0
        }
        val count = result.count { it >= 0 }
        val proof = if (missing > 0) lockConflict(edges) else bottleneck(edges)
        check(
            if (missing > 0) proof.demand - proof.supply == missing
            else maxOf(0, proof.demand - proof.supply) == places - count
        )
        return Fit(result, count, extra, missing, proof)
    }

    /*
     * Rectangular minimum-cost assignment. Each position gets a distinct name or
     * one of its side's empty columns. The radix exceeds the number of places,
     * so matching all existing picks comes first, filling slots second, and
     * minimizing the number of rehearsal edges third. Lower cost is better.
     */
    private fun arrange(edges: IntArray): IntArray {
        val n = places
        val m = size + n
        val base = n + 1
        val locked = base * base
        val unavailable = base * base * base
        val cost = Array(n) { s ->
            val position = 1 shl (s % ROLES)
            val group = if (s < ROLES) position else position shl ROLES
            IntArray(m) { i ->
                when {
                    i >= size -> base
                    edges[i] and group == 0 -> unavailable
                    else -> {
                        val drill = if (ready[i] and position != 0) 0 else 1
                        if (status[i] == PICKED) drill - locked else drill
                    }
                }
            }
        }
        return assign(cost, size, unavailable)
    }

    // An existing current pick can only be placed this game. Find a conflicting
    // set of forced names even when the ordinary position matching looks full.
    private fun lockConflict(edges: IntArray): Proof {
        var best = Proof()
        for (set in 1 until (1 shl locks.size)) {
            val names = locks.filterIndexed { i, _ -> (set and (1 shl i)) != 0 }
            val roles = names.fold(0) { a, i -> a or edges[i] }
            val count = roles.countOneBits()
            val gap = names.size - count
            if (gap > 0 && (gap > best.demand - best.supply ||
                        (gap == best.demand - best.supply && names.size < best.demand))
            ) {
                best = Proof(LOCKS, roles, names.size, count, 0, names.toIntArray())
            }
        }
        check(best.kind == LOCKS)
        return best
    }

    /*
     * Hall certificate. Once the locks have a matching, an augmenting path
     * preserves their matched status, so a full ordinary matching suffices.
     * For any chosen groups S, all interchangeable copies only strengthen a
     * deficit. Count the union by subtracting names contained in its complement.
     */
    private fun bottleneck(edges: IntArray): Proof {
        val width = if (games == 1) ROLES else GROUPS
        val all = (1 shl width) - 1
        val contained = IntArray(all + 1)
        val kept = IntArray(all + 1)
        for (i in edges.indices) {
            contained[edges[i]]++
            if (status[i] == PICKED) kept[edges[i]]++
        }
        for (b in 0 until width) {
            val flag = 1 shl b
            for (s in 1..all) if (s and flag != 0) {
                contained[s] += contained[s xor flag]
                kept[s] += kept[s xor flag]
            }
        }
        var margin = Int.MAX_VALUE
        var chosen = 0
        var demand = 0
        for (s in 1..all) {
            val need = (s and FULL).countOneBits() + (games - 1) * (s shr ROLES).countOneBits()
            val complement = s xor all
            val permanent = locks.size - kept[complement]
            // Losing any number of the *other* names cannot break this set.
            if (permanent >= need) continue
            val slack = size - contained[complement] - need
            if (slack < margin || (slack == margin && need < demand)) {
                chosen = s
                margin = slack
                demand = need
            }
        }
        if (chosen == 0) return Proof()
        val names = edges.indices.filter { edges[it] and chosen != 0 }.toIntArray()
        val loss = maxOf(0, margin + 1)
        val example = names.filter { status[it] != PICKED }.take(loss).toIntArray()
        check(example.size == loss)
        return Proof(if (margin < 0) SHORT else TIGHT, chosen, demand, names.size, loss, names, example)
    }
}

class Proof(
    val kind: Int = SEALED,
    val groups: Int = 0,
    val demand: Int = 0,
    val supply: Int = 0,
    val loss: Int = 0,
    val names: IntArray = intArrayOf(),
    val exposure: IntArray = intArrayOf()
)

class Fit(
    val slots: IntArray,
    val filled: Int,
    val drills: Int,
    val missingLocks: Int,
    val proof: Proof
) {
    val complete get() = filled == slots.size && missingLocks == 0

    // Only indices cross the JS boundary. No coach-entered string is evaluated.
    fun wire(): IntArray = intArrayOf(
        filled, drills, missingLocks, proof.kind, proof.groups,
        proof.demand, proof.supply, proof.loss, proof.names.size
    ) + slots + proof.names + proof.exposure
}

// A joint rehearsal has up to 50 seats. Each column represents one global
// name, regardless of which teams entered it or how many roles it can play.
// Rows are positions. A 0 forbids a pairing, 1 is ready, 2 adds a drill.
fun joint(places: Int, choices: IntArray, required: IntArray): IntArray {
    val size = required.size
    require(places in 10..50 && places % 10 == 0)
    require(size <= 300 && required.all { it in 0..1 } && required.sum() <= 10)
    require(choices.size == places * size && choices.all { it in 0..2 })
    val base = places + 1
    val locked = base * base
    val unavailable = locked * base
    val matrix = Array(places) { seat ->
        IntArray(size + places) { card ->
            when {
                card >= size -> base
                choices[seat * size + card] == 0 -> unavailable
                else -> choices[seat * size + card] - 1 - locked * required[card]
            }
        }
    }
    return assign(matrix, size, unavailable)
}

private fun assign(cost: Array<IntArray>, size: Int, unavailable: Int): IntArray {
    val n = cost.size
    val m = size + n
    // 1-based indices, with column 0 the temporary root of each augmenting tree.
    val u = IntArray(n + 1)
    val v = IntArray(m + 1)
    val at = IntArray(m + 1)
    val via = IntArray(m + 1)
    for (i in 1..n) {
        at[0] = i
        var j = 0
        val slack = IntArray(m + 1) { 1_000_000 }
        val seen = BooleanArray(m + 1)
        do {
            seen[j] = true
            val row = at[j]
            var step = 1_000_000
            var next = 0
            for (k in 1..m) {
                if (seen[k]) continue
                val w = cost[row - 1][k - 1] - u[row] - v[k]
                if (w < slack[k]) {
                    slack[k] = w
                    via[k] = j
                }
                if (slack[k] < step) {
                    step = slack[k]
                    next = k
                }
            }
            for (k in 0..m) {
                if (seen[k]) {
                    u[at[k]] += step
                    v[k] -= step
                } else {
                    slack[k] -= step
                }
            }
            j = next
        } while (at[j] != 0)
        do {
            val prev = via[j]
            at[j] = at[prev]
            j = prev
        } while (j != 0)
    }
    val answer = IntArray(n) { -1 }
    for (k in 1..size) if (at[k] != 0) {
        check(cost[at[k] - 1][k - 1] < unavailable)
        answer[at[k] - 1] = k - 1
    }
    return answer
}
