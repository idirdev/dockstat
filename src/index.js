'use strict';

/**
 * @fileoverview Docker container and image statistics.
 * @module dockstat
 * @author idirdev
 */

const { execSync } = require('child_process');

/**
 * Execute a docker command and return stdout lines.
 * @param {string} cmd - Docker command to run.
 * @returns {{ lines: string[], error: string|null }}
 */
function runDocker(cmd) {
  try {
    const out = execSync(cmd, { timeout: 10000, stdio: ['pipe', 'pipe', 'pipe'] });
    const lines = out.toString().trim().split('\n').filter(Boolean);
    return { lines, error: null };
  } catch (err) {
    const msg = err.message || String(err);
    if (msg.includes('not found') || msg.includes('ENOENT') || msg.includes('not recognized')) {
      return { lines: [], error: 'docker not found' };
    }
    return { lines: [], error: msg };
  }
}

/**
 * Parse a JSON line safely.
 * @param {string} line - JSON string.
 * @returns {object|null}
 */
function parseJsonLine(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
}

/**
 * List running containers.
 * @returns {{ containers: Array<{id:string,name:string,image:string,status:string,ports:string,created:string}>, warning: string|null }}
 */
function listContainers() {
  const fmt = '{"id":"{{.ID}}","name":"{{.Names}}","image":"{{.Image}}","status":"{{.Status}}","ports":"{{.Ports}}","created":"{{.CreatedAt}}"}';
  const { lines, error } = runDocker(`docker ps --format '${fmt}'`);
  if (error) return { containers: [], warning: error };
  const containers = lines.map(parseJsonLine).filter(Boolean);
  return { containers, warning: null };
}

/**
 * Get resource stats for a container.
 * @param {string} containerId - Container ID or name.
 * @returns {{ stats: object|null, warning: string|null }}
 */
function getStats(containerId) {
  const fmt = '{"id":"{{.ID}}","name":"{{.Name}}","cpu":"{{.CPUPerc}}","memory":"{{.MemUsage}}","memPerc":"{{.MemPerc}}","netIO":"{{.NetIO}}","blockIO":"{{.BlockIO}}","pids":"{{.PIDs}}"}';
  const { lines, error } = runDocker(`docker stats --no-stream --format '${fmt}' ${containerId}`);
  if (error) return { stats: null, warning: error };
  if (!lines.length) return { stats: null, warning: 'No stats returned' };
  const stats = parseJsonLine(lines[0]);
  return { stats, warning: null };
}

/**
 * List docker images.
 * @returns {{ images: Array<{repository:string,tag:string,id:string,created:string,size:string}>, warning: string|null }}
 */
function getImages() {
  const fmt = '{"repository":"{{.Repository}}","tag":"{{.Tag}}","id":"{{.ID}}","created":"{{.CreatedAt}}","size":"{{.Size}}"}';
  const { lines, error } = runDocker(`docker images --format '${fmt}'`);
  if (error) return { images: [], warning: error };
  const images = lines.map(parseJsonLine).filter(Boolean);
  return { images, warning: null };
}

/**
 * List docker volumes.
 * @returns {{ volumes: Array<{driver:string,name:string}>, warning: string|null }}
 */
function getVolumes() {
  const fmt = '{"driver":"{{.Driver}}","name":"{{.Name}}"}';
  const { lines, error } = runDocker(`docker volume ls --format '${fmt}'`);
  if (error) return { volumes: [], warning: error };
  const volumes = lines.map(parseJsonLine).filter(Boolean);
  return { volumes, warning: null };
}

/**
 * Get docker disk usage summary.
 * @returns {{ diskUsage: object|null, raw: string|null, warning: string|null }}
 */
function getDiskUsage() {
  const { lines, error } = runDocker('docker system df');
  if (error) return { diskUsage: null, raw: null, warning: error };
  const raw = lines.join('\n');
  return { diskUsage: { raw }, raw, warning: null };
}

/**
 * Format byte count as human-readable string.
 * @param {number} bytes - Byte count.
 * @returns {string}
 */
function formatSize(bytes) {
  if (typeof bytes !== 'number' || isNaN(bytes)) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let val = Math.abs(bytes);
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val.toFixed(2)} ${units[idx]}`;
}

/**
 * Produce a summary of the docker environment.
 * @returns {{ containers: number, images: number, volumes: number, warnings: string[] }}
 */
function summary() {
  const warnings = [];
  const { containers, warning: cw } = listContainers();
  if (cw) warnings.push(`containers: ${cw}`);
  const { images, warning: iw } = getImages();
  if (iw) warnings.push(`images: ${iw}`);
  const { volumes, warning: vw } = getVolumes();
  if (vw) warnings.push(`volumes: ${vw}`);
  return {
    containers: containers.length,
    images: images.length,
    volumes: volumes.length,
    warnings,
  };
}

module.exports = {
  listContainers,
  getStats,
  getImages,
  getVolumes,
  getDiskUsage,
  formatSize,
  summary,
};
