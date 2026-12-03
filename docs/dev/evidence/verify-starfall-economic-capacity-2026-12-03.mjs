import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const stem = "starfall-regional-economic-capacity-audit-2026-12-03";
const raw = readFileSync(resolve(here, stem + ".json"), "utf8").replace(/\r\n/g, "\n");
const audit = JSON.parse(raw);
const git = (...args) => execFileSync("git", args, { cwd: root, maxBuffer: 32 * 1024 * 1024 });
const sha = (spec) => git("rev-parse", spec).toString().trim();
const readBlob = (key) => git("cat-file", "blob", audit.sources[key].blob);
const cache = new Map();

function json(key) {
  if (!cache.has(key)) {
    cache.set(key, JSON.parse(readBlob(key).toString("utf8").replace(/^\uFEFF/, "")));
  }
  return cache.get(key);
}

function records(key) {
  const rows = json(key).records;
  if (key === "network") {
    return rows.flatMap((row) => [...row.routeRecords, ...row.interPortShipRoutes]);
  }
  return rows;
}

function record(key, id) {
  const matches = records(key).filter((row) => (key === "items" ? row.itemKey : row.id) === id);
  assert.equal(matches.length, 1, key + ":" + id);
  return matches[0];
}

assert.equal(raw, JSON.stringify(audit, null, 2) + "\n", "deterministic JSON formatting");
assert.equal(sha(audit.masterSource), audit.masterSource);
assert.equal(sha(audit.connectorHead), audit.connectorHead);
assert.equal(git("merge-base", audit.masterSource, audit.connectorHead).toString().trim(), audit.masterSource);
assert.deepEqual(
  git("rev-list", "--reverse", audit.masterSource + ".." + audit.connectorHead).toString().trim().split(/\r?\n/),
  audit.connectorCommits
);

for (const [alias, source] of Object.entries(audit.sources)) {
  const expectedCommit = alias === "connectorPlan" ? audit.connectorHead : audit.masterSource;
  assert.equal(source.commit, expectedCommit);
  assert.equal(sha(source.commit + ":" + source.path), source.blob, alias);
}

assert.equal(new Set(audit.relationships.map((row) => row.id)).size, audit.relationships.length);
let joins = 0;
for (const row of audit.relationships) {
  assert.ok(Object.hasOwn(audit.statusDefinitions, row.status), row.id);
  assert.ok(row.refs.length || row.sourceAliases?.length, row.id);
  for (const alias of row.sourceAliases ?? []) {
    assert.ok(Object.hasOwn(audit.sources, alias), alias);
  }
  for (const ref of row.refs) {
    const [key, id] = ref.split(":");
    record(key, id);
    joins++;
  }
}
for (const witness of audit.absences) {
  const found = records(witness.source).filter((row) => witness.pattern
    ? new RegExp(witness.pattern).test(row[witness.field])
    : witness.values.includes(row[witness.field]));
  assert.deepEqual(found.map((row) => row.id), [], "absence: " + witness.source);
}

for (const { id, residents } of audit.settlements) {
  assert.equal(record("settlements", id).populationTotal, residents);
}
assert.equal(audit.settlements.reduce((sum, row) => sum + row.residents, 0), 44430);

for (const work of audit.occupationCoverage) {
  assert.equal(work.starfallStaff, null, work.occupation);
  if (work.workplaceId) {
    const jobs = record("workplaces", work.workplaceId).workforceProfile.jobs;
    assert.ok(jobs.some((job) => job.jobId === work.jobId && job.role === work.role), work.jobId);
  }
}

