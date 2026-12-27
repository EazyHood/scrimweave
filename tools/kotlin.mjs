import { execFileSync } from "node:child_process";
import { mkdirSync, existsSync, copyFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const home = process.env.KOTLIN_HOME || (process.env.IDEA_HOME &&
  join(process.env.IDEA_HOME, "plugins", "Kotlin", "kotlinc"));
if (!home || !existsSync(join(home, "lib/kotlin-stdlib-js.klib"))) {
  throw new Error("Set IDEA_HOME to your IntelliJ IDEA installation or set KOTLIN_HOME to its plugins/Kotlin/kotlinc folder.");
}
const paths = { gen: resolve("src/core"), work: resolve(".build"), ir: resolve(".build/ir"), esm: resolve(".build/esm") };
for (const path of Object.values(paths)) mkdirSync(path, {recursive:true});
const kotlin = (target,...args) => execFileSync("java", [
  "-Xmx1250m","-Dfile.encoding=UTF-8","-Dkotlin.home="+home,
  "-cp",join(home,"lib","*"), `org.jetbrains.kotlin.cli.${target.toLowerCase()}.K2${target}Compiler`,
  "-Werror",...args
],{stdio:"inherit",windowsHide:true});
const version = join(home,"build.txt");
if (existsSync(version)) console.log("Kotlin",readFileSync(version,"utf8").trim());
const lib = join(home, "lib/kotlin-stdlib-js.klib");
const file = join(paths.work,"checks.jar");
kotlin("JVM","loom/Reserve.kt","test/WeaveChecks.kt","-include-runtime","-d",file);
execFileSync("java",["-jar",file,join(paths.work,"cases.txt")],{stdio:"inherit",windowsHide:true});
const common = ["-libraries",lib,"-ir-output-name","reserve"];
kotlin("JS","loom/Reserve.kt","loom/Browser.kt","-Xir-produce-klib-file",...common,"-ir-output-dir",paths.ir);
kotlin("JS","-Xir-produce-js","-Xir-dce","-Xinclude="+join(paths.ir,"reserve.klib"),
  "-target","es2015","-module-kind","es",...common,"-ir-output-dir",paths.esm);
copyFileSync(join(paths.esm,"reserve.mjs"),join(paths.gen,"reserve.mjs"));
