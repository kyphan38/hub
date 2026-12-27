'use client';

import CostsView, { type CostsData } from '@/components/CostsView';
import OwnerPage from '@/components/OwnerPage';
import s from '@/components/costs.module.css';

export default function CostsPage() {
  return <OwnerPage<CostsData> place="costs" styles={s} View={CostsView} />;
}
