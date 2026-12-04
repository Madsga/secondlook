/**
 * Every UI string in one flat object, so copy can be reviewed and translated in one place.
 * Functions are used only where a count or amount is interpolated.
 */
export const copy = {
  appName: 'second look',
  skipToContent: 'Skip to content',
  navQueue: 'Review queue',
  navAudit: 'Audit trail',
  navQueueShort: 'Queue',
  navAuditShort: 'Audit',
  queueButton: 'Queue',
  queueBadgeSuffix: (n: number) => `unreviewed ${n === 1 ? 'decision' : 'decisions'}`,
  primaryNav: 'Primary',
  conceptLabel: 'Concept case, sample data',
  resetDemo: 'Reset demo data',
  resetDone: 'Demo data was reset.',
  storageReset: 'Saved data was reset.',
  undo: 'Undo',
  undone: 'Undone.',
  dismiss: 'Dismiss',

  // Queue
  queueHeadline: (n: number) =>
    n === 0
      ? 'Nothing needs a second look.'
      : `${n} ${n === 1 ? 'decision needs' : 'decisions need'} a second look.`,
  queueHeadlineLine1: (n: number) => `${n} ${n === 1 ? 'decision needs' : 'decisions need'}`,
  queueHeadlineLine2: 'a second look.',
  queueIntro: (made: number, n: number) =>
    n === 0
      ? `The returns agent made ${made} decisions since 08:00. Everything high risk has been reviewed.`
      : `The returns agent made ${made} decisions since 08:00. Most are routine. ${
          n === 4 ? 'These four are' : n === 1 ? 'This one is' : `These ${n} are`
        } the ones worth your time.`,
  riskLabel: { high: 'High risk', medium: 'Medium risk', low: 'Low risk' },
  groupLabel: (risk: string, count: number, amount: string) =>
    `${risk} · ${count} ${count === 1 ? 'decision' : 'decisions'} · ${amount}`,
  showMore: (n: number) => `Show ${n} more`,
  showFewer: 'Show fewer',
  highEmpty: 'All high-risk decisions are reviewed.',
  mediumEmpty: 'All medium-risk decisions are reviewed.',
  seeAudit: 'See the audit trail',
  ruleTag: (rule: string) => `Rule ${rule}`,
  lowCardSummary: (amount: string) => `standard returns, low risk, ${amount}`,
  lowCardSummaryOne: (amount: string) => `standard return, low risk, ${amount}`,
  lowCardBody: (held: number) =>
    `In the return window, photo matches the claim, under €200 each.${
      held > 0
        ? ` ${held} of them ${held === 1 ? 'looks' : 'look'} different and ${held === 1 ? 'is' : 'are'} held back.`
        : ''
    }`,
  lowCardEmpty: 'No low-risk decisions waiting.',
  reviewAsGroup: 'Review as a group',
  agreedWithAgent: 'Agreed with agent',
  overridesToday: 'Overrides today',
  noReviewsYet: '–',
  openDecision: (title: string) => `Open ${title}`,
  confidence: 'Confidence',

  // Detail
  backToQueue: 'Review queue',
  backToAudit: 'Audit trail',
  amount: 'Amount',
  risk: 'Risk',
  riskValue: { high: 'High', medium: 'Medium', low: 'Low' },
  riskSub: { high: 'Needs a look', medium: 'Worth a look', low: 'Routine' },
  whyLook: 'Why this needs a look',
  whatChecked: 'What the agent checked',
  customerPhoto: 'Customer photo',
  photoPlaceholder: (status: string) => `Photo placeholder · ${status}`,
  photoAlt: (customer: string) => `Photo of the returned item from ${customer}`,
  checkStatus: { passed: 'Passed', warning: 'Warning', unclear: 'Unclear' },
  orderTag: (n: string) => `Order ${n}`,
  overrideDecision: 'Override decision',
  keepDecision: 'Keep decision and mark reviewed',
  keptToast: 'Marked as reviewed.',
  notFoundTitle: 'We can’t find that decision.',
  notFoundBody: 'It may have been removed when the demo data was reset.',
  goToQueue: 'Go to the review queue',
  reviewedLine: (who: string, verb: string, when: string) =>
    `${who} ${verb} this decision at ${when}.`,
  reviewedVerb: { kept: 'kept', overridden: 'overrode', bulk_approved: 'approved', pending: '' },
  reviewedReason: (reason: string) => `Reason: ${reason}`,
  reviewedOutcome: (outcome: string) => `New outcome: ${outcome}.`,
  agentDecidedLine: 'No one has reviewed this decision yet.',

  // Override
  overrideTitle: 'Override this decision',
  savedToAudit: 'Saved to audit trail',
  newOutcome: 'New outcome',
  outcomes: {
    reject: 'Reject the return',
    partial_refund: 'Approve with a partial refund',
    request_photo: 'Ask the customer for a new photo',
  },
  reasonLabel: 'Reason · required',
  reasonCounter: (n: number, max: number) => `${n} of ${max}`,
  reasonHelper: 'Your name and the time are saved with the reason.',
  reasonTooShort: (min: number) => `Add a reason of at least ${min} characters.`,
  reasonTooLong: (max: number) => `Keep it under ${max} characters.`,
  cancel: 'Cancel',
  overriddenToast: 'Decision overridden.',
  overrideDisabledHint: 'Choose an outcome and write a reason to continue.',

  // Bulk
  bulkTitle: 'Approve low-risk decisions',
  bulkNote: (total: number, held: number, rule: string) =>
    held === 0
      ? `${total} standard returns under rule ${rule}.`
      : `${total} standard returns under rule ${rule}. ${held} ${held === 1 ? 'looks' : 'look'} different from the rest, so ${
          held === 1 ? 'it is' : 'they are'
        } held back for you to check.`,
  bulkAllIncluded: (total: number) => `All ${total} will be approved.`,
  readyToApprove: 'Ready to approve',
  heldBack: 'Held back',
  exceptionsLabel: 'Exceptions · switch on to approve with the group',
  includedLabel: (shown: number, total: number) =>
    `In this approval · showing ${shown} of ${total}`,
  showAll: (n: number) => `Show all ${n}`,
  approveButton: (n: number, amount: string) =>
    `Approve ${n} ${n === 1 ? 'decision' : 'decisions'} · ${amount}`,
  approvedToast: (n: number) => `${n} ${n === 1 ? 'decision' : 'decisions'} approved.`,
  bulkEmpty: 'No low-risk decisions waiting.',
  bulkEmptyBody: 'Every standard return under this rule has been reviewed.',
  exceptionOn: 'Included',
  exceptionOff: 'Held back',

  // Audit
  auditTitle: 'Everything that happened today.',
  auditNote: 'Every decision and every human action, with the reason. Newest first.',
  filterLabel: 'Show entries by',
  filters: { everyone: 'Everyone', people: 'People', agent: 'Agent' },
  exportCsv: 'Export CSV',
  auditListLabel: (shown: number, total: number) => `Today · showing ${shown} of ${total}`,
  loadMore: 'Load more',
  auditEmpty: 'No entries match this filter.',
  auditEmptyBody: 'Try another filter to see more of today.',
  newEntry: 'New entry added',
  newEntries: (n: number) => (n === 1 ? 'New entry added' : `${n} new entries added`),
  newTag: 'New',
  auditActions: {
    decided: 'decided',
    kept: 'reviewed',
    overridden: 'overrode',
    bulk_approved: (n: number) => `approved ${n} ${n === 1 ? 'decision' : 'decisions'}`,
  },
  agentInitials: 'AI',
} as const;
