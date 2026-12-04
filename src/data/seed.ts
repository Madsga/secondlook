/**
 * Seed data: 48 decisions made by the agent today (08:00 to 09:00), plus 17 decisions
 * from yesterday that the reviewer handled earlier this morning. All names are invented.
 *
 * Totals the UI relies on (checked in seed.test.ts):
 *   high 4 / €9,340, medium 6 / €3,870, low 38 / €3,940
 *   bulk: ready 35 / €3,610, held back 3 / €330
 *   audit today: 61 entries, agreement 94%, overrides 1
 */
import { AGENT_NAME, LOW_RISK_RULE, TODAY } from '../lib/rules';
import type { AppState, AuditEntry, Check, Decision, Risk } from './types';

const YESTERDAY = '2026-12-03';

export const SEED_USER = { name: 'Sara Lund', team: 'Returns, Nordic Aftersales', initials: 'SL' };

/* ---------- deterministic helpers ---------- */

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

function at(day: string, h: number, m: number, s = 0): string {
  return `${day}T${pad(h)}:${pad(m)}:${pad(s)}`;
}

const passed = (name: string, label = 'Passed'): Check => ({ name, status: 'passed', label });
const warning = (name: string, label: string): Check => ({ name, status: 'warning', label });
const unclear = (name: string, label = 'Unclear'): Check => ({ name, status: 'unclear', label });

type Draft = Omit<Decision, 'decidedAt' | 'agent' | 'state' | 'photoStatus'> & {
  photoStatus?: Decision['photoStatus'];
};

/* ---------- hand-written high and medium risk ---------- */

const HIGH: Draft[] = [
  {
    id: 'd-1042',
    title: 'Return approved: Nordic Fleet Supply',
    customer: 'Nordic Fleet Supply',
    orderNo: '48213',
    amount: 3200,
    risk: 'high',
    confidence: 54,
    reason: 'Photo is unclear and the order is above €3,000',
    agentAction:
      'The defect photo does not clearly show the claimed damage. The agent still approved the return because the order is inside the return window.',
    ruleId: 'R-12',
    checks: [
      unclear('Photo shows the claimed damage'),
      passed('Order is inside the return window'),
      passed('Serial number matches the order'),
      warning('Customer return history', '1 earlier return'),
    ],
    photoStatus: 'unclear',
  },
  {
    id: 'd-1043',
    title: 'Refund issued: Harbour Tools A/S',
    customer: 'Harbour Tools A/S',
    orderNo: '48177',
    amount: 2800,
    risk: 'high',
    confidence: 61,
    reason: 'Third return from this customer this month',
    agentAction:
      'This is the third return from Harbour Tools this month. The agent still issued the refund because each item passed inspection on its own.',
    ruleId: 'R-07',
    checks: [
      passed('Photo shows the claimed damage'),
      passed('Order is inside the return window'),
      passed('Serial number matches the order'),
      unclear('Customer return history', '3 returns this month'),
    ],
  },
  {
    id: 'd-1044',
    title: 'Return approved: Kvist Logistics',
    customer: 'Kvist Logistics',
    orderNo: '48190',
    amount: 1900,
    risk: 'high',
    confidence: 58,
    reason: 'Serial number does not match the order',
    agentAction:
      'The serial number on the returned unit does not match the one on the order. The agent still approved the return because the model and batch are the same.',
    ruleId: 'R-12',
    checks: [
      passed('Photo shows the claimed damage'),
      passed('Order is inside the return window'),
      unclear('Serial number matches the order', 'No match'),
      passed('Customer return history', 'No earlier returns'),
    ],
  },
  {
    id: 'd-1045',
    title: 'Return rejected: Aarhus Cold Chain',
    customer: 'Aarhus Cold Chain',
    orderNo: '48102',
    amount: 1440,
    risk: 'high',
    confidence: 49,
    reason: 'Agent rejected, customer has a 5-year account',
    agentAction:
      'The return arrived 3 days after the window closed, so the agent rejected it. The customer has a 5-year account with no earlier claims, which the agent does not weigh.',
    ruleId: 'R-02',
    checks: [
      passed('Photo shows the claimed damage'),
      unclear('Order is inside the return window', '3 days late'),
      passed('Serial number matches the order'),
      passed('Customer return history', 'No earlier returns'),
    ],
  },
];

