import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserPlus,
  HeartHandshake,
  Calendar,
  CheckSquare,
  AlertTriangle,
  Package,
  CheckCircle2,
  Clock,
  ArrowRight,
  UserCheck,
  ShieldAlert,
  ArrowUpRight,
  Check,
  Radio,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../../api/client';
import { DueBadge } from '../../components/ui/OverdueBadge';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PriorityBadge } from '../../components/ui/PriorityBadge';
import { NavigationTab } from '../../components/layout/Sidebar';

interface DashboardProps {
  onNavigate: (tab: NavigationTab, entityId?: string, extra?: { filter?: string }) => void;
}

// Ordered pipeline stages read left-to-right as a lead matures. Colors move
// stone -> teal -> amber along that progression, with fixed endpoints for
// won/lost so the outcome colors never depend on where a status happens to
// fall in the object.
const STAGE_COLOR_SEQUENCE = [
  '#b2a482',
  '#426037',
  '#426037',
  '#319887',
  '#6098C6',
  '#AF7FA7',
  '#D59743',
  '#F59E0B',
  '#EA580C',
];
const FIXED_STATUS_COLOR: Record<string, string> = {
  Converted: '#27866B',
  Interested: '#319887',
  'Follow-up': '#D59743',
  'Not Interested': '#B45309',
  Lost: '#C75063',
};

const TASK_COLORS: Record<string, string> = {
  Pending: '#b2a482',
  'In Progress': '#426037',
  Completed: '#27866B',
  Overdue: '#C75063',
};

function getStatusColor(status: string, idx: number): string {
  return FIXED_STATUS_COLOR[status] || STAGE_COLOR_SEQUENCE[idx % STAGE_COLOR_SEQUENCE.length];
}

function ChartTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="bg-stone-900 text-stone-50 text-[11px] px-2.5 py-1.5 rounded-md shadow-lg">
      <span className="font-medium">{p.name}</span>
      <span className="text-stone-300"> — {p.value}</span>
    </div>
  );
}

