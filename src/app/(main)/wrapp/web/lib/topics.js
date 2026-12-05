// lib/topics.js — topic matching per spec section 13 item 9.
// - Whole words only, case-insensitive (multi-letter topics).
// - "AI" and "ML" must be in capitals.
// - The bare word "data" does not count.
// - Aliases map short forms to canonical topics: postgres→PostgreSQL, js/node→JavaScript, etc.

const CAPS_ONLY = new Set(['ai', 'ml', 'git', 'aws', 'api']);

// alias word -> canonical topic name (must exist in topics.json)
const ALIASES = {
  postgres: 'PostgreSQL',
  postgresql: 'PostgreSQL',
  js: 'JavaScript',
  node: 'JavaScript',
  nodejs: 'JavaScript',
  django: 'Django',
  fastapi: 'FastAPI',
  reactjs: 'React',
};

function wordCount(text, re) {
  return (text.match(re) || []).length;
}

export function matchTopics(text, topicsList = []) {
  const counts = {};
  if (!text) return counts;
  const lowered = text.toLowerCase();

  for (const topic of topicsList) {
    const hasCapsRule = CAPS_ONLY.has(topic.toLowerCase()) || topic.length <= 3;
    const re = hasCapsRule
      ? new RegExp(`\\b${topic}\\b`, 'g')            // capitals exactly as written
      : new RegExp(`\\b${topic}\\b`, 'gi');          // case-insensitive

    const hits = wordCount(text, re);
    if (hits > 0) counts[topic] = (counts[topic] || 0) + hits;

    // aliases pointing to this topic
    for (const [alias, canon] of Object.entries(ALIASES)) {
      if (canon !== topic) continue;
      const aliasRe = new RegExp(`\\b${alias}\\b`, 'gi');
      const aliasHits = wordCount(lowered, aliasRe);
      if (aliasHits > 0) counts[topic] = (counts[topic] || 0) + aliasHits;
    }
  }

  // bare "data" is not a topic unless it appears in a compound phrase
  if (counts.Data && !/\bdata\s+(science|analysis|engineering|analytics|structures|bases)\b/i.test(text)) {
    delete counts.Data;
  }

  return counts;
}

export function topTopics(counts, n = 3, min = 2) {
  return Object.entries(counts)
    .filter(([_, c]) => c >= min)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([key, count]) => ({ key, count }));
}
