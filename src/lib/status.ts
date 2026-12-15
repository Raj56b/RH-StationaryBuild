import type { OrderStatus } from './types';

export interface StageInfo {
  id: OrderStatus;
  label: string;
  customerHint: string;
}

/** The 8 stages in order. `cancelled` sits outside the sequence. */
export const STAGES: StageInfo[] = [
  { id: 'order_received', label: 'Order Received', customerHint: 'We have your list and are pricing it.' },
  { id: 'quote_sent', label: 'Quote Sent', customerHint: 'Your quote is ready. Approve it to get started.' },
  { id: 'order_confirmed', label: 'Order Confirmed', customerHint: 'Thanks for approving. Work starts now.' },
  { id: 'purchasing', label: 'Purchasing Stationery', customerHint: 'We are buying the books and stationery.' },
  { id: 'covering', label: 'Covering & Labeling', customerHint: 'Books are being covered and name-labelled.' },
  { id: 'packed', label: 'Quality Check & Packed', customerHint: 'Checked against your list and packed.' },
  { id: 'out_for_delivery', label: 'Out for Delivery', customerHint: 'On the way to your door.' },
  { id: 'delivered', label: 'Delivered', customerHint: 'Delivered and ready for school.' },
];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  ...(Object.fromEntries(STAGES.map((s) => [s.id, s.label])) as Record<OrderStatus, string>),
  cancelled: 'Cancelled',
};

export function stageIndex(status: OrderStatus) {
  return STAGES.findIndex((s) => s.id === status);
}

export function nextStatus(status: OrderStatus): OrderStatus | null {
  const i = stageIndex(status);
  if (i < 0 || i >= STAGES.length - 1) return null;
  return STAGES[i + 1].id;
}

export const ACTIVE_STATUSES: OrderStatus[] = ['order_received', 'quote_sent', 'order_confirmed', 'purchasing', 'covering', 'packed', 'out_for_delivery'];
export const isActive = (s: OrderStatus) => ACTIVE_STATUSES.includes(s);

export type StatusTone = 'amber' | 'indigo' | 'sky' | 'emerald' | 'slate' | 'rose';

export function statusTone(status: OrderStatus): StatusTone {
  switch (status) {
    case 'order_received':
    case 'quote_sent':
      return 'amber';
    case 'order_confirmed':
    case 'purchasing':
    case 'covering':
    case 'packed':
      return 'indigo';
    case 'out_for_delivery':
      return 'sky';
    case 'delivered':
      return 'emerald';
    case 'cancelled':
      return 'rose';
    default:
      return 'slate';
  }
}
