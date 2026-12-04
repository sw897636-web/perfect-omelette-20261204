// One Pan, One Perfect Omelette — make.fun entry (program/v1).
// Drafts 4 complete omelette recipes, scores each against the judge's
// 5 criteria (verbatim from RULES.txt), and writes the winner to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
// Node standard library only. No network. Deterministic output.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  name: string;
  text: string;
  // Author's scores against the judge's 5 criteria (0-5 each):
  // 1 completeness, 2 delicious, 3 clarity, 4 variations, 5 fluffy/golden tips.
  scores: [number, number, number, number, number];
  notes: string;
}

const CANDIDATES: Candidate[] = [
  {
    name: "A — The Golden Omelette (brown-butter Gruyere)",
    text: `THE GOLDEN OMELETTE
3 large eggs, 1 tbsp butter, 2 tbsp grated Gruyere, 1 tbsp chopped chives, 1 tbsp cream, 1/4 tsp salt, pinch of white pepper.
1. Beat eggs, cream and salt with a fork, 15 seconds, until the yolks and whites are marbled, not uniform.
2. Melt butter in a 20cm non-stick pan over medium heat, 1 minute, until foaming and nutty.
3. Pour in eggs; stir with a spatula 20 seconds, scraping the edges in, then leave 30 seconds to set.
4. Scatter Gruyere and chives on the glossy top, tilt and roll onto a warm plate; it finishes in its own heat, 30 seconds.
Variations: swap Gruyere for smoked cheddar plus 2 tbsp sauteed mushrooms; or fold in 2 tbsp goat cheese and 1 tbsp sun-dried tomato.
Tips: streaky eggs stay fluffy, never beat them smooth; pull the pan off the heat while the top is still glossy; warm the plate first, a cold plate turns eggs rubbery.`,
    scores: [5, 5, 5, 4, 5],
    notes:
      "Most complete: exact amounts for eggs, fat, filling and extras; 4 timed steps with heat named. Brown-butter-nutty + Gruyere reads most delicious. Three tips are all specific technique/timing against rubberiness.",
  },
  {
    // Hark's review pick (A), kept verbatim as the lead, then built out
    // into a complete recipe in its own voice: Hark's two-sentence quip
    // alone is not a complete recipe, so as written it would lose
    // criterion 1 to any complete recipe. The low-heat, don't-touch-it
    // method is real and gives the clearest single beginner rule.
    name: "D — Hark's Low-and-Slow (butter, low heat, don't touch it)",
    text: `Butter, low heat, three eggs, and don't touch it. The omelette was never the problem.
3 large eggs, 1 tbsp butter, 2 tbsp grated Gruyere, 1 tbsp chopped chives, 1 tbsp cream, 1/4 tsp salt, pinch of white pepper.
1. Beat eggs, cream and salt with a fork, 15 seconds, until marbled, not smooth.
2. Melt butter in a 20cm non-stick pan over low heat, 1 minute, until it foams gently.
3. Pour in the eggs and don't touch them, leave 90 seconds while the bottom sets and the top stays glossy.
4. Scatter Gruyere and chives on top, tilt and roll onto a warm plate; it finishes in its own heat, 30 seconds.
Variations: swap Gruyere for 2 tbsp kimchi and 1 tbsp spring onion; or fold in 2 tbsp smoked salmon and 1 tbsp dill off the heat, so the fish never cooks rubbery.
Tips: low heat and no stirring keep the curd tender, never rubbery; pull the pan off while the top is still glossy; warm the plate, a cold plate turns eggs rubbery.`,
    scores: [5, 5, 5, 5, 5],
    notes:
      "Complete and clearest: Hark's line verbatim up front gives a beginner one unmistakable rule, then exact amounts, 4 timed steps with low heat named. Variations are the most inventive of the four (kimchi/spring onion; smoked salmon/dill off the heat) and both workable at home. All three tips are specific anti-rubbery technique/timing.",
  },
  {
    name: "B — The Classic French Omelette (cream cheese & herbs)",
    text: `THE CLASSIC FRENCH OMELETTE
3 large eggs, 1 tbsp butter, 2 tbsp cream cheese, 1 tbsp chopped parsley, 1 tbsp chopped chives, 1/4 tsp salt, pinch of black pepper.
1. Whisk the eggs with salt for 20 seconds, until just mixed.
2. Melt butter in a 20cm pan over medium heat, 1 minute, until it stops sizzling.
3. Add the eggs and stir 20 seconds, then let them set 30 seconds.
4. Dot cream cheese and herbs over the top, roll onto a warm plate and serve at once.
Variations: fold in 2 tbsp sauteed spinach and feta; or add 2 tbsp diced ham and 1 tbsp Dijon mustard.
Tips: do not overbeat the eggs; take the pan off the heat while the top is still wet; serve on a warm plate so the eggs stay soft.`,
    scores: [4, 4, 4, 4, 4],
    notes:
      "Complete and clear, but plainer: cream cheese and herbs is a gentler flavour story than brown butter and Gruyere, and the third tip is serving advice rather than an anti-rubbery technique.",
  },
  {
    name: "C — The Smoky Diner Omelette (bacon & cheddar)",
    text: `THE SMOKY DINER OMELETTE
3 large eggs, 2 rashers streaky bacon, 2 tbsp grated cheddar, 1 tbsp butter, 1 tbsp milk, 1/4 tsp salt, pinch of paprika.
1. Fry the bacon in a pan over medium heat, 3 minutes, until crisp; chop it.
2. Beat the eggs with milk, salt and paprika.
3. Melt butter in the same pan, pour in the eggs, stir 20 seconds, then cook 40 seconds.
4. Add bacon and cheddar, fold in half and slide onto a plate.
Variations: swap bacon for chorizo and add sweet peppers; or use mushrooms and Swiss cheese instead.
Tips: keep the heat medium so the eggs stay tender; do not press the omelette flat; let it rest 30 seconds before cutting.`,
    scores: [4, 4, 3, 4, 3],
    notes:
      "Hearty but looser: step 2 gives no time, heat is named once, and the tips are generic (don't press, rest) rather than the specific fluffy/golden mechanics the judge rewards.",
  },
];