const empty = (value) => value && typeof value === "object" && Object.keys(value).length === 0;
for (const witness of audit.chainWitnesses) {
  const chain = record("chains", witness.id);
  for (const key of ["stages", "primaryOutput", "byProducts"]) assert.deepEqual(witness[key], chain[key], witness.id);
  assert.equal(witness.primarySkillId, chain.recipeProfile?.primarySkillId ?? null);
  assert.equal(witness.activeWorkerHours, null);
  assert.equal(witness.elapsedStationHours, null);
  for (const stage of witness.stages) record(stage.startsWith("extract.") ? "extraction" : "workplaces", stage);
  for (const step of witness.steps) {
    const source = chain.recipeProfile.processingSteps.find((candidate) => candidate.id === step.id);
    assert.ok(source, step.id);
    for (const [key, value] of Object.entries(step)) assert.deepEqual(value, source[key] ?? null, step.id);
  }
}
for (const witness of audit.workplaceWitnesses) {
  const workplace = record("workplaces", witness.id);
  assert.ok(empty(workplace.workforceProfile.maxConcurrentWorkers));
  assert.ok(empty(workplace.ioProfile.workCycleHours));
  assert.equal(witness.maxConcurrentWorkers, null);
  assert.equal(witness.workCycleHours, null);
  assert.equal(witness.localStationCount, null);
  assert.equal(witness.efficiencyProfilePresent, Boolean(workplace.efficiencyProfile));
  assert.deepEqual(witness.tierLabels, workplace.progressionProfile?.tiers.map((tier) => tier.tierLabel) ?? []);
  for (const direction of ["inputs", "outputs"]) {
    for (const row of witness[direction]) {
      assert.ok(workplace.ioProfile[direction].some((source) =>
        source.itemKey === row.itemKey && source.unit === row.unit &&
        (empty(source.quantityPerCycle) ? null : source.quantityPerCycle) === row.quantityPerCycle
      ), witness.id + " " + row.itemKey);
    }
  }
  for (const job of witness.relevantJobs) {
    const source = workplace.workforceProfile.jobs.find((row) => row.jobId === job.jobId);
    assert.equal(job.role, source.role);
    assert.deepEqual(job.requiredToolTags, source.toolRequirements.requiredToolTags);
    assert.equal(job.missingToolMode, source.toolRequirements.missingToolPenalty.mode);
  }
}
const workplaces = records("workplaces");
const jobs = workplaces.flatMap((row) => row.workforceProfile.jobs);
const ioRows = workplaces.flatMap((row) => [...row.ioProfile.inputs, ...row.ioProfile.outputs]);
assert.deepEqual(audit.counts, {
  productionChains: records("chains").length,
  workplaces: workplaces.length,
  jobEntries: jobs.length,
  plannedRecipes: records("recipes").filter((row) => row.status === "planned").length,
  plannedResources: records("resources").filter((row) => row.status === "planned").length,
  plannedCommodities: records("commodities").filter((row) => row.status === "planned").length,
  tierProfiles: workplaces.filter((row) => row.tierProfile).length,
  efficiencyProfiles: workplaces.filter((row) => row.efficiencyProfile).length,
  progressionProfiles: workplaces.filter((row) => row.progressionProfile).length,
  upgradeProfiles: workplaces.filter((row) => row.upgradesProfile).length,
  workplaceWorkerCapsEmpty: workplaces.filter((row) => empty(row.workforceProfile.maxConcurrentWorkers)).length,
  workplaceCycleHoursEmpty: workplaces.filter((row) => empty(row.ioProfile.workCycleHours)).length,
  jobRatesEmpty: jobs.filter((job) => empty(job.baseOutputPerWorker)).length,
  jobRequiredTierEmpty: jobs.filter((job) => empty(job.requiredTier)).length,
  jobLimitsEmpty: jobs.filter((job) => empty(job.maxWorkers)).length,
  jobDiminishingStartsEmpty: jobs.filter((job) => empty(job.diminishingStartsAt)).length,
  jobDiminishingFactorsEmpty: jobs.filter((job) => empty(job.diminishingFactor)).length,
  ioQuantitiesNumeric: ioRows.filter((row) => Number.isFinite(row.quantityPerCycle)).length,
  ioQuantitiesEmpty: ioRows.filter((row) => empty(row.quantityPerCycle)).length
});

