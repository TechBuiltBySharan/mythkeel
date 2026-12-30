import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { due } from './scheduler.ts';

const fixtures = JSON.parse(readFileSync(new URL('./cases.json', import.meta.url), 'utf8'));
const statuses = ['scheduled','sending','delivered','failed','dropped'];
let seed = 0x20261230;
function next() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed; }
for (const size of [100, 1000, 10000]) {
  const jobs = [];
  for (let i=0;i<size;i++) {
    jobs.push({ id: 'wh_'+i, dueAt:next()%100000, status:statuses[next()%statuses.length] });
  }
  for (const now of [0, 15000, 50000, 100000]) {
    const input={now,jobs};
    const expect = [];
    for(const j of jobs) if(j.status==='scheduled'&&j.dueAt<=now) expect.push(j.id);
    fixtures.push({name:`seeded-${size}-${now}`,input,expect});
  }
}
const binary = process.argv[2];
if (!binary) throw new Error('Usage: node --experimental-strip-types parity.mjs /absolute/path/to/compiled-blood-selector');
for (const fixture of fixtures) {
  const expected={dueIds:fixture.expect};
  assert.deepEqual(due(fixture.input),expected,`${fixture.name} TypeScript`);
  const p=spawnSync(binary,[],{input:JSON.stringify(fixture.input),encoding:'utf8',timeout:10000,maxBuffer:4*1024*1024});
  if(p.error) throw p.error;
  assert.equal(p.status,0,`${fixture.name}: ${p.stderr}`);
  assert.deepEqual(JSON.parse(p.stdout),expected,`${fixture.name} Blood`);
}
console.log(`PASS ${fixtures.length} equivalence fixtures; no timing measured`);
