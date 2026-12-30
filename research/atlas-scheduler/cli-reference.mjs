import { readFileSync } from "node:fs";
const input = JSON.parse(readFileSync(0,"utf8"));
const output = {dueIds: input.jobs.filter(j=>j.status==="scheduled"&&j.dueAt<=input.now).map(j=>j.id)};
process.stdout.write(JSON.stringify(output));