const OperationsPage: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    setIsLoading(true);
    try {
      const res = await api.dashboard.getOverview();
      if (res.success) {
        setData(res.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Kept above the early returns below so hook order never changes between
  // the loading/error/loaded states.
  const taskChartData = useMemo(() => {
    const t = data?.taskOverview || {};
    return [
      { name: 'Pending', value: t.pending || 0 },
      { name: 'In Progress', value: t.inProgress || 0 },
      { name: 'Completed', value: t.completed || 0 },
      { name: 'Overdue', value: t.overdue || 0 },
    ];
  }, [data?.taskOverview]);

  if (isLoading) {
    return (
      <div className="vo-dashboard p-6 space-y-6 animate-pulse max-w-7xl mx-auto">
        <div className="h-6 w-48 bg-stone-200 rounded" />
        <div className="h-20 bg-stone-100 rounded-xl border border-stone-200" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-56 bg-stone-100 rounded-xl border border-stone-200" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
          {error || 'Unable to display dashboard.'}
        </div>
      </div>
    );
  }

  const { kpi, attention, leadDistribution, pipelineDistribution, memberPerformance, recentActivities } =
    data;

  const kpiItems = [
    // Row 1 (6 columns)
    { label: 'Total leads', value: kpi.totalLeads, icon: Users, tab: 'leads' as NavigationTab },
    {
      label: 'Unassigned Queries',
      value: kpi.unassignedLeadsCount ?? (attention.unassignedLeads?.length || 0),
      icon: ShieldAlert,
      tab: 'leads' as NavigationTab,
      filter: 'unassigned',
      danger: (kpi.unassignedLeadsCount ?? (attention.unassignedLeads?.length || 0)) > 0,
    },
    { label: 'New inquiries', value: kpi.newLeads, icon: UserPlus, tab: 'leads' as NavigationTab },
    {
      label: 'Interested',
      value: kpi.interestedLeads,
      icon: HeartHandshake,
      tab: 'leads' as NavigationTab,
    },
    {
      label: 'Follow-ups due',
      value: kpi.followUpsDueCount,
      icon: Calendar,
      tab: 'followups' as NavigationTab,
    },
    {
      label: 'Overdue follow-ups',
      value: kpi.followUpsOverdue ?? 0,
      icon: AlertTriangle,
      tab: 'followups' as NavigationTab,
      danger: (kpi.followUpsOverdue ?? 0) > 0,
    },
    // Row 2 (6 columns)
    { label: 'Converted', value: kpi.wonLeads ?? 0, icon: CheckCircle2, tab: 'leads' as NavigationTab },
    {
      label: 'Open quotations',
      value: (kpi.quotationsDraft ?? 0) + (kpi.quotationsSent ?? 0),
      icon: HeartHandshake,
      tab: 'quotations' as NavigationTab,
    },
    {
      label: 'Active tasks',
      value: kpi.activeTasksCount,
      icon: CheckSquare,
      tab: 'tasks' as NavigationTab,
    },
    {
      label: 'Overdue tasks',
      value: kpi.overdueTasksCount,
      icon: AlertTriangle,
      tab: 'tasks' as NavigationTab,
      danger: kpi.overdueTasksCount > 0,
    },
    {
      label: 'Active orders',
      value: kpi.activeOrdersCount,
      icon: Package,
      tab: 'orders' as NavigationTab,
    },
    {
      label: 'Completed orders',
      value: kpi.completedOrdersCount,
      icon: CheckCircle2,
      tab: 'orders' as NavigationTab,
    },
  ];

  const leadDistEntries = Object.entries(leadDistribution || {}) as [string, number][];
  const leadDistTotal = leadDistEntries.reduce((s, [, v]) => s + v, 0) || 1;
  const leadDistChartData = leadDistEntries.map(([status, count], idx) => ({
    name: status,
    value: count,
    color: getStatusColor(status, idx),
  }));

  const pipelineEntries = Object.entries(pipelineDistribution || {}) as [string, number][];
  const pipelineChartData = pipelineEntries
    .map(([status, count]) => ({ name: status, value: count }))
    .sort((a, b) => b.value - a.value);

  const taskTotal = taskChartData.reduce((s, d) => s + d.value, 0);

  const hasPipeline = pipelineEntries.length > 0;
  const hasMembers = memberPerformance?.length > 0;

  return (
    <div className="vo-dashboard p-6 space-y-6 ">
      <header className="flex items-end justify-between">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Operations overview</h2>
          <p className="text-xs text-stone-500 mt-0.5">Sales, follow-ups and orders</p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
          <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
          Live
        </div>
      </header>

      {/* KPI ticker */}
      <section className="vo-metrics">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {kpiItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  onNavigate(
                    item.tab,
                    undefined,
                    (item as any).filter ? { filter: (item as any).filter } : undefined,
                  )
                }
                data-metric={item.label}
                className="text-left p-3.5 hover:bg-stone-50 transition-colors group"
              >
                <div className="flex items-center gap-1.5 text-stone-400 group-hover:text-stone-600">
                  <Icon className="w-3 h-3" />
                  <span className="text-[10.5px] font-medium text-stone-500 group-hover:text-stone-700 truncate">
                    {item.label}
                  </span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span
                    className={` text-xl font-semibold tracking-tight ${
                      item.danger ? 'text-rose-700' : 'text-stone-900'
                    }`}
                  >
                    {item.value}
                  </span>
                  <ArrowUpRight className="w-3 h-3 text-stone-300 group-hover:text-stone-500 mb-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Pipeline + task composition */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-stone-900">Lead status distribution</h3>
            <span className="text-[11px] text-stone-400">{leadDistTotal} total</span>
          </div>
          {leadDistChartData.length === 0 ? (
            <p className="text-xs text-stone-400 py-10 text-center">No lead data yet</p>
          ) : (
            <div className="flex items-center gap-5">
              <div className="w-36 h-36 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={leadDistChartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={42}
                      outerRadius={64}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {leadDistChartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {leadDistChartData.map((d, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-stone-700 min-w-0">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: d.color }}
                      />
                      <span className="truncate">{d.name}</span>
                    </span>
                    <span className=" text-stone-900 font-medium shrink-0 ml-2">
                      {d.value}
                      <span className="text-stone-400 font-normal">
                        {' '}
                        · {Math.round((d.value / leadDistTotal) * 100)}%
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-stone-900">Task fulfillment</h3>
            <span className="text-[11px] text-stone-400">{taskTotal} logged</span>
          </div>
          {taskTotal === 0 ? (
            <p className="text-xs text-stone-400 py-10 text-center">No tasks logged yet</p>
          ) : (
            <div className="flex items-center gap-5">
              <div className="w-36 h-36 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={taskChartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={42}
                      outerRadius={64}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {taskChartData.map((entry, idx) => (
                        <Cell key={idx} fill={TASK_COLORS[entry.name]} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-1.5">
                {taskChartData.map((d, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-stone-700">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: TASK_COLORS[d.name] }}
                      />
                      {d.name}
                    </span>
                    <span className=" text-stone-900 font-medium">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pipeline funnel + member leaderboard */}
      {(hasPipeline || hasMembers) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {hasPipeline && (
            <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-stone-900 mb-4">Active pipeline by stage</h3>
              <div style={{ width: '100%', height: Math.max(pipelineChartData.length * 32, 120) }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pipelineChartData} layout="vertical" margin={{ left: 8, right: 16 }}>
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={110}
                      tick={{ fontSize: 11, fill: '#426037' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: '#F5F5F4' }} />
                    <Bar dataKey="value" fill="#426037" radius={[0, 4, 4, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {hasMembers && (
            <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-stone-900 mb-4">Member performance</h3>
              <div className="space-y-3">
                {memberPerformance.map((m: any) => {
                  const wins = Number(m.wins) || 0;
                  const losses = Number(m.losses) || 0;
                  const decided = wins + losses;
                  const winPct = decided > 0 ? Math.round((wins / decided) * 100) : 0;
                  return (
                    <div key={m.memberId}>
                      <div className="flex items-baseline justify-between text-xs mb-1">
                        <span className="font-medium text-stone-800">{m.memberName}</span>
                        <span className="text-stone-500 text-[11px]">
                          {m.leadsAssigned} leads · {wins}W / {losses}L
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${decided > 0 ? winPct : 4}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Attention required */}
      <section className="bg-white border border-stone-200 rounded-xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone-100">
          <div className="p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-sm font-medium text-stone-700 flex items-center gap-1.5">
                Overdue tasks - {attention.overdueTasks?.length || 0}
              </span>
              <button
                onClick={() => onNavigate('tasks')}
                className="text-[11px] font-medium text-stone-500 hover:text-stone-900 flex items-center gap-0.5"
              >
                All tasks <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {attention.overdueTasks?.length === 0 ? (
              <p className="text-xs text-stone-400 py-3 text-center">No overdue tasks</p>
            ) : (
              <div className="space-y-1.5">
                {attention.overdueTasks.map((t: any) => (
                  <div
                    key={t.id}
                    onClick={() => onNavigate('tasks')}
                    className="p-2.5 rounded-md border border-stone-150 border-stone-100 hover:border-rose-200 hover:bg-rose-50/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-md font-medium text-stone-900 line-clamp-1">{t.taskTitle}</p>
                      <DueBadge
                        dueDate={t.dueDate}
                        status={t.status}
                        isOverdue={t.isOverdue ?? true}
                        overdueDays={t.overdueDays || 1}
                      />
                    </div>
                    <div className="flex items-center gap-3 text-xs text-stone-500 mt-1">
                      <span>
                        Assignee:{' '}
                        <strong className="text-stone-700">{t.assignedToName || 'Unassigned'}</strong>
                      </span>
                      <span>·</span>
                      <span>Due {new Date(t.dueDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-sm font-medium text-stone-700 flex items-center gap-1.5">
                Follow-ups scheduled - {attention.followUpsDueToday?.length || 0}
              </span>
              <button
                onClick={() => onNavigate('followups')}
                className="text-[11px] font-medium text-stone-500 hover:text-stone-900 flex items-center gap-0.5"
              >
                All follow-ups <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {attention.followUpsDueToday?.length === 0 ? (
              <p className="text-xs text-stone-400 py-3 text-center">No follow-ups due today</p>
            ) : (
              <div className="space-y-1.5">
                {attention.followUpsDueToday.map((f: any) => (
                  <div
                    key={f.id}
                    onClick={() => onNavigate('followups')}
                    className="p-2.5 rounded-md border border-stone-100 hover:border-violet-200 hover:bg-violet-50/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-stone-900">{f.leadCompany || f.company}</p>
                      <StatusBadge status={f.type || f.status} />
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-stone-500 mt-1">
                      <span>{f.leadCode}</span>
                      <span>·</span>
                      <span className="text-violet-700 font-medium">
                        Due {new Date(f.dueAt || f.nextFollowUp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-sm font-medium text-stone-700 flex items-center gap-1.5">
                Unassigned Queries - {attention.unassignedLeads?.length || 0}
              </span>
              <button
                onClick={() => onNavigate('leads', undefined, { filter: 'unassigned' })}
                className="text-[11px] font-medium text-stone-500 hover:text-stone-900 flex items-center gap-0.5"
              >
                Route / Assign now <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {attention.unassignedLeads?.length === 0 ? (
              <p className="text-xs text-stone-400 py-3 text-center">All leads currently assigned</p>
            ) : (
              <div className="space-y-1.5">
                {attention.unassignedLeads.map((l: any) => (
                  <div
                    key={l.id}
                    onClick={() => onNavigate('leads', l.id, { filter: 'unassigned' })}
                    className="p-2.5 rounded-md border border-stone-100 hover:border-teal-200 hover:bg-teal-50/40 transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-stone-900 truncate">{l.company}</p>
                      <p className="text-[11px] text-stone-500 truncate">{l.productInterest}</p>
                    </div>
                    <PriorityBadge priority={l.priority} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-sm font-medium text-stone-700 flex items-center gap-1.5">
                Orders in processing - {attention.ordersNeedingAttention?.length || 0}
              </span>
              <button
                onClick={() => onNavigate('orders')}
                className="text-[11px] font-medium text-stone-500 hover:text-stone-900 flex items-center gap-0.5"
              >
                All orders <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {attention.ordersNeedingAttention?.length === 0 ? (
              <p className="text-xs text-stone-400 py-3 text-center">No orders awaiting dispatch</p>
            ) : (
              <div className="space-y-1.5">
                {attention.ordersNeedingAttention.map((o: any) => (
                  <div
                    key={o.id}
                    onClick={() => onNavigate('orders')}
                    className="p-2.5 rounded-md border border-stone-100 hover:border-indigo-200 hover:bg-indigo-50/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-stone-900">{o.orderCode}</span>
                      <StatusBadge status={o.orderStatus} />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-stone-500 mt-1">
                      <span>
                        {o.company} ({o.country})
                      </span>
                      <span className="font-semibold text-stone-900">
                        ₹{Number(o.orderValue).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent activity */}
      <section className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-md font-medium text-stone-900">Recent activity</h3>
          <Clock className="w-3.5 h-3.5 text-stone-400" />
        </div>
        <div className="space-y-0 divide-y divide-stone-100">
          {recentActivities?.slice(0, 10).map((act: any) => {
            const isLeadDone =
              act.action === 'Lead Completed' ||
              (act.entity === 'Lead' && /converted/i.test(`${act.action} ${act.details || ''}`));
            const isTaskDone =
              act.action === 'Task Completed' ||
              (act.entity === 'Task' && /completed/i.test(`${act.action} ${act.details || ''}`));
            const isSuccess = isLeadDone || isTaskDone;
            const title = isLeadDone ? 'Lead completed' : isTaskDone ? 'Task completed' : act.action;

            return (
              <div key={act.id} className="flex items-start gap-3 py-2.5 first:pt-5 last:pb-0">
                {/* <span
                  className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                    isSuccess ? 'bg-emerald-600 text-white' : 'bg-stone-100 text-stone-400'
                  }`}
                >
                  {isSuccess ? <Check className="w-2.5 h-2.5" strokeWidth={3} /> : (
                    <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
                  )}
                </span> */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={`text-sm font-medium ${isSuccess ? 'text-emerald-700' : 'text-stone-800'}`}
                    >
                      {title}
                    </p>
                    <span className="text-[10px] text-stone-400 shrink-0">
                      {new Date(act.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed line-clamp-2">
                    {act.details}
                  </p>
                  <div className="flex items-center gap-1.5 text-[10px] text-stone-400 mt-1">
                    <span>By {act.userName}</span>
                    <span>·</span>
                    <span>{act.entity}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

import {
  ShoppingBag,
  Wallet,
  Receipt,
  Target,
  ChevronRight,
  X,
  ArrowUpRight as Up,
  CalendarDays,
  AlertCircle,
} from 'lucide-react';
const money = (x) => '₹' + Number(x || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const short = (x) => (x >= 1000 ? '₹' + Number((x / 1000).toFixed(1)) + 'k' : money(x));
const total = (a, k) => a.reduce((sum, x) => sum + (Number(x[k]) || 0), 0);
const countTxt = (x, s) => x + ' ' + s + (x === 1 ? '' : 's');
const monthId = (d) => d.getFullYear() * 12 + d.getMonth();
import { useAuth } from '../../context/AuthContext';
import { loadSales, type SalesData } from './loadSales';
export function DashboardPage(props: DashboardProps) {
  const { hasPermission, user } = useAuth();
  const allowed = ['leads', 'orders', 'tasks', 'quotations', 'bills', 'followups'].every((name) =>
    hasPermission(name + '.view'),
  );
  if (!allowed) return <OperationsPage {...props} />;
  return <SalesWorkspace key={user?.id} {...props} showTeam={hasPermission('users.view')} />;
}
function SalesWorkspace({ onNavigate, showTeam }: DashboardProps & { showTeam: boolean }) {
  const [db, setData] = useState<SalesData | null>(null);
  const [failed, setFailed] = useState(false);
  const [refresh, update] = useState(0);
  const [mode, change] = useState('Sales');
  useEffect(() => {
    if (mode !== 'Sales') return;
    let active = true;
    setData(null);
    setFailed(false);
    loadSales(() => !active)
      .then((rows) => {
        if (active) setData(rows);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [refresh, mode]);
  if (mode === 'Operations')
    return (
      <div className="founder">
        <div className="f-head">
          <h1>Operations</h1>
          <div className="f-toggle">
            <button onClick={() => change('Sales')}>Sales</button>
            <button aria-pressed="true">Operations</button>
          </div>
        </div>
        <OperationsPage onNavigate={onNavigate} />
      </div>
    );
  if (!db)
    return (
      <div className="vo-info" role="status">
        {failed
          ? 'Sales totals are unavailable. No partial totals are shown.'
          : 'Loading sales records…'}
        {failed && <button onClick={() => update((v) => v + 1)}>Retry</button>}
        <button onClick={() => change('Operations')}>Operations</button>
      </div>
    );
  return (
    <SalesView
      onNavigate={onNavigate}
      db={db}
      showTeam={showTeam}
      change={change}
      refresh={() => update((v) => v + 1)}
    />
  );
}
function SalesView({
  onNavigate,
  db,
  showTeam,
  change,
  refresh,
}: DashboardProps & {
  db: SalesData;
  showTeam: boolean;
  change: (s: string) => void;
  refresh: () => void;
}) {
  const mode = 'Sales';
  const [group, by] = useState('Month'),
    [panel, open] = useState(null);
  const close = React.useRef<HTMLButtonElement>(null),
    last = React.useRef<HTMLElement>(null);
  useEffect(() => {
    if (!panel) return;
    last.current = document.activeElement as HTMLElement;
    close.current?.focus();
    const handle = (e) => {
      if (e.key === 'Escape') open(null);
      if (e.key === 'Tab') {
        const list = Array.from(
          close.current.closest('section').querySelectorAll<HTMLButtonElement>('button'),
        );
        if (e.shiftKey && document.activeElement === list[0]) {
          e.preventDefault();
          list.at(-1).focus();
        } else if (!e.shiftKey && document.activeElement === list.at(-1)) {
          e.preventDefault();
          list[0].focus();
        }
      }
    };
    document.addEventListener('keydown', handle);
    return () => {
      document.removeEventListener('keydown', handle);
      last.current?.focus();
    };
  }, [panel]);
  const today = new Date(),
    nowId = monthId(today);
  const orders = db.orders.filter(
    (o) => (!o.currency || o.currency === 'INR') && !['Cancelled', 'Draft'].includes(o.orderStatus),
  );
  const bills = db.bills.filter((b) => (!b.currency || b.currency === 'INR') && !['void', 'draft'].includes(b.status));
  const leads = db.leads.filter(
    (l) => !l.customerId && !['Lost', 'Converted', 'Not Interested', 'Closed'].includes(l.leadStatus),
  );
  const paid = bills.filter((b) => +b.amountPaid > 0),
    due = bills.filter((b) => +b.amountDue > 0);
  const sales = total(orders, 'totalAmount'),
    received = total(paid, 'amountPaid'),
    pending = total(due, 'amountDue'),
    potential = total(leads, 'estimatedValue');
  const cards: [string, number, string, typeof ShoppingBag, NavigationTab, any[], string][] = [
    [
      'Orders booked',
      sales,
      countTxt(orders.length, 'order') +
        ' · ' +
        money(orders.length ? sales / orders.length : 0) +
        ' avg',
      ShoppingBag,
      'orders',
      orders,
      'totalAmount',
    ],
    [
      'Payments received',
      received,
      pending + received
        ? ((100 * received) / (pending + received)).toFixed(1) + '% of billed value'
        : 'No bills issued',
      Wallet,
      'bills',
      paid,
      'amountPaid',
    ],
    ['Payments due', pending, countTxt(due.length, 'unpaid bill'), Receipt, 'bills', due, 'amountDue'],
    [
      'Open pipeline',
      potential,
      countTxt(leads.length, 'open lead') + ' · estimated',
      Target,
      'leads',
      leads,
      'estimatedValue',
    ],
  ];
  const show = (title, tab, rows, key) => open({ title, tab, rows, key });
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth() - 5 + i, 1);
    return {
      label: d.toLocaleString('en-US', { month: 'short' }),
      title: d.toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      rows: orders.filter((o) => monthId(new Date(o.createdDate)) === monthId(d)),
    };
  });
  const rank = (k) =>
    Array.from(new Set<string>(orders.map((o) => o[k] || 'Unassigned')))
      .map((label) => ({
        label,
        title: label,
        rows: orders.filter((o) => (o[k] || 'Unassigned') === label),
      }))
      .sort((a, b) => total(b.rows, 'totalAmount') - total(a.rows, 'totalAmount'));
  const series = group === 'Month' ? months : rank('country').slice(0, 5);
  const amounts = series.map((x) => total(x.rows, 'totalAmount')),
    peak = Math.max(1, ...amounts),
    step = Math.pow(10, Math.max(0, Math.floor(Math.log10(peak)) - 1)) * 5,
    axis = Math.ceil(peak / step) * step || 1;
  const stages: [string, string, string[]][] = [
    ['New inquiries', '#289879', ['New', 'New Lead', 'Verification']],
    ['Qualified & interested', '#6a62b5', ['Interested', 'Qualified', 'Contacted']],
    ['Follow-up & sample', '#dfa043', ['Follow-up', 'Sample', 'Sample Sent', 'Sample Requested']],
    ['Quote & negotiation', '#cc6478', ['Quotation Sent', 'Negotiation']],
  ];
  const rest = leads.filter((l) => !stages.some((x) => x[2].includes(l.leadStatus)));
  if (rest.length) stages.push(['Other open leads', '#7a8786', rest.map((l) => l.leadStatus)]);
  let pos = 0;
  const parts = stages.map(([title, color, states]) => {
    const rows = leads.filter((l) => states.includes(l.leadStatus)),
      amount = total(rows, 'estimatedValue'),
      start = pos;
    pos += potential ? (100 * amount) / potential : 0;
    return { title, color, rows, amount, start, end: pos };
  });
  const late = db.followUps.filter((f) => f.status === 'Pending' && new Date(f.dueAt) < today);
  const upcoming = db.followUps.filter(
    (f) =>
      f.status === 'Pending' &&
      new Date(f.dueAt) >= today &&
      new Date(f.dueAt).toDateString() === today.toDateString(),
  );
  const queue: [string, any[], NavigationTab][] = [
    ['Overdue follow-ups', late, 'followups'],
    ['Due today', upcoming, 'followups'],
    ['Unassigned leads', leads.filter((l) => !l.assignedMemberId), 'leads'],
    [
      'Overdue tasks',
      db.tasks.filter(
        (t) =>
          (t.isOverdue ?? new Date(t.dueDate) < today) && !['Completed', 'Cancelled'].includes(t.status),
      ),
      'tasks',
    ],
  ];
  const converted = db.leads.filter((l) => l.customerId || l.leadStatus === 'Converted');
  const quoted = db.quotations.filter(
    (q) => ['Draft', 'Sent'].includes(q.status) && (!q.currency || q.currency === 'INR'),
  );
  const won = db.quotations.filter((q) => q.status === 'Accepted');
  const reps = rank('assignedMemberName');
  return (
    <div className="founder">
      <div className="f-head">
        <div>
          <h1>{mode === 'Sales' ? 'Sales overview' : 'Operations'}</h1>
          <p>
            {today.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            {mode === 'Sales' ? ' · INR only' : ''}
          </p>
        </div>
        <div className="f-toggle">
          <button onClick={refresh}>Refresh</button>
          {['Sales', 'Operations'].map((t) => (
            <button key={t} aria-pressed={mode === t} onClick={() => change(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      {
        <>
          <div className="f-kpis">
            {cards.map(([title, value, note, Icon, tab, rows, key]) => (
              <button key={title} onClick={() => show(title, tab, rows, key)}>
                <span>
                  <Icon size={17} />
                  {title}
                  <Up size={15} />
                </span>
                <strong>{money(value)}</strong>
                <small>{note}</small>
              </button>
            ))}
          </div>
          <div className="f-layout">
            <section>
              <div className="f-top">
                <div>
                  <h2>Booked sales</h2>
                  <p>
                    {group === 'Month'
                      ? 'Last 6 months · current month to date'
                      : 'Top 5 markets · all orders'}
                  </p>
                </div>
                <div className="f-toggle">
                  {['Month', 'Market'].map((t) => (
                    <button key={t} aria-pressed={group === t} onClick={() => by(t)}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              {group === 'Month' ? (
                <div className="f-bars">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div className="f-tick" key={i} style={{ bottom: i * 25 + '%' }}>
                      <span>{short((axis * i) / 4)}</span>
                    </div>
                  ))}
                  {series.map((item, i) => (
                    <button
                      key={item.title}
                      title={item.title + ' · ' + money(amounts[i])}
                      onClick={() => show(item.title, 'orders', item.rows, 'totalAmount')}
                    >
                      <span style={{ height: (100 * amounts[i]) / axis + '%' }}>
                        <b>{short(amounts[i])}</b>
                      </span>
                      <em>{item.label}</em>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="f-market">
                  {series.map((item, i) => (
                    <button
                      key={item.label}
                      onClick={() => show(item.title, 'orders', item.rows, 'totalAmount')}
                    >
                      <span>{item.label}</span>
                      <i>
                        <b style={{ width: (100 * amounts[i]) / peak + '%' }} />
                      </i>
                      <strong>{money(amounts[i])}</strong>
                    </button>
                  ))}
                </div>
              )}
              <div className="f-bottom">
                <span>
                  {group === 'Month' ? '6-month total' : 'Top 5 total'}{' '}
                  <b>{money(amounts.reduce((x, y) => x + y, 0))}</b>
                </span>
                <button onClick={() => onNavigate('orders')}>
                  All orders <ChevronRight size={14} />
                </button>
              </div>
            </section>
            <section className="f-pipe">
              <div className="f-top">
                <div>
                  <h2>Pipeline by stage</h2>
                  <p>Estimated value of open inquiries</p>
                </div>
              </div>
              <div className="f-donut">
                <svg viewBox="0 0 120 120" role="img" aria-label="Open pipeline by estimated value">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#f2f3f1" strokeWidth="15" />
                  {parts.map(
                    (x) =>
                      x.amount > 0 && (
                        <circle
                          key={x.title}
                          cx="60"
                          cy="60"
                          r="50"
                          pathLength="100"
                          transform="rotate(-90 60 60)"
                          fill="none"
                          stroke={x.color}
                          strokeWidth="15"
                          strokeDasharray={Math.max(0, x.end - x.start - 0.7) + ' 100'}
                          strokeDashoffset={-x.start}
                        >
                          <title>
                            {x.title} · {money(x.amount)}
                          </title>
                        </circle>
                      ),
                  )}
                </svg>
                <div>
                  <b>{short(potential)}</b>
                  <small>{countTxt(leads.length, 'lead')}</small>
                </div>
              </div>
              {parts.map((x) => (
                <button
                  className="f-legend"
                  key={x.title}
                  onClick={() => show(x.title, 'leads', x.rows, 'estimatedValue')}
                >
                  <i style={{ background: x.color }} />
                  {x.title}
                  <span>{x.rows.length}</span>
                  <b>{money(x.amount)}</b>
                </button>
              ))}
            </section>
            <section>
              <div className="f-top">
                <div>
                  <h2>Sales by owner</h2>
                  <p>Booked orders and share of sales</p>
                </div>
                {showTeam && (
                  <button onClick={() => onNavigate('team')}>
                    Team <ChevronRight size={14} />
                  </button>
                )}
              </div>
              {reps.map((r, i) => (
                <button
                  className="f-rep"
                  key={r.label}
                  onClick={() => show(r.label, 'orders', r.rows, 'totalAmount')}
                >
                  <strong>{r.label}</strong>
                  <span>{countTxt(r.rows.length, 'order')}</span>
                  <i>
                    <b
                      style={{
                        width: (100 * total(r.rows, 'totalAmount')) / (sales || 1) + '%',
                        background: ['#258e71', '#7a6bc2', '#ce8d31'][i % 3],
                      }}
                    />
                  </i>
                  <span>{Math.round((100 * total(r.rows, 'totalAmount')) / (sales || 1))}%</span>
                  <b>{money(total(r.rows, 'totalAmount'))}</b>
                </button>
              ))}
            </section>
            <section>
              <div className="f-top">
                <h2>Needs attention</h2>
                <AlertCircle size={18} color="#be6034" />
              </div>
              {queue.map(([label, rows, tab]) => (
                <button key={label} className="f-queue" onClick={() => show(label, tab, rows, null)}>
                  <b>{rows.length}</b>
                  {label}
                  <ChevronRight size={15} />
                </button>
              ))}
            </section>
          </div>
          <div className="f-snapshot">
            <button onClick={() => show('Converted leads', 'leads', converted, null)}>
              <small>Lead conversion</small>
              <b>{((100 * converted.length) / (db.leads.length || 1)).toFixed(1)}%</b>
              <span>
                {converted.length} of {db.leads.length} leads converted
              </span>
            </button>
            <button onClick={() => show('Open quotations', 'quotations', quoted, 'totalAmount')}>
              <small>Open quotations</small>
              <b>{money(total(quoted, 'totalAmount'))}</b>
              <span>{quoted.length} draft or sent quotes</span>
            </button>
            <button onClick={() => show('Accepted quotations', 'quotations', won, null)}>
              <small>Quotes accepted</small>
              <b>
                {won.length} / {db.quotations.length}
              </b>
              <span>Across all quotation statuses</span>
            </button>
          </div>
        </>
      }
      {panel && (
        <div className="f-scrim" onClick={() => open(null)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label={panel.title}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="f-top">
              <div>
                <h2>{panel.title}</h2>
                <p>
                  {countTxt(panel.rows.length, 'record')}
                  {panel.key ? ' · ' + money(total(panel.rows, panel.key)) : ''}
                </p>
              </div>
              <button ref={close} aria-label="Close" onClick={() => open(null)}>
                <X size={19} />
              </button>
            </div>
            {panel.rows.length === 0 && <p>No matching records.</p>}
            {panel.rows.map((r) => (
              <div className="f-record" key={r.id}>
                <div>
                  <strong>{r.taskTitle || r.leadCompany || r.company || r.companyName || r.name}</strong>
                  <p>
                    {[
                      r.billCode || r.quotationCode || r.orderCode || r.taskCode || r.leadCode,
                      r.productInterest || r.products || r.title || r.type,
                      r.leadStatus || r.status || r.orderStatus,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <b>
                  {panel.key
                    ? money(r[panel.key])
                    : r.dueAt || r.dueDate
                      ? new Date(r.dueAt || r.dueDate).toLocaleDateString('en-GB')
                      : r.assignedMemberName || r.assignedToName || 'Unassigned'}
                </b>
              </div>
            ))}
            <button className="f-link" onClick={() => onNavigate(panel.tab)}>
              Open {panel.tab === 'followups' ? 'follow-ups' : panel.tab}
              <Up size={15} />
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
