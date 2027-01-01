import { earlyPayments } from '../src/data/earlyPayments.js'
import { annuityPayment, calculateMortgage } from '../src/lib/calc.js'
import { defaultState } from '../src/lib/storage.js'

function assert(cond, message) {
  if (!cond) throw new Error(message)
}

const payment = annuityPayment(3_000_000, 7.5, 240)
console.log('annuity', payment)
assert(payment > 24_000 && payment < 25_000, 'annuity should be ~24156')

const base = calculateMortgage({
  amount: 3_000_000,
  rate: 7.5,
  years: 20,
  startDate: '2026-06-01',
  extras: [],
})

assert(base.base.months >= 240 && base.base.months <= 242, `expected ~240 months, got ${base.base.months}`)
assert(base.base.rows.at(-1).remaining === 0, 'base must be paid off')
assert(Math.abs(base.base.initialPayment - payment) < 0.01, 'schedule payment mismatch')

const t0 = performance.now()
const withTerm = calculateMortgage({
  amount: 3_000_000,
  rate: 7.5,
  years: 20,
  startDate: '2026-06-01',
  extras: [{ id: '1', date: '2026-12-01', amount: 100_000, type: 'term' }],
})
const termMs = performance.now() - t0

assert(withTerm.extra.months < 240, 'term extra must shorten the loan')
assert(withTerm.savings > 0, 'term extra must save interest')
assert(Math.abs(withTerm.extra.payment - withTerm.base.initialPayment) < 0.01, 'term extra keeps payment')
assert(
  withTerm.extra.rows.find((row) => row.date === '2026-12-01')?.hasExtra,
  'December 2026 must be marked as extra',
)

const withPayment = calculateMortgage({
  amount: 3_000_000,
  rate: 7.5,
  years: 20,
  startDate: '2026-06-01',
  extras: [{ id: '2', date: '2026-12-01', amount: 100_000, type: 'payment' }],
})

assert(withPayment.extra.payment < withPayment.base.initialPayment, 'payment extra must reduce installment')
assert(withPayment.savings > 0, 'payment extra must save interest')

const heavy = calculateMortgage({
  amount: 12_000_000,
  rate: 16.5,
  years: 30,
  startDate: '2026-06-01',
  extras: Array.from({ length: 20 }, (_, i) => ({
    id: String(i),
    date: `202${7 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}-01`,
    amount: 50_000,
    type: i % 2 ? 'payment' : 'term',
  })),
})
assert(heavy.extra.rows.length <= 360, 'must stay within 30 years')
assert(termMs < 50, `calc took ${termMs.toFixed(2)} ms`)

const seeded = defaultState()
assert(
  earlyPayments.some((item) => item.date === '2026-11-12' && item.amount === 46_674),
  'November 12 extra of 46674 must be seeded',
)
assert(
  earlyPayments.filter((item) => item.date === '2026-11-13').reduce((sum, item) => sum + item.amount, 0) === 150_000,
  'November 13 extras must total 150000',
)
assert(
  earlyPayments.filter((item) => item.date === '2026-12-13').reduce((sum, item) => sum + item.amount, 0) === 122_800,
  'December 13 extras must total 122800',
)
assert(
  earlyPayments.filter((item) => item.date === '2026-12-30').reduce((sum, item) => sum + item.amount, 0) === 745_000,
  'December 30 extras must total 745000',
)

const live = calculateMortgage(seeded)
assert(live, 'seeded mortgage must calculate')
assert(live.paid.remaining === 1_044_111.99, `remaining after 13.01.2027, got ${live.paid.remaining}`)
assert(live.paid.spent === 2_189_667, `already paid after 13.01.2027, got ${live.paid.spent}`)
assert(
  live.extra.rows.find((row) => row.date === '2026-11-12')?.extra === 46_674,
  'schedule must include the 12.11 extra',
)
assert(
  live.extra.rows.find((row) => row.date === '2026-11-13')?.extra === 150_000,
  'schedule must include the 13.11 extras',
)
assert(
  live.extra.rows.find((row) => row.date === '2026-12-13')?.extra === 122_800,
  'schedule must include the 13.12 extras',
)
assert(
  live.extra.rows.find((row) => row.date === '2026-12-30')?.extra === 745_000,
  'schedule must include the 30.12 extras',
)
assert(
  (live.extra.rows.find((row) => row.date === '2027-01-13')?.regular || 0) === 0,
  '13 January must already be paid from the 30 December extras',
)
assert(
  live.extra.rows.find((row) => row.date === '2027-02-13')?.regular === 45_823,
  '13 February must keep the 45823 installment',
)
assert(live.extra.payment === 45_823, `regular payment after 13.01.2027, got ${live.extra.payment}`)
assert(live.extra.endDate === '2029-05-13', `end date after 13.01.2027, got ${live.extra.endDate}`)
assert(live.forecast?.possible, 'median forecast must be possible')
assert(Array.isArray(live.forecast.rows) && live.forecast.rows.length > 1, 'forecast must have a path')
assert(live.forecast.rows[0].remaining === live.paid.remaining, 'forecast must start from current remaining')
assert(live.forecast.rows.at(-1).remaining === 0, 'median forecast must pay off')
assert(
  live.forecast.rows.length === live.forecast.extraMonths + 1,
  `forecast rows ${live.forecast.rows.length} vs extraMonths ${live.forecast.extraMonths}`,
)

console.log('term months', withTerm.extra.months, 'savings', withTerm.savings)
console.log('new payment', withPayment.extra.payment)
console.log('seeded remaining', live.paid.remaining, 'spent', live.paid.spent, 'end', live.extra.endDate)
console.log('ok', termMs.toFixed(2), 'ms')
