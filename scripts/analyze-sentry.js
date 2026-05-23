#!/usr/bin/env node
/**
 * Parses a raw Sentry stack trace (JSON or plain text) and prints
 * an annotated report: throw site, app frames, and external frames.
 *
 * Usage:
 *   node scripts/analyze-sentry.js <path-to-stack-trace>
 *   echo '<stack>' | node scripts/analyze-sentry.js -
 */

'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const APP_DIRS = ['src', 'lib', 'app', 'routes', 'controllers', 'services', 'middleware'];

function isAppFrame(filename) {
  if (!filename) return false;
  return APP_DIRS.some(dir => filename.includes(`/${dir}/`) || filename.startsWith(`${dir}/`));
}

function parseJsonTrace(raw) {
  const data = JSON.parse(raw);
  const exception = data?.exception?.values?.[0] ?? data;
  const frames = exception?.stacktrace?.frames ?? [];
  return {
    type: exception.type ?? 'Error',
    value: exception.value ?? '',
    frames: frames.reverse(),
  };
}

function parsePlainTrace(raw) {
  const lines = raw.split('\n');
  const frames = [];
  let type = 'Error';
  let value = '';

  for (const line of lines) {
    const headerMatch = line.match(/^([A-Za-z][\w.]*Error[:\w]*):\s*(.*)$/);
    if (headerMatch) {
      type = headerMatch[1];
      value = headerMatch[2];
      continue;
    }
    const nodeMatch = line.match(/^\s+at\s+(.+?)\s+\((.+?):(\d+):(\d+)\)$/);
    if (nodeMatch) {
      frames.push({
        function: nodeMatch[1],
        filename: nodeMatch[2],
        lineno: parseInt(nodeMatch[3], 10),
        colno: parseInt(nodeMatch[4], 10),
      });
      continue;
    }
    const pyMatch = line.match(/^\s+File\s+"(.+?)",\s+line\s+(\d+),\s+in\s+(.+)$/);
    if (pyMatch) {
      frames.push({
        filename: pyMatch[1],
        lineno: parseInt(pyMatch[2], 10),
        function: pyMatch[3],
      });
    }
  }

  return { type, value, frames };
}

function analyze(raw) {
  let parsed;
  try {
    parsed = parseJsonTrace(raw);
  } catch {
    parsed = parsePlainTrace(raw);
  }

  const { type, value, frames } = parsed;

  console.log('\n' + '='.repeat(70));
  console.log(`ERROR TYPE : ${type}`);
  console.log(`MESSAGE    : ${value}`);
  console.log('='.repeat(70));

  if (frames.length === 0) {
    console.log('\nNo stack frames found. Provide a valid Sentry JSON export or plain stack trace.');
    return;
  }

  const throwSite = frames[0];
  console.log('\nTHROW SITE (innermost frame):');
  console.log(`  ${throwSite.filename}:${throwSite.lineno}  ->  ${throwSite.function}`);

  const appFrames = frames.filter(f => isAppFrame(f.filename));
  const externalFrames = frames.filter(f => !isAppFrame(f.filename));

  if (appFrames.length > 0) {
    console.log('\nAPP FRAMES (your code -- investigate these first):');
    for (const f of appFrames) {
      const marker = f === throwSite ? ' <- throw site' : '';
      console.log(`  ${f.filename}:${f.lineno}  ->  ${f.function}${marker}`);
    }
  }

  if (externalFrames.length > 0) {
    console.log('\nEXTERNAL FRAMES (node_modules / stdlib):');
    for (const f of externalFrames) {
      const short = f.filename.replace(/.*node_modules\//, 'node_modules/');
      console.log(`  ${short}:${f.lineno}  ->  ${f.function}`);
    }
  }

  console.log('\nACTION ITEMS:');
  if (appFrames.length > 0) {
    console.log(`  1. Open ${appFrames[0].filename} at line ${appFrames[0].lineno}`);
    console.log('  2. Write a failing test that reproduces the error');
    console.log('  3. Apply the minimal fix at the throw site');
  } else {
    console.log('  - Error originated entirely in external code.');
    console.log('  - Check how your code calls the external library (entry frame above).');
  }
  console.log('='.repeat(70) + '\n');
}

async function readStdin() {
  const chunks = [];
  const rl = readline.createInterface({ input: process.stdin });
  for await (const line of rl) chunks.push(line);
  return chunks.join('\n');
}

(async () => {
  const arg = process.argv[2];
  let raw;
  if (!arg || arg === '-') {
    raw = await readStdin();
  } else {
    raw = fs.readFileSync(path.resolve(arg), 'utf8');
  }
  if (!raw.trim()) {
    console.error('No input provided. Pass a file path or pipe a stack trace via stdin.');
    process.exit(1);
  }
  analyze(raw);
})();
