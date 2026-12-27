'use client';

import Link from 'next/link';

import s from './home.module.css';
import type { CostsData } from './CostsView';
import { monthName, shortVnd } from '@/lib/costs/summary';
import { useOwnerData } from '@/lib/useOwnerData';

/** One line with this month's bill, for the owner only. Hidden until billing has this month. */
export default function CostLine() {
  // Any error: no line is better than a wrong one.
  const { data } = useOwnerData<CostsData>('costs');

  const m = data?.summary;
  if (!m || !data.billingReady || m.lastDay === null) return null;
  const over = m.budget > 0 && m.total > m.budget;
  return (
    <p className={`${s.costLine} num`}>
      <Link href="/costs">
        {monthName(m.month)} {shortVnd(m.total)}
        {m.budget > 0 && ` · ${Math.round(m.budgetPct)}% of budget`}
        {over && ' · over'}
      </Link>
    </p>
  );
}
