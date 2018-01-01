'use strict';

/**
 * @fileoverview Tests for dockstat.
 * @author idirdev
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const { formatSize, summary, listContainers, getImages, getVolumes, getDiskUsage, getStats } = require('../src/index.js');

test('formatSize: 0 bytes', () => {
  assert.equal(formatSize(0), '0.00 B');
});

test('formatSize: bytes', () => {
  assert.equal(formatSize(512), '512.00 B');
});

test('formatSize: kilobytes', () => {
  assert.equal(formatSize(1024), '1.00 KB');
});

test('formatSize: megabytes', () => {
  assert.equal(formatSize(1024 * 1024), '1.00 MB');
});

test('formatSize: gigabytes', () => {
  assert.equal(formatSize(1024 * 1024 * 1024), '1.00 GB');
});

test('formatSize: non-number returns 0 B', () => {
  assert.equal(formatSize(NaN), '0 B');
  assert.equal(formatSize(undefined), '0 B');
});

test('summary: returns correct shape with warnings when docker absent', () => {
  const result = summary();
  assert.ok(typeof result === 'object');
  assert.ok(typeof result.containers === 'number');
  assert.ok(typeof result.images === 'number');
  assert.ok(typeof result.volumes === 'number');
  assert.ok(Array.isArray(result.warnings));
});

test('listContainers: returns object with containers array and warning field', () => {
  const result = listContainers();
  assert.ok(Object.prototype.hasOwnProperty.call(result, 'containers'));
  assert.ok(Object.prototype.hasOwnProperty.call(result, 'warning'));
  assert.ok(Array.isArray(result.containers));
});

test('getImages: returns object with images array and warning field', () => {
  const result = getImages();
  assert.ok(Object.prototype.hasOwnProperty.call(result, 'images'));
  assert.ok(Object.prototype.hasOwnProperty.call(result, 'warning'));
  assert.ok(Array.isArray(result.images));
});

test('getVolumes: returns object with volumes array and warning field', () => {
  const result = getVolumes();
  assert.ok(Object.prototype.hasOwnProperty.call(result, 'volumes'));
  assert.ok(Object.prototype.hasOwnProperty.call(result, 'warning'));
  assert.ok(Array.isArray(result.volumes));
});

test('getDiskUsage: returns object with warning field', () => {
  const result = getDiskUsage();
  assert.ok(Object.prototype.hasOwnProperty.call(result, 'warning'));
});

test('getStats: returns object with stats and warning field', () => {
  const result = getStats('nonexistent-container-xyz');
  assert.ok(Object.prototype.hasOwnProperty.call(result, 'stats'));
  assert.ok(Object.prototype.hasOwnProperty.call(result, 'warning'));
});

test('summary: containers/images/volumes are non-negative integers', () => {
  const result = summary();
  assert.ok(result.containers >= 0);
  assert.ok(result.images >= 0);
  assert.ok(result.volumes >= 0);
});
