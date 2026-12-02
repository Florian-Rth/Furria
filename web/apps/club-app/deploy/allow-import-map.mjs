import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const [htmlPath, headersPath, outputPath] = process.argv.slice(2);

const IMPORT_MAP = /<script type="importmap">([\s\S]*?)<\/script>/g;
const SCRIPT_SOURCES = "script-src 'self'";

const importMaps = [...readFileSync(htmlPath, 'utf8').matchAll(IMPORT_MAP)];
if (importMaps.length !== 1) {
  throw new Error(`Expected exactly one import map in ${htmlPath}, found ${importMaps.length}.`);
}

const headers = readFileSync(headersPath, 'utf8');
if (headers.split(SCRIPT_SOURCES).length !== 2) {
  throw new Error(`Expected exactly one "${SCRIPT_SOURCES}" in ${headersPath}.`);
}

const digest = createHash('sha256').update(importMaps[0][1], 'utf8').digest('base64');

writeFileSync(outputPath, headers.replace(SCRIPT_SOURCES, `${SCRIPT_SOURCES} 'sha256-${digest}'`));
