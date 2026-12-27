'use client';

import HealthView, { type HealthData } from '@/components/HealthView';
import OwnerPage from '@/components/OwnerPage';
import s from '@/components/health.module.css';

export default function HealthPage() {
  return <OwnerPage<HealthData> place="health" styles={s} View={HealthView} />;
}
