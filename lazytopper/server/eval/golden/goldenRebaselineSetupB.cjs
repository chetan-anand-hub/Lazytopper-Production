#!/usr/bin/env node
'use strict';
// goldenRebaselineSetupB.cjs — (re)generate the g-setup-b-1 part of runs/<id>/rebaseline.json. ZERO model calls.
// GRADER-SETUP-B-1 (owner rulings 12 Dec 2026, option B): the stored replies were written under the previous prompt, so a replay
// shows only the server half of the change (lib/rebaselineClasses.cjs setupbViolations). A copy of goldenRebaselineMissingType.cjs
// with the g-setup-b-1 rules; it only ADDS that change. An entry that already exists keeps its `from` and its other blocks: its
// `to` moves to today's digest, `setupb: { base, delta }` records the change ON TOP of the previous `to`, and `setupb.prevClass`
// keeps its class unchanged (golden.test §11b peels the setupb delta first, then checks the entry as before).
//
//   NODE_PATH=<this checkout>/lazytopper/node_modules node server/eval/golden/goldenRebaselineSetupB.cjs \
//       --base <copy of the previous head>/lazytopper/server [--run <runId>] [--write]

const fs = require('fs');
const path = require('path');
const { diffBodies, setupbViolations, SETUPB_CLASS } = require('./lib/rebaselineClasses.cjs');

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const HEAD_SERVER = path.join(__dirname, '..', '..');

function load(serverDir) {
  const g = path.join(serverDir, 'eval', 'golden');
  return { replay: require(path.join(g, 'lib', 'replay.cjs')), planner: require(path.join(g, 'lib', 'planner.cjs')) };
}

async function main() {
  const baseDir = arg('--base');
  if (!baseDir) { process.stderr.write('usage: --base <trunk copy>/lazytopper/server [--run <runId>] [--write]\n'); process.exit(2); }
  const floor = JSON.parse(fs.readFileSync(path.join(__dirname, 'floor.json'), 'utf8'));
  const runId = arg('--run', floor.runId);
  const runDir = path.join(__dirname, 'runs', runId);
  const a = load(path.resolve(baseDir));
  const b = load(HEAD_SERVER);
  const planA = Object.fromEntries(a.planner.buildPlan({ includeDetect: true }).map((j) => [j.jobKey, j]));
  const planB = Object.fromEntries(b.planner.buildPlan({ includeDetect: true }).map((j) => [j.jobKey, j]));
  const R = b.replay.loadRun(runDir);
  const rbFile = path.join(runDir, 'rebaseline.json');
  const rb = JSON.parse(fs.readFileSync(rbFile, 'utf8'));
  const quiet = { warn: console.warn, error: console.error };
  console.warn = () => {}; console.error = () => {};
  const bad = [];
  const changed = [];
  try {
    for (const run of Object.keys(R.runs)) {
      for (const rec of R.runs[run]) {
        const key = 'run' + run + ':' + rec.jobKey;
        const cfg = { config: R.manifest && R.manifest.config };
        const ra = await a.replay.replayJob(planA[rec.jobKey], rec, cfg);
        const rh = await b.replay.replayJob(planB[rec.jobKey], rec, cfg);
        const baseDigest = b.planner.digest(ra.body);
        const headDigest = b.planner.digest(rh.body);
        if (baseDigest === headDigest) continue;
        const delta = diffBodies(ra.body, rh.body);
        const v = setupbViolations(delta, rh.body);
        if (v.length) { bad.push(key + ': ' + v.join('; ')); continue; }
        const entry = rb.entries[key] || null;
        if (entry) {
          if (entry.setupb) { entry.to = headDigest; entry.setupb = { ...entry.setupb, base: baseDigest, delta }; }
          else {
            if (entry.to !== baseDigest) { bad.push(key + ': its entry no longer matches the base body'); continue; }
            // the class label stays the previous one (§11b checks it on the peeled body); the setupb block marks the addition
            entry.to = headDigest; entry.setupb = { base: baseDigest, delta };
          }
        } else {
          if (rec.bodyDigest !== baseDigest) { bad.push(key + ': the stored body is not the base body'); continue; }
          rb.entries[key] = { from: rec.bodyDigest, to: headDigest, class: SETUPB_CLASS, setupb: { base: baseDigest, delta } };
        }
        changed.push(key);
      }
    }
  } finally { console.warn = quiet.warn; console.error = quiet.error; }
  process.stdout.write(JSON.stringify({ runId, changed, bad }, null, 1) + '\n');
  if (bad.length) process.exit(1);
  if (argv.includes('--write')) {
    rb.setupb = { pr: 'GRADER-SETUP-B-1 (owner rulings 2026-12-12, option B)', generator: 'server/eval/golden/goldenRebaselineSetupB.cjs', count: Object.values(rb.entries).filter((e) => e.setupb).length,
      about: 'g-setup-b-1: the SERVER half of the 12 Dec 2026 rulings on replies written under the previous prompt — a correction beside a step that ends correct is dropped (B4); a ✓ whose comment says wrong is downgraded (B4); an unexplained wrong final answer earns 0 on its step (B5). Marks only go down (lib/rebaselineClasses.cjs setupbViolations).' };
    fs.writeFileSync(rbFile, JSON.stringify(rb, null, 1) + '\n');
    process.stdout.write('written ' + rbFile + '\n');
  }
}

main().catch((e) => { process.stderr.write(String(e.stack || e) + '\n'); process.exit(1); });
