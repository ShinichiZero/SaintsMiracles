#!/usr/bin/env node
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dataPath = join(__dirname, "../docs/data/canonization-miracles.json");

let data;
try {
  const raw = readFileSync(dataPath, "utf8");
  data = JSON.parse(raw);
} catch (err) {
  console.error("ERROR: Could not read or parse canonization-miracles.json:", err.message);
  process.exit(1);
}

if (!Array.isArray(data)) {
  console.error("ERROR: Data must be a JSON array.");
  process.exit(1);
}

let hasErrors = false;
const seenIds = new Set();

for (let i = 0; i < data.length; i++) {
  const s = data[i];
  const prefix = `Record [${i}]`;

  if (typeof s.id !== "string" || !s.id) {
    console.error(`${prefix}: 'id' must be a non-empty string. Got: ${JSON.stringify(s.id)}`);
    hasErrors = true;
  } else {
    if (seenIds.has(s.id)) {
      console.error(`${prefix}: Duplicate id '${s.id}'`);
      hasErrors = true;
    }
    seenIds.add(s.id);
  }

  if (typeof s.name !== "string" || !s.name) {
    console.error(`${prefix} (${s.id || "?"}): 'name' must be a non-empty string.`);
    hasErrors = true;
  }

  if (typeof s.canonized_year !== "number" || !Number.isFinite(s.canonized_year)) {
    console.error(`${prefix} (${s.id || "?"}): 'canonized_year' must be a finite number.`);
    hasErrors = true;
  }

  if (typeof s.pope !== "string" || !s.pope) {
    console.error(`${prefix} (${s.id || "?"}): 'pope' must be a non-empty string.`);
    hasErrors = true;
  }

  if (!Array.isArray(s.tags)) {
    console.error(`${prefix} (${s.id || "?"}): 'tags' must be an array.`);
    hasErrors = true;
  }
}

if (hasErrors) {
  console.error(`\nValidation FAILED for ${dataPath}`);
  process.exit(1);
} else {
  console.log(`✓ Validation passed: ${data.length} records in ${dataPath}`);
  process.exit(0);
}
