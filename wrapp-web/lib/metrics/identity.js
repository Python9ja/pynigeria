// lib/metrics/identity.js — identity engine v1 per spec sections 3.5 & 13 item 4.
// Deterministic, no AI. Percentile top-30% per signal, floors from identity.config.js.

import { DEFAULT_FLOORS, IDENTITY_FLOORS, hasCodeBlock, hasLink, hasQuestion } from '../identity.config.js';

export const SIGNAL_ORDER = [
  'explainer', 'questioner', 'resourceCurator', 'connector', 'builder', 'steadyPresence',
];

export const IDENTITY_LABELS = {
  explainer: 'Explainer',
  questioner: 'Questioner',
  resourceCurator: 'Resource Curator',
  connector: 'Connector',
  builder: 'Builder',
  steadyPresence: 'Steady Presence',
};

export function signalCounts(stats) {
  // Each signal count from aggregated stats.
  return {
    explainer: (stats.longMessages || 0) + (stats.codeMessages || 0),
    questioner: stats.questionMessages || 0,
    resourceCurator: stats.linksShared || 0,
    connector: stats.messagesTotal || 0, // proxy; real connector needs reply analysis (spec §3.5: heuristic)
    builder: stats.messagesTotal || 0,   // proxy; from admin records normally
    steadyPresence: stats.activeMonths || 0,
  };
}

export function percentileRank(signalName, value, community) {
  // Percentage of eligible members whose signal value <= this member's value.
  const values = community.members.map((m) => signalCounts(m.stats)[signalName]).sort((a, b) => a - b);
  const n = values.length;
  if (n === 0) return 0;
  let below = 0;
  for (const v of values) if (v <= value) below++;
  return below / n;
}

export function qualifies(signalName, value, config) {
  const floor = IDENTITY_FLOORS[signalName];
  return value >= floor;
}

export function computeIdentity(stats, config, communityPercentiles = {}) {
  const counts = signalCounts(stats);
  const qualifiers = [];

  for (const signalName of SIGNAL_ORDER) {
    if (signalName === 'steadyPresence') continue; // fallback only
    const value = counts[signalName];
    const pct = communityPercentiles[signalName] ?? 0;
    if (qualifies(signalName, value, config) && pct >= DEFAULT_FLOORS.percentileTop) {
      qualifiers.push({ signalName, value, pct });
    }
  }

  if (qualifiers.length === 0) {
    // Fallback: Steady Presence if enough active months
    if (stats.activeMonths >= (config.minActiveMonths ?? 3)) {
      return { primary: 'steadyPresence', secondary: null, evidence: { activeMonths: stats.activeMonths } };
    }
    return { primary: 'steadyPresence', secondary: null, evidence: { activeMonths: stats.activeMonths } };
  }

  // Highest qualifier = primary; at most one secondary
  qualifiers.sort((a, b) => b.pct - a.pct || b.value - a.value);
  const primary = qualifiers[0].signalName;
  const secondary = qualifiers.length > 1 ? qualifiers[1].signalName : null;

  const evidence = {};
  if (primary === 'explainer' || secondary === 'explainer') evidence.longMessages = stats.longMessages || 0;
  if (primary === 'questioner' || secondary === 'questioner') evidence.questionMessages = stats.questionMessages || 0;
  if (primary === 'resourceCurator' || secondary === 'resourceCurator') evidence.linksShared = stats.linksShared || 0;

  return { primary, secondary, evidence };
}