for (const witness of audit.plannedRecipeWitnesses) {
  const source = record("recipes", witness.id);
  for (const key of Object.keys(witness)) assert.deepEqual(witness[key], source[key], witness.id + " " + key);
  assert.equal(source.status, "planned");
  for (const row of [...source.inputs, ...source.outputs]) record("items", row.itemKey);
  for (const id of source.requiredWorkplaceIds) record("workplaces", id);
  for (const id of source.requiredToolItemKeys) record("items", id);
  for (const req of source.skillRequirements) record("skills", req.skillId);
}
for (const witness of audit.marketWitnesses) {
  record("items", witness.itemKey);
  const source = record("values", witness.id);
  assert.equal(witness.itemKey, source.itemKey);
  assert.equal(witness.baseValueCp, source.baseValue);
  assert.equal(witness.valueUnit, source.valueUnit);
}
for (const witness of audit.routeWitnesses) {
  const route = record("network", witness.id);
  assert.equal(witness.from, route.fromSettlementId);
  assert.equal(witness.to, route.toSettlementId);
  assert.equal(witness.distanceMiles, route.distanceMiles);
  assert.equal(witness.expectedDays, route.travelTimeEstimates[0].expectedDays);
  assert.equal(witness.varianceDays, route.travelTimeEstimates[0].varianceDays);
}
const map = records("map")[0];
assert.deepEqual(audit.rasterDimensions.mapReferencePx, [map.referenceImageWidthPx, map.referenceImageHeightPx]);
for (const [source, dimensions] of [["biomeRaster", "biomePx"], ["elevationRaster", "elevationPx"]]) {
  const png = readBlob(source);
  assert.equal(png.subarray(12, 16).toString(), "IHDR");
  assert.deepEqual(audit.rasterDimensions[dimensions], [png.readUInt32BE(16), png.readUInt32BE(20)]);
}

for (const row of audit.capacity.cooperScenarios) {
  const active = row.qualified * audit.capacity.paidHoursPerWorker * row.productiveFraction;
  const free = active - row.maintenanceAndSupervisionHours - row.bookedRepairHours;
  const qualified = Math.floor(free / row.qualifiedHoursPerCask);
  const support = Math.floor(row.supportHours / row.supportHoursPerCask);
  const station = Math.floor(row.stationHours / row.stationHoursPerCask);
  const { materialSets: material, logisticsUnits: logistics } = row;
  const capacity = Math.min(qualified, support, station, material, logistics);
  assert.equal(row.activeHours, active, row.id);
  assert.ok(free >= 0, row.id);
  assert.equal(row.freeHours, free, row.id);
  assert.deepEqual(row.ceilings, { qualified, support, station, material, logistics }, row.id);
  assert.equal(row.capacity, capacity, row.id);
  assert.equal(row.served, Math.min(row.demand, capacity), row.id);
  assert.equal(row.unfilled, row.demand - row.served, row.id);
}
const scribe = audit.capacity.scribe;
const scribeCapacity = (convoyHours) => Math.min(
  Math.floor((scribe.qualifiedHours - scribe.priorCommitments - convoyHours) / scribe.certifiedHoursPerCommission),
  Math.floor(scribe.supportHours / scribe.copyHoursPerCommission)
);
assert.equal(scribe.baselineCapacity, scribeCapacity(0));
assert.equal(scribe.convoyCapacity, scribeCapacity(scribe.convoyExtraHours));
const grain = audit.capacity.grain;
const grainUnfilled = (arrival) => grain.requestBundleEquivalents - Math.min(
  grain.requestBundleEquivalents, grain.bakeryBundleEquivalentCeiling, grain.openingUsableBundleEquivalents + arrival
);
assert.equal(grain.onTimeUnfilled, grainUnfilled(grain.onTimeArrivalBundleEquivalents));
assert.equal(grain.interruptedUnfilled, grainUnfilled(grain.interruptedArrivalBundleEquivalents));

const activeFiles = ["prompt", "handoff", "output", "register"];
for (const key of activeFiles) {
  const original = readBlob(key).toString("utf8").replace(/\r\n/g, "\n");
  const current = readFileSync(resolve(root, audit.sources[key].path), "utf8").replace(/\r\n/g, "\n");
  let position = 0;
  for (const line of original.split("\n")) {
    const index = current.indexOf(line + "\n", position);
    if (line === "") continue;
    assert.ok(index >= 0, key + " lost original line " + line.substring(0, 80));
    position = index + line.length + 1;
  }
  if (key === "prompt" || key === "handoff") {
    assert.equal(current.split("\n")[0], original.split("\n")[0], key + " active route");
  }
}

const report = readFileSync(resolve(here, stem + ".md"), "utf8");
for (const match of report.matchAll(/\]\(([^#)]+)(?:#[^)]+)?\)/g)) {
  assert.ok(existsSync(resolve(here, match[1])), "report link: " + match[1]);
}
console.log(
  "Starfall audit verified: " + Object.keys(audit.sources).length + " source blobs; " +
  joins + " canonical joins; " + audit.absences.length + " scoped absences; " +
  audit.chainWitnesses.length + " chain witnesses; " + audit.occupationCoverage.length + " occupation rows; " +
  (audit.capacity.cooperScenarios.length + 4) +
  " scenario cases; baseline coordination retained."
);
