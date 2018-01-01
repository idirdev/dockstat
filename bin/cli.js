#!/usr/bin/env node
'use strict';

/**
 * @fileoverview CLI for dockstat.
 * @author idirdev
 */

const {
  listContainers,
  getImages,
  getVolumes,
  getDiskUsage,
  summary,
} = require('../src/index.js');

const args = process.argv.slice(2);
const hasFlag = (f) => args.includes(f);
const useJson = hasFlag('--json');

function print(label, data) {
  if (useJson) {
    process.stdout.write(JSON.stringify(data, null, 2) + '\n');
  } else {
    console.log(`\n=== ${label} ===`);
    console.dir(data, { depth: null });
  }
}

const all = hasFlag('--all');

if (all || hasFlag('--containers')) print('Containers', listContainers());
if (all || hasFlag('--images')) print('Images', getImages());
if (all || hasFlag('--volumes')) print('Volumes', getVolumes());
if (all || hasFlag('--disk')) print('Disk Usage', getDiskUsage());

if (!all && !hasFlag('--containers') && !hasFlag('--images') && !hasFlag('--volumes') && !hasFlag('--disk')) {
  print('Summary', summary());
}
