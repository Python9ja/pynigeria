// lib/identity.config.js — identity floors and thresholds (admin-tunable).
// All floors here. Fix list item 4: thresholds tuned so each identity
// applies to a minority of eligible members. Per section 13 items 1 & 2:
//  - linksShared returns a real boolean (not .toString())
//  - code detection: triple backticks OR 2+ consecutive code-pattern lines

export const DEFAULT_FLOORS = {
  // Minimum messages total to be eligible for a full recap.
  minMessagesTotal: 20,
  minActiveMonths: 3,

  // Floors per identity signal (count threshold that a member must exceed).
  // These are intentionally higher so only a minority qualify.
  signalMessagesTotal: 10,
  signalLinksShared: 3,
  signalQuestionMessages: 3,
  signalCodeMessages: 2,
  signalMediaShared: 3,
  signalLongMessages: 2,

  // Percentile thresholds (internal, not displayed). Top 30% per signal.
  percentileTop: 0.30,

  // Eligibility for a full recap vs light recap.
  eligibilityFullMessageCount: 50,
  eligibilityFullActiveMonths: 6,
};

// Detection helpers (fix list item 2): real code detection.
const CODE_PATTERNS = [
  /```/,
  /\bdef\s+\w/,
  /\bclass\s+\w/,
  /\bimport\s+/,
  /\bfrom\s+\w+\s+import/,
  /\breturn\b/,
  /\bif\s*\(/,
  /\bfor\s*\(/,
  /\{\s*$/,
  /^\s*\}\s*$/,
  /;\s*$/,
];

export function hasCodeBlock(text) {
  if (!text) return false;
  if (/```/.test(text)) return true;
  const lines = text.split('\n');
  let consecutive = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^\s*(def |class |import |from |return |if |for |while |try |except )/.test(trimmed) || trimmed.endsWith('{') || trimmed.endsWith('}') || trimmed.endsWith(';')) {
      consecutive++;
      if (consecutive >= 2) return true;
    } else {
      consecutive = 0;
    }
  }
  return false;
}

export function hasLink(text) {
  // Fix list item 1: real boolean, no .toString()
  return /https?:\/\//i.test(text ?? '');
}

export function hasQuestion(text) {
  return /\?/.test(text ?? '');
}

export const IDENTITY_FLOORS = {
  messagesTotal: DEFAULT_FLOORS.minMessagesTotal,
  linksShared: DEFAULT_FLOORS.signalLinksShared,
  questionMessages: DEFAULT_FLOORS.signalQuestionMessages,
  codeMessages: DEFAULT_FLOORS.signalCodeMessages,
  mediaShared: DEFAULT_FLOORS.signalMediaShared,
  longMessages: DEFAULT_FLOORS.signalLongMessages,
};
