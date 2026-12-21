import React from 'react';
import { StatusBadge } from './StatusBadge';
export function PriorityBadge({ priority, className = '' }: { priority: string; className?: string }) {
  return <StatusBadge status={priority} className={'priority ' + className} />;
}
