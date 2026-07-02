'use strict';

/**
 * Budget Capture Service — Production Quality
 *
 * Budget IDs are used internally. Display labels are for UI only.
 * Matching is fuzzy: accepts menu numbers, free text, approximate amounts.
 *
 * Unicode dash variants normalised throughout (Req 3.2, 3.7):
 *   U+002D  hyphen-minus  -
 *   U+2013  en dash       –
 *   U+2014  em dash       —
 *   U+2011  non-breaking hyphen  ‑
 *   U+2012  figure dash   ‒
 */

// Unicode dash characters that must be treated as equivalent to hyphen-minus.
const UNICODE_DASHES_RE = /[\u2013\u2014\u2011\u2012]/g;

/**
 * Normalise all Unicode dash variants to a plain ASCII hyphen-minus.
 * @param {string} str
 * @returns {string}
 */
function normaliseDashes(str) {
  return str.replace(UNICODE_DASHES_RE, '-');
}

// Internal budget definitions — single source of truth.
// Ranges are inclusive: budget_N matches amount where min <= amount <= max.
// budget_4 has no upper bound (Infinity).
const BUDGET_OPTIONS = [
  {
    id: 'budget_1',
    menuIndex: 1,
    label: 'Below \u20b950,000',
    minAmount: 0,
    maxAmount: 49999,
    keywords: ['below 50', 'under 50', 'less than 50', '40000', '30000', '20000', '10000'],
  },
  {
    id: 'budget_2',
    menuIndex: 2,
    label: '\u20b950,000 \u2013 \u20b91,00,000',
    minAmount: 50000,
    maxAmount: 99999,
    keywords: ['60000', '70000', '75000', '80000', '90000', '75,000', '90,000'],
  },
  {
    id: 'budget_3',
    menuIndex: 3,
    label: '\u20b91,00,000 \u2013 \u20b93,00,000',
    minAmount: 100000,
    maxAmount: 299999,
    keywords: ['150000', '200000', '250000', '1,50,000', '2,00,000', '2,50,000'],
  },
  {
    id: 'budget_4',
    menuIndex: 4,
    label: 'Above \u20b93,00,000',
    minAmount: 300000,
    maxAmount: Infinity,
    keywords: ['above 3', 'more than 3', '400000', '500000', '4 lakh', '5 lakh', '4,00,000', '5,00,000'],
  },
];

const BUDGET_MENU =
  '1️⃣  Below \u20b950,000\n' +
  '2️⃣  \u20b950,000 \u2013 \u20b91,00,000\n' +
  '3️⃣  \u20b91,00,000 \u2013 \u20b93,00,000\n' +
  '4️⃣  Above \u20b93,00,000\n\n' +
  'Reply with the number or type your approximate budget.';

const BUDGET_PROMPT = 'Please select your approximate budget range:\n\n' + BUDGET_MENU;

const BUDGET_RETRY_PROMPT =
  "I couldn't quite understand your budget preference.\n\n" +
  'Please reply with:\n\n' +
  BUDGET_MENU;

/**
 * Parse a raw numeric amount from a message string.
 *
 * Accepted formats (Req 3.1):
 *   - Menu index 1–4 (handled separately in captureBudget before this is called)
 *   - Plain number:          75000
 *   - Comma-formatted:       75,000
 *   - ₹-prefixed:            ₹90,000  /  ₹50000
 *   - Lakh expressions:      1 lakh, 1.5 lakh, 1.5l, 2lac, above 3 lakh
 *
 * Normalises Unicode dashes in input before processing (Req 3.2, 3.7).
 *
 * @param {string} msg
 * @returns {{ amount: number, ok: boolean }}
 *   ok=true  when parsing fully succeeded
 *   ok=false when no pattern matched (amount will be null in that case)
 *   We always return an object so the caller can decide whether to continue.
 */