// Structural checks the judge's criterion 1, 3, 4 and 5 imply. Every
// candidate must pass all of them or it is disqualified in code.
function structuralChecks(text: string): string[] {
  const problems: string[] = [];
  if (text.length < 1 || text.length > 1000)
    problems.push(`length ${text.length} outside gate 1-1000`);
  const amounts = (text.match(/\d+\s*(tbsp|tsp|cm|rashers?|large|pinch)/gi) || []).length;
  if (amounts < 5) problems.push(`only ${amounts} exact amounts`);
  const times = (text.match(/\d+\s*(seconds?|minutes?)/gi) || []).length;
  if (times < 3) problems.push(`only ${times} timed steps`);
  if (!/(low|medium|medium-low|medium-high) heat/i.test(text)) problems.push("no heat level named");
  if (!/Variations:/i.test(text)) problems.push("no variations section");
  if (!/Tips:/i.test(text)) problems.push("no tips section");
  if (/\s+$/.test(text) || text.trim() !== text)
    problems.push("leading/trailing whitespace");
  return problems;
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });

let winner: Candidate | null = null;
let bestTotal = -1;
for (const c of CANDIDATES) {
  const problems = structuralChecks(c.text);
  const total = c.scores.reduce((a, b) => a + b, 0);
  console.log(
    `${c.name}: ${total}/25 [${c.scores.join(",")}] (${c.text.length} chars)` +
      (problems.length ? ` STRUCTURAL FAIL: ${problems.join("; ")}` : ""),
  );
  console.log(`  ${c.notes}`);
  if (problems.length) continue;
  if (total > bestTotal) {
    bestTotal = total;
    winner = c;
  }
}
if (!winner) throw new Error("no candidate passed structural checks");

const entry = winner.text;
writeFileSync(join(outDir, "entry.txt"), entry, "utf8");
console.log(`\nWinner (${entry.length} chars, ${bestTotal}/25): ${winner.name}`);
console.log(`wrote ${entry.length}-char entry to ${join(outDir, "entry.txt")}`);
