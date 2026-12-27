@file:OptIn(kotlin.js.ExperimentalJsExport::class)

import kotlin.js.JsExport

@JsExport
fun solveSeries(
    games: Int,
    ready: IntArray,
    practice: IntArray,
    status: IntArray,
    allowPractice: Boolean
): IntArray = Ledger(games, ready, practice, status).fit(allowPractice).wire()


@JsExport
fun solveJoint(places: Int, choices: IntArray, required: IntArray): IntArray =
    joint(places, choices, required)