function parseAmount(msg) {
  // Normalise Unicode dashes first (Req 3.2, 3.7)
  const normalised = normaliseDashes(msg);

  // Strip ₹ prefix and commas early so all subsequent patterns work uniformly
  const stripped = normalised.replace(/₹/g, '').replace(/,/g, '').trim().toLowerCase();

  // 1. "above N lakh / lac / l" — keyword meaning >= N * 100000
  //    e.g. "above 3 lakh" → budget_4
  const aboveLakhMatch = stripped.match(/above\s+(\d+(?:\.\d+)?)\s*(?:lakh|lac|l)\b/);
  if (aboveLakhMatch) {
    return { amount: parseFloat(aboveLakhMatch[1]) * 100000, ok: true };
  }

  // 2. Lakh expressions: "1 lakh", "1.5lakh", "2lac", "2l"
  const lakhMatch = stripped.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|l)\b/);
  if (lakhMatch) {
    return { amount: parseFloat(lakhMatch[1]) * 100000, ok: true };
  }

  // 3. Plain number (after stripping ₹ and commas already done above)
  //    Matches integers and decimals, with or without leading ₹
  const numMatch = stripped.match(/^(\d+(?:\.\d+)?)$/);
  if (numMatch) {
    return { amount: parseFloat(numMatch[1]), ok: true };
  }

  // 4. Number embedded inside other text (e.g. "around 75000" or "budget 50000")
  const embeddedMatch = stripped.match(/(\d+(?:\.\d+)?)/);
  if (embeddedMatch) {
    return { amount: parseFloat(embeddedMatch[1]), ok: false };
  }

  return { amount: null, ok: false };
}

/**
 * Find the budget option whose range contains the given numeric amount.
 * Ranges are inclusive (min <= amount <= max). budget_4 covers 300000+.
 *
 * @param {number} amount
 * @returns {object|null}
 */
function findByAmount(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return null;
  for (const opt of BUDGET_OPTIONS) {
    if (amount >= opt.minAmount && amount <= opt.maxAmount) return opt;
  }
  // amount > 299999 and Infinity bucket not matched (shouldn't happen, but safeguard)
  if (amount >= 300000) return BUDGET_OPTIONS[3];
  return null;
}

/**
 * Capture budget from a customer message.
 *
 * Matching strategy (in order):
 *   1. Menu number (1–4) — exact integer match
 *   2. parseAmount() — numeric/lakh expression → range bucket
 *      (Req 3.4: continue with range mapping even if parseAmount reports ok=false,
 *       as long as a numeric value was extractable)
 *   3. Keyword match against normalised labels and keyword lists
 *
 * Returns `{ id, label }` on success, or `null` when no match is possible (Req 3.6).
 *
 * @param {string} message
 * @returns {{ id: string, label: string, menuIndex: number } | null}
 */
function captureBudget(message) {
  if (!message) return null;

  // Normalise Unicode dashes in the raw input before any processing (Req 3.2, 3.7)
  const trimmed = normaliseDashes(message.trim());

  // 1. Menu number match (1–4)
  const menuNum = parseInt(trimmed, 10);
  if (!isNaN(menuNum) && menuNum >= 1 && menuNum <= 4 && String(menuNum) === trimmed) {
    const opt = BUDGET_OPTIONS.find((o) => o.menuIndex === menuNum);
    if (opt) return { id: opt.id, label: opt.label, menuIndex: opt.menuIndex };
  }

  // 2. Numeric / lakh-expression parsing → range mapping
  //    Req 3.4: continue even if parseAmount returns ok=false, as long as amount is not null
  const { amount } = parseAmount(trimmed);
  if (amount !== null) {
    const opt = findByAmount(amount);
    if (opt) return { id: opt.id, label: opt.label, menuIndex: opt.menuIndex };
  }

  // 3. Keyword match (normalise dashes + strip commas for comparison)
  const lowerNorm = trimmed.toLowerCase().replace(/,/g, '');
  for (const opt of BUDGET_OPTIONS) {
    // Check against normalised label (covers dash variant inputs like the label text)
    const normLabel = normaliseDashes(opt.label).toLowerCase().replace(/,/g, '');
    if (lowerNorm.includes(normLabel)) {
      return { id: opt.id, label: opt.label, menuIndex: opt.menuIndex };
    }
    // Check against individual keywords
    for (const kw of opt.keywords) {
      const normKw = normaliseDashes(kw).toLowerCase().replace(/,/g, '');
      if (lowerNorm.includes(normKw)) {
        return { id: opt.id, label: opt.label, menuIndex: opt.menuIndex };
      }
    }
  }

  // No match after all strategies
  return null;
}

/**
 * Get a budget option by internal ID.
 * @param {string} budgetId
 * @returns {object|null}
 */
function getBudgetById(budgetId) {
  return BUDGET_OPTIONS.find((o) => o.id === budgetId) || null;
}

module.exports = {
  captureBudget,
  getBudgetById,
  normaliseDashes,
  parseAmount,
  BUDGET_OPTIONS,
  BUDGET_PROMPT,
  BUDGET_MENU,
  BUDGET_RETRY_PROMPT,
};
