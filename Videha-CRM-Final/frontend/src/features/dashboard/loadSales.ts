import { api } from '../../api/client';
import type { Order, Lead, Bill, Task, Quotation, FollowUp } from '../../types/crm';
export type SalesData = {
  orders: Order[];
  bills: Bill[];
  tasks: Task[];
  followUps: FollowUp[];
  leads: Lead[];
  quotations: Quotation[];
};
type Page<T> = { success: boolean; totalPages: number; total: number; data?: T[]; items?: T[] };
async function collect<T extends { id: string }>(
  get: (params: { page: number; limit: number }) => Promise<Page<T>>,
  cancelled: () => boolean,
) {
  const records = new Map<string, T>();
  for (let page = 1; page <= 100; page++) {
    if (cancelled()) throw new Error('View closed');
    const result = await get({ page, limit: 100 });
    const rows = result.items ?? result.data;
    if (!result.success || !Array.isArray(rows) || !Number.isFinite(result.totalPages))
      throw new Error('Incomplete response');
    for (const row of rows) records.set(row.id, row);
    if (page >= result.totalPages) {
      if (records.size !== result.total) throw new Error('List changed while loading');
      return Array.from(records.values());
    }
  }
  throw new Error('Too many pages for a client-side summary');
}
export async function loadSales(cancelled: () => boolean): Promise<SalesData> {
  try {
    const res = await api.dashboard.getSalesOverview();
    if (cancelled()) throw new Error('View closed');
    if (res.success && res.data) {
      return res.data;
    }
  } catch (err: any) {
    if (err?.message === 'View closed') throw err;
    // Fall back to paginated collection if /api/dashboard/sales is unavailable
  }

  const [orders, bills, tasks, followUps, leads, quotations] = await Promise.all([
    collect<Order>((p) => api.orders.getOrders(p), cancelled),
    collect<Bill>((p) => api.bills.getBills({ ...p, sync: false }), cancelled),
    collect<Task>((p) => api.tasks.getTasks({ ...p, view: 'all' }), cancelled),
    collect<FollowUp>((p) => api.followUps.getFollowUps({ ...p, schedule: 'all' }), cancelled),
    collect<Lead>((p) => api.leads.getLeads(p), cancelled),
    collect<Quotation>((p) => api.quotations.getQuotations(p), cancelled),
  ]);
  return { orders, bills, tasks, followUps, leads, quotations };
}