const MEDIUM: Draft[] = [
  {
    id: 'd-1051',
    title: 'Return approved: Brix Packaging',
    customer: 'Brix Packaging',
    orderNo: '48241',
    amount: 820,
    risk: 'medium',
    confidence: 72,
    reason: 'One earlier return in 90 days',
    agentAction:
      'Brix Packaging returned a similar item 61 days ago. The agent approved this return because the damage is a different kind.',
    ruleId: 'R-07',
    checks: [
      passed('Photo shows the claimed damage'),
      passed('Order is inside the return window'),
      passed('Serial number matches the order'),
      warning('Customer return history', '1 earlier return'),
    ],
  },
  {
    id: 'd-1052',
    title: 'Return approved: Lund Hydraulics',
    customer: 'Lund Hydraulics',
    orderNo: '48236',
    amount: 640,
    risk: 'medium',
    confidence: 76,
    reason: 'Return window ends today',
    agentAction:
      'The request came in on the last day of the return window. The agent approved it because the request time counts, not the delivery time.',
    ruleId: 'R-03',
    checks: [
      passed('Photo shows the claimed damage'),
      warning('Order is inside the return window', 'Ends today'),
      passed('Serial number matches the order'),
      passed('Customer return history', 'No earlier returns'),
    ],
  },
  {
    id: 'd-1053',
    title: 'Refund issued: Fjord Marine',
    customer: 'Fjord Marine',
    orderNo: '48229',
    amount: 980,
    risk: 'medium',
    confidence: 79,
    reason: 'Amount is 18% above the average for this product',
    agentAction:
      'The refund is higher than usual for this product because it includes freight. The agent issued it because freight was paid on the original order.',
    ruleId: 'R-09',
    checks: [
      passed('Photo shows the claimed damage'),
      passed('Order is inside the return window'),
      warning('Amount is in the usual range', '18% above'),
      passed('Customer return history', 'No earlier returns'),
    ],
  },
  {
    id: 'd-1054',
    title: 'Return approved: Aurora Retail',
    customer: 'Aurora Retail',
    orderNo: '48250',
    amount: 540,
    risk: 'medium',
    confidence: 80,
    reason: 'Delivery address changed after the order',
    agentAction:
      'The delivery address was changed two days after the order. The agent approved the return because the change came from a verified account user.',
    ruleId: 'R-03',
    checks: [
      passed('Photo shows the claimed damage'),
      passed('Order is inside the return window'),
      warning('Delivery address matches the order', 'Changed'),
      passed('Customer return history', 'No earlier returns'),
    ],
  },
  {
    id: 'd-1055',
    title: 'Replacement shipped: Tind Office Supply',
    customer: 'Tind Office Supply',
    orderNo: '48262',
    amount: 490,
    risk: 'medium',
    confidence: 81,
    reason: 'Replacement part is low in stock',
    agentAction:
      'The agent shipped a replacement instead of a refund. Only 2 of the part are left in stock, so the next request may have to be refunded.',
    ruleId: 'R-05',
    checks: [
      passed('Photo shows the claimed damage'),
      passed('Order is inside the return window'),
      warning('Replacement in stock', '2 left'),
      passed('Customer return history', 'No earlier returns'),
    ],
  },
  {
    id: 'd-1056',
    title: 'Return approved: Saga Print',
    customer: 'Saga Print',
    orderNo: '48271',
    amount: 400,
    risk: 'medium',
    confidence: 83,
    reason: 'Photo was taken in poor light',
    agentAction:
      'The photo is dark but the damage can be made out. The agent approved the return because the claim matches a known batch issue.',
    ruleId: 'R-03',
    checks: [
      warning('Photo shows the claimed damage', 'Dark photo'),
      passed('Order is inside the return window'),
      passed('Serial number matches the order'),
      passed('Customer return history', 'No earlier returns'),
    ],
    photoStatus: 'warning',
  },
];

