import { readFileSync } from "node:fs";
export type Status = "scheduled" | "sending" | "delivered" | "failed" | "dropped";
export type Job = { id: string; dueAt: number; status: Status };
export type Input = { now: number; jobs: Job[] };
export type Output = { dueIds: string[] };
export function due(input: Input): Output {
  return {
    dueIds: input.jobs.filter((job) => job.status === "scheduled" && job.dueAt <= input.now).map((job) => job.id),
  };
}
if (process.argv[1]?.endsWith("scheduler.ts")) {
  const input = JSON.parse(readFileSync(0, "utf8")) as Input;
  console.log(JSON.stringify(due(input)));
}
