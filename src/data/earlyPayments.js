/**
 * Досрочные погашения — как в выписке банка.
 *
 * date   — дата платежа, формат YYYY-MM-DD
 * amount — сумма в рублях
 * type   — 'term' уменьшает срок (платёж тот же)
 *          'payment' уменьшает ежемесячный платёж (срок тот же)
 */
export const earlyPayments = [
  { date: '2026-05-18', amount: 25_000, type: 'term' },
  { date: '2026-06-13', amount: 50_000, type: 'term' },
  { date: '2026-06-13', amount: 70_000, type: 'term' },
  { date: '2026-06-13', amount: 30_000, type: 'term' },
  { date: '2026-07-13', amount: 90_000, type: 'term' },
  { date: '2026-07-13', amount: 50_000, type: 'term' },
  { date: '2026-07-13', amount: 30_000, type: 'term' },
  { date: '2026-08-13', amount: 180_000, type: 'term' },
  { date: '2026-08-13', amount: 50_000, type: 'term' },
  { date: '2026-08-13', amount: 30_000, type: 'term' },
  { date: '2026-09-13', amount: 50_000, type: 'term' },
  { date: '2026-09-13', amount: 30_000, type: 'term' },
  { date: '2026-09-13', amount: 36_000, type: 'term' },
  { date: '2026-09-14', amount: 5_000, type: 'term' },
  { date: '2026-09-18', amount: 41_674, type: 'term' },
  { date: '2026-10-13', amount: 60_000, type: 'term' },
  { date: '2026-10-13', amount: 60_000, type: 'term' },
  { date: '2026-10-13', amount: 30_000, type: 'term' },
  { date: '2026-11-12', amount: 46_674, type: 'term' },
  { date: '2026-11-13', amount: 120_000, type: 'term' },
  { date: '2026-11-13', amount: 30_000, type: 'term' },
  { date: '2026-12-13', amount: 35_000, type: 'term' },
  { date: '2026-12-13', amount: 57_800, type: 'term' },
  { date: '2026-12-13', amount: 30_000, type: 'term' },
  // 390 000: проценты 13 971,50 + основной долг 375 904,51. 355 000 — уменьшение срока.
  // 13.01.2027 банк уже считает оплаченным в счёт этих денег.
  { date: '2026-12-30', amount: 390_000, type: 'term' },
  { date: '2026-12-30', amount: 355_000, type: 'term' },
]

/** Выписка банка: обязательный платёж, уже выплаченное и остаток после 13.01.2027. */
export const bankSnapshot = {
  startDate: '2026-05-13',
  asOf: '2027-01-13',
  remaining: 1_044_111.99,
  regularPayment: 45_823,
  firstRegularDate: '2026-06-13',
  regularOverrides: {
    '2026-06-13': 21_674,
    '2026-07-13': 46_674,
    '2026-08-13': 46_674,
    '2026-09-13': 46_674,
    '2026-10-13': 0,
    '2026-11-13': 0,
    '2027-01-13': 0,
  },
  alreadyPaid: 2_189_667,
  remainingToPay: 1_268_054.79,
  totalToPay: 3_457_721.79,
  remainingPayments: 28,
  lastPayment: 30_833.79,
  lastPaymentDate: '2029-05-13',
}

export function seededExtras() {
  return earlyPayments.map((item, index) => ({
    id: `hardcoded-${index + 1}`,
    date: item.date,
    amount: Number(item.amount) || 0,
    type: item.type === 'payment' ? 'payment' : 'term',
  }))
}