/* ---------- generated low risk (rule R-04) ---------- */

const HELD_BACK: Array<Pick<Decision, 'customer' | 'title' | 'amount' | 'exception'>> = [
  {
    customer: 'Nordlys Outdoor',
    title: 'Refund issued: Nordlys Outdoor',
    amount: 148,
    exception: { kind: 'amount', text: 'Amount is well above the group average' },
  },
  {
    customer: 'Vik Sport',
    title: 'Return approved: Vik Sport',
    amount: 112,
    exception: { kind: 'photo', text: 'Photo shows a different product category' },
  },
  {
    customer: 'Havn Interiors',
    title: 'Return approved: Havn Interiors',
    amount: 70,
    exception: { kind: 'repeat', text: 'Customer has 2 other returns this week' },
  },
];

const READY_FIXED: Array<[string, string, number]> = [
  ['Return approved', 'Skov Garden', 96],
  ['Return approved', 'Lund Electronics', 118],
  ['Refund issued', 'Strand Apparel', 64],
  ['Return approved', 'Eng Hardware', 142],
];

const READY_CUSTOMERS = [
  'Bjerk Workwear',
  'Dal Medical',
  'Ask Office',
  'Fonn Fitness',
  'Granli Foods',
  'Holm Bikes',
  'Isfjord Labs',
  'Jarl Safety',
  'Kyst Marine Parts',
  'Lyng Textiles',
  'Moe Electrical',
  'Norrland Paper',
  'Odde Tools',
  'Pil Lighting',
  'Ravn Security',
  'Sjø Pumps',
  'Tjern Water',
  'Ulv Outdoor Wear',
  'Vang Furniture',
  'Vest Batteries',
  'Ørn Optics',
  'Ås Agriculture',
  'Berg Ceramics',
  'Elv Cleaning',
  'Fjell Climbing',
  'Gran Kitchens',
  'Hav Diving',
  'Kilen Fasteners',
  'Lia Garden Tools',
  'Mo Print Supplies',
  'Nes Packaging',
];

const READY_GENERATED_TOTAL = 3610 - READY_FIXED.reduce((s, r) => s + r[2], 0); // 3,190

function generatedAmounts(count: number, total: number, rand: () => number): number[] {
  const amounts = Array.from({ length: count }, () => 45 + Math.floor(rand() * 130));
  let diff = total - amounts.reduce((s, a) => s + a, 0);
  let i = 0;
  while (diff !== 0) {
    const step = diff > 0 ? 1 : -1;
    const next = (amounts[i % count] ?? 0) + step;
    if (next >= 20 && next <= 199) {
      amounts[i % count] = next;
      diff -= step;
    }
    i += 1;
  }
  return amounts;
}

const LOW_CHECKS: Check[] = [
  passed('Photo matches the claim'),
  passed('Order is inside the return window'),
  passed('Amount is under €200'),
  passed('Customer return history', 'No earlier returns'),
];

function lowDrafts(): Draft[] {
  const rand = mulberry32(42);
  const amounts = generatedAmounts(READY_CUSTOMERS.length, READY_GENERATED_TOTAL, rand);
  const ready: Array<[string, string, number]> = [
    ...READY_FIXED,
    ...READY_CUSTOMERS.map((c, i): [string, string, number] => [
      rand() < 0.7 ? 'Return approved' : 'Refund issued',
      c,
      amounts[i] ?? 0,
    ]),
  ];
  const drafts: Draft[] = ready.map(([verb, customer, amount], i) => ({
    id: `d-${1101 + i}`,
    title: `${verb}: ${customer}`,
    customer,
    orderNo: String(48300 + i * 7),
    amount,
    risk: 'low' as Risk,
    confidence: 86 + Math.floor(rand() * 13),
    reason: 'Standard return under rule R-04',
    agentAction:
      'The order is inside the return window, the photo matches the claim and the amount is under €200. The agent approved it under rule R-04.',
    ruleId: LOW_RISK_RULE,
    checks: LOW_CHECKS,
  }));
  HELD_BACK.forEach((h, i) => {
    drafts.push({
      id: `d-${1140 + i}`,
      title: h.title,
      customer: h.customer,
      orderNo: String(48600 + i * 11),
      amount: h.amount,
      risk: 'low',
      confidence: 87 + i * 2,
      reason: h.exception?.text ?? '',
      agentAction:
        'The return meets rule R-04, so the agent approved it. It looks different from the rest of the group, so it is held back for you to check.',
      ruleId: LOW_RISK_RULE,
      checks: LOW_CHECKS,
      heldBack: true,
      exception: h.exception,
    });
  });
  return drafts;
}

/* ---------- today's 48 agent decisions ---------- */

function todaysDecisions(): Decision[] {
  const drafts = [...HIGH, ...MEDIUM, ...lowDrafts()];
  // Spread the decisions between 08:00 and 08:57 in a fixed shuffled order.
  const rand = mulberry32(7);
  const order = drafts.map((_, i) => i).sort(() => rand() - 0.5);
  const slot = new Map<number, number>();
  order.forEach((draftIndex, position) => slot.set(draftIndex, position));
  return drafts.map((d, i) => {
    const seconds = (slot.get(i) ?? 0) * 72;
    return {
      ...d,
      agent: AGENT_NAME,
      decidedAt: at(TODAY, 8, Math.floor(seconds / 60), seconds % 60),
      state: 'pending',
      photoStatus: d.photoStatus ?? 'passed',
    };
  });
}

/* ---------- yesterday's decisions, reviewed earlier this morning ---------- */

const EARLIER: Array<[string, string, number, number, Risk]> = [
  ['Return approved', 'Polar Freight', 1260, 66, 'high'],
  ['Refund issued', 'Mjøsa Machinery', 2340, 63, 'high'],
  ['Return approved', 'Hval Instruments', 760, 74, 'medium'],
  ['Return approved', 'Ekorn Toys', 310, 78, 'medium'],
  ['Refund issued', 'Fossen Energy', 580, 82, 'medium'],
  ['Return approved', 'Lys Lamps', 450, 77, 'medium'],
  ['Return approved', 'Bølge Surf', 690, 80, 'medium'],
  ['Refund issued', 'Sol Pharmacy', 520, 71, 'medium'],
  ['Return approved', 'Tre Joinery', 880, 75, 'medium'],
  ['Return approved', 'Myr Peat', 360, 79, 'medium'],
  ['Refund issued', 'Snø Equipment', 1120, 64, 'high'],
  ['Return approved', 'Bekk Plumbing', 940, 68, 'high'],
  // bulk group of 5
  ['Return approved', 'Kløver Seeds', 88, 92, 'low'],
  ['Refund issued', 'Rype Hunting', 124, 90, 'low'],
  ['Return approved', 'Stein Tiles', 76, 95, 'low'],
  ['Return approved', 'Torv Market', 142, 89, 'low'],
  ['Refund issued', 'Is Coolers', 70, 93, 'low'],
];

function earlierDecisions(): Decision[] {
  return EARLIER.map(([verb, customer, amount, confidence, risk], i) => {
    const isLow = risk === 'low';
    return {
      id: `d-0${981 + i}`,
      title: `${verb}: ${customer}`,
      customer,
      orderNo: String(47800 + i * 13),
      amount,
      risk,
      confidence,
      reason: isLow ? 'Standard return under rule R-04' : 'Needed a second look',
      agentAction: isLow
        ? 'The agent approved it under rule R-04.'
        : 'The agent made the decision with low confidence and flagged it for review.',
      ruleId: isLow ? LOW_RISK_RULE : 'R-07',
      agent: AGENT_NAME,
      decidedAt: at(YESTERDAY, 16, 10 + i * 2),
      checks: isLow
        ? LOW_CHECKS
        : [
            passed('Photo shows the claimed damage'),
            passed('Order is inside the return window'),
            warning('Customer return history', '1 earlier return'),
          ],
      state: i === 0 ? 'overridden' : isLow ? 'bulk_approved' : 'kept',
      photoStatus: 'passed',
    };
  });
}

const EARLIER_KEPT_REASONS = [
  'Checked the order history. Fine as decided.',
  'Customer confirmed the damage by phone.',
  'Goodwill rule is fine for this account.',
  'Photo is clear enough on the second image.',
  undefined,
  'Account manager agrees.',
  undefined,
  'Within the agreed tolerance for this customer.',
  undefined,
  'Serial was a typo on the order, matches now.',
  undefined,
];

function seedAudit(decisions: Decision[], earlier: Decision[]): AuditEntry[] {
  const entries: AuditEntry[] = [];
  let n = 1;
  const id = () => `a-${String(n++).padStart(3, '0')}`;

  // 48 agent entries
  const byTime = [...decisions].sort((a, b) => a.decidedAt.localeCompare(b.decidedAt));
  for (const d of byTime) {
    entries.push({
      id: id(),
      at: d.decidedAt,
      actor: AGENT_NAME,
      actorType: 'agent',
      action: 'decided',
      decisionId: d.id,
      decisionTitle: d.title,
      amount: d.amount,
      reason:
        d.risk === 'low'
          ? `Standard return under rule ${LOW_RISK_RULE}.`
          : `${d.reason}. Confidence ${d.confidence}%.`,
    });
  }

  // 13 human entries, made this morning after the agent's run (09:02 to 09:41)
  const [overridden, ...rest] = earlier;
  const kept = rest.filter((d) => d.state === 'kept');
  const bulk = rest.filter((d) => d.state === 'bulk_approved');
  if (overridden) {
    entries.push({
      id: id(),
      at: at(TODAY, 9, 41),
      actor: SEED_USER.name,
      actorType: 'person',
      action: 'overridden',
      decisionId: overridden.id,
      decisionTitle: overridden.title,
      amount: overridden.amount,
      outcome: 'request_photo',
      reason: 'Photo shows packaging damage only. No sign of the claimed defect.',
      decisionIds: [overridden.id],
    });
  }
  kept.forEach((d, i) => {
    entries.push({
      id: id(),
      at: at(TODAY, 9, 2 + i * 3),
      actor: SEED_USER.name,
      actorType: 'person',
      action: 'kept',
      decisionId: d.id,
      decisionTitle: d.title,
      amount: d.amount,
      reason: EARLIER_KEPT_REASONS[i],
      decisionIds: [d.id],
    });
  });
  entries.push({
    id: id(),
    at: at(TODAY, 9, 35),
    actor: SEED_USER.name,
    actorType: 'person',
    action: 'bulk_approved',
    decisionTitle: `Rule ${LOW_RISK_RULE}, reviewed as a group`,
    amount: bulk.reduce((s, d) => s + d.amount, 0),
    count: bulk.length,
    heldBackCount: 0,
    reason: 'No exceptions held back.',
    decisionIds: bulk.map((d) => d.id),
  });

  return entries.sort((a, b) => b.at.localeCompare(a.at));
}

export function createSeed(): AppState {
  const today = todaysDecisions();
  const earlier = earlierDecisions();
  return {
    decisions: [...today, ...earlier],
    audit: seedAudit(today, earlier),
    user: SEED_USER,
  };
}
