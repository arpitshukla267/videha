import { useViewPreference } from '../../components/ui/useViewPreference';
import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Download,
  Upload,
  Phone,
  Mail,
  MessageSquare,
  Clock,
  Send,
  Trash2,
  CheckCircle2,
  FileSpreadsheet,
  MapPin,
  LayoutGrid,
  List,
  Kanban,
  Sliders,
  UserCheck,
  ChevronRight,
  ChevronLeft,
  PhoneCall,
  PhoneOff,
  PhoneMissed,
} from 'lucide-react';
import { api } from '../../api/client';
import {
  Lead,
  User as CrmUser,
  LeadStatus,
  Priority,
  LeadActivity,
  LeadNote,
  CallLog,
  CallChannel,
  CallDirection,
  CallOutcome,
  InterestLevel,
  Department,
  LeadPipelineMeta,
} from '../../types/crm';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PriorityBadge } from '../../components/ui/PriorityBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { DateTimePicker } from '../../components/ui/DateTimePicker';
import { useAuth } from '../../context/AuthContext';
import { CRM_COUNTRIES } from '../../constants/countries';
import { refreshNotifications } from '../../lib/notifications';
import { handleConflictWithReload, alertSaveError } from '../../lib/apiErrors';
import { createClientRequestId as generateClientRequestId } from '../../lib/clientRequestId';
import { ImportWizard } from '../../components/import/ImportWizard';
import { ListStatePanel, ownScopeEmptyCopy } from '../../components/ui/ListStatePanel';
import { LIST_PAGE_SIZE } from '../../lib/pagination';

const LEAD_SOURCES = [
  { value: 'Website RFQ', label: 'Website RFQ' },
  { value: 'Product Page Direct', label: 'Product Page Direct' },
  { value: 'WhatsApp', label: 'WhatsApp' },
  { value: 'Referral', label: 'Buyer Referral' },
  { value: 'Country', label: 'Country Lead' },
  { value: 'Trade Fair', label: 'Trade Fair / Gulfood' },
  { value: 'LinkedIn', label: 'LinkedIn B2B' },
  { value: 'Direct Inquiry', label: 'Trade Inquiry' },
  { value: 'Cold Outreach', label: 'Cold Outreach' },
];

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
  { value: 'Urgent', label: 'Urgent' },
];

const CALL_CHANNEL_OPTIONS: { value: CallChannel; label: string }[] = [
  { value: 'phone', label: 'Phone Call' },
  { value: 'whatsapp', label: 'WhatsApp Call / Chat' },
  { value: 'email', label: 'Email' },
  { value: 'video', label: 'Video Call (Zoom/Meet)' },
  { value: 'in_person', label: 'In-person Meeting' },
];

const CALL_DIRECTION_OPTIONS: { value: CallDirection; label: string }[] = [
  { value: 'outbound', label: 'Outbound (we called)' },
  { value: 'inbound', label: 'Inbound (they called)' },
];

const CALL_OUTCOME_OPTIONS: { value: CallOutcome; label: string; pickedUp?: boolean }[] = [
  { value: 'picked_up', label: 'Picked up / Connected', pickedUp: true },
  { value: 'not_picked_up', label: 'Not picked up', pickedUp: false },
  { value: 'busy', label: 'Line busy', pickedUp: false },
  { value: 'voicemail', label: 'Voicemail left', pickedUp: false },
  { value: 'wrong_number', label: 'Wrong number', pickedUp: false },
  { value: 'switched_off', label: 'Switched off', pickedUp: false },
  { value: 'callback_requested', label: 'Callback requested', pickedUp: false },
  { value: 'no_answer', label: 'No answer', pickedUp: false },
];

const INTEREST_LEVEL_OPTIONS: { value: InterestLevel; label: string }[] = [
  { value: 'hot', label: 'Hot — ready to buy' },
  { value: 'warm', label: 'Warm — evaluating' },
  { value: 'cold', label: 'Cold — early stage' },
  { value: 'none', label: 'Not assessed' },
];

const OUTCOME_LABELS: Record<CallOutcome, string> = {
  picked_up: 'Picked up',
  not_picked_up: 'Not picked up',
  busy: 'Busy',
  voicemail: 'Voicemail',
  wrong_number: 'Wrong number',
  switched_off: 'Switched off',
  callback_requested: 'Callback requested',
  no_answer: 'No answer',
};

type CallLogForm = {
  pickedUp: boolean | null;
  channel: CallChannel;
  direction: CallDirection;
  outcome: CallOutcome;
  durationMinutes: string;
  spokeWith: string;
  interestLevel: InterestLevel;
  disposition: string;
  notes: string;
  nextFollowUp: string;
  followUpRequired: boolean;
};

const emptyCallForm = (): CallLogForm => ({
  pickedUp: null,
  channel: 'phone',
  direction: 'outbound',
  outcome: 'picked_up',
  durationMinutes: '',
  spokeWith: '',
  interestLevel: 'none',
  disposition: '',
  notes: '',
  nextFollowUp: '',
  followUpRequired: false,
});

function buildWhatsAppExportLink(
  lead: {
    name?: string;
    phoneNumber?: string;
    whatsAppNumber?: string;
    product?: string;
    productInterest?: string;
    quantity?: string;
    grade?: string;
    company?: string;
  },
  senderName?: string,
): string | null {
  const raw = lead.whatsAppNumber || lead.phoneNumber || '';
  const clean = raw.replace(/[^0-9]/g, '');
  if (!clean) return null;
  const leadName = lead.name?.trim() || 'Valued Buyer';
  const product = lead.product || lead.productInterest || 'agro commodities';
  const rep = senderName?.trim() || 'Videha Overseas Export Team';
  const qty = lead.quantity ? ` for ${lead.quantity}` : '';
  const grade = lead.grade ? ` (${lead.grade})` : '';

  const message = `Hello ${leadName},\n\nThank you for reaching out to Videha Overseas regarding ${product}.\n\nThis is ${rep} from Videha Overseas. I would be glad to share our export product catalog, FOB/CIF pricing, and shipment schedules${qty}${grade}.\n\nPlease let us know your required delivery schedule and destination port.\n\nBest regards,\n${rep}\nVideha Overseas | Global Agro Exports`;

  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export const PIPELINE_STAGES: LeadStatus[] = [
  'New Lead',
  'Verification',
  'Qualified',
  'Quotation Sent',
  'Follow-up',
  'Sample',
  'Negotiation',
  'Confirmed Order',
  'Payment',
  'Shipment',
  'Closed',
];

const CONTAINER_TYPES = [
  { value: '20ft FCL', label: '20ft FCL' },
  { value: '40ft FCL', label: '40ft FCL' },
  { value: 'LCL', label: 'LCL' },
];

const INCOTERM_OPTIONS = [
  { value: 'CIF', label: 'CIF' },
  { value: 'FOB', label: 'FOB' },
  { value: 'CFR', label: 'CFR' },
  { value: 'EXW', label: 'EXW' },
  { value: 'DDP', label: 'DDP' },
];

type LeadDraft = {
  leadStatus: LeadStatus;
  priority: Priority;
  assignedMemberId: string;
  nextFollowUp: string;
  lostReason: string;
  name: string;
  company: string;
  phoneNumber: string;
  whatsAppNumber: string;
  email: string;
  country: string;
  product: string;
  productInterest: string;
  grade: string;
  quantity: string;
  packaging: string;
  port: string;
  incoterm: string;
  sampleRequired: boolean | string;
  containerType: string;
  leadSource: string;
  notes: string;
  departmentId: string;
};

const emptyLeadForm = {
  name: '',
  company: '',
  phoneNumber: '',
  whatsAppNumber: '',
  email: '',
  country: 'United Arab Emirates',
  product: 'Makhana / Foxnut',
  productInterest: 'Makhana / Foxnut',
  grade: '5 Suta Plus / Handpicked',
  quantity: '10 MT',
  packaging: 'Custom Cartons',
  port: '',
  incoterm: 'CIF',
  sampleRequired: false,
  containerType: '20ft FCL',
  leadSource: 'Website RFQ' as const,
  leadStatus: 'New Lead' as LeadStatus,
  priority: 'Medium' as Priority,
  assignedMemberId: '',
  departmentId: '',
  nextFollowUp: '',
  notes: '',
};

function leadToDraft(lead: Lead): LeadDraft {
  const followUp = lead.nextFollowUp ? String(lead.nextFollowUp).slice(0, 10) : '';
  return {
    leadStatus: lead.leadStatus || 'New Lead',
    priority: lead.priority,
    assignedMemberId: lead.assignedMemberId || '',
    nextFollowUp: followUp,
    lostReason: lead.lostReason || '',
    name: lead.name || '',
    company: lead.company || '',
    phoneNumber: lead.phoneNumber || '',
    whatsAppNumber: lead.whatsAppNumber || '',
    email: lead.email || '',
    country: lead.country || '',
    product: lead.product || lead.productInterest || '',
    productInterest: lead.productInterest || lead.product || '',
    grade: lead.grade || '',
    quantity: lead.quantity || '',
    packaging: lead.packaging || '',
    port: lead.port || lead.destinationPort || '',
    incoterm: lead.incoterm || lead.tradeIncoTerms || '',
    sampleRequired: lead.sampleRequired ?? false,
    containerType: lead.containerType || '20ft FCL',
    leadSource: lead.leadSource || 'Website RFQ',
    notes: lead.notes || '',
    departmentId: lead.departmentId || '',
  };
}

type LeadsPageProps = {
  focusLeadId?: string | null;
  onFocusConsumed?: () => void;
  initialMemberFilter?: string | null;
  onFilterConsumed?: () => void;
};

export const LeadsPage: React.FC<LeadsPageProps> = ({
  focusLeadId,
  onFocusConsumed,
  initialMemberFilter,
  onFilterConsumed,
}) => {
  const { user, hasPermission } = useAuth();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(LIST_PAGE_SIZE);

  // View Mode: Cards, Table, or Pipeline (Kanban)
  const [sortBy, setSortBy] = useState('default');
  const [viewMode, setViewMode] = useViewPreference('LeadsPage', [
    'cards',
    'table',
    'pipeline',
  ] as const);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [countryFilter, setCountryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [memberFilter, setMemberFilter] = useState(initialMemberFilter || 'all');

  useEffect(() => {
    if (initialMemberFilter) {
      setMemberFilter(initialMemberFilter);
      if (onFilterConsumed) {
        onFilterConsumed();
      }
    }
  }, [initialMemberFilter, onFilterConsumed]);

  // Team Members & Departments
  const [teamMembers, setTeamMembers] = useState<CrmUser[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [pipelineMeta, setPipelineMeta] = useState<LeadPipelineMeta | null>(null);
  const [isConverting, setIsConverting] = useState(false);

  // Assignment rules Modal State
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [assignmentConfig, setAssignmentConfig] = useState<any>(null);
  const [isLoadingAssignment, setIsLoadingAssignment] = useState(false);
  const [isSavingAssignment, setIsSavingAssignment] = useState(false);
  const [newCountryRule, setNewCountryRule] = useState({ country: '', userId: '' });
  const [newProductRule, setNewProductRule] = useState({ product: '', userId: '' });

  // Export Modal State
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportTarget, setExportTarget] = useState<'all' | 'specific'>('specific');
  const [exportMemberId, setExportMemberId] = useState('');
  const [exportStatus, setExportStatus] = useState('all');
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);

  // Create Lead Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createRequestId, setCreateRequestId] = useState(generateClientRequestId);
  const [newLeadForm, setNewLeadForm] = useState(emptyLeadForm);
  const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);

  // Lead Details Modal State
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [leadDetail, setLeadDetail] = useState<{
    lead: Lead;
    activities: LeadActivity[];
    notes: LeadNote[];
    callLogs: CallLog[];
  } | null>(null);
  const [leadDraft, setLeadDraft] = useState<LeadDraft | null>(null);
  const [isSavingDetail, setIsSavingDetail] = useState(false);
  const [detailDirty, setDetailDirty] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);
  const [callForm, setCallForm] = useState<CallLogForm>(emptyCallForm);
  const [isSubmittingCall, setIsSubmittingCall] = useState(false);
  const [quickCallLead, setQuickCallLead] = useState<Lead | null>(null);

  const countryOptions = CRM_COUNTRIES.map((c) => ({ value: c, label: c }));
  const manualStatuses =
    pipelineMeta?.pipelineStatuses && pipelineMeta.pipelineStatuses.length > 0
      ? pipelineMeta.pipelineStatuses
      : PIPELINE_STAGES;
  const statusOptions = manualStatuses.map((s) => ({ value: s, label: s }));
  const memberOptions = teamMembers.map((m) => ({
    value: m.id,
    label: m.name,
    description: m.roleDisplayName || m.roleName,
  }));
  const departmentOptions = [
    { value: '', label: 'None' },
    ...departments.map((d) => ({ value: d.id, label: d.name })),
  ];
  const countryFilterOptions = [{ value: 'all', label: 'All Countries' }, ...countryOptions];
  const statusFilterOptions = [{ value: 'all', label: 'All Statuses' }, ...statusOptions];
  const priorityFilterOptions = [
    { value: 'all', label: 'All Priorities' },
    { value: 'Urgent', label: 'Urgent' },
    { value: 'High', label: 'High' },
    { value: 'Medium', label: 'Medium' },
    { value: 'Low', label: 'Low' },
  ];
  const memberFilterOptions = [
    { value: 'all', label: 'All Team Members' },
    { value: 'unassigned', label: 'Unassigned Leads' },
    ...memberOptions,
  ];

  // Load team members & departments
  useEffect(() => {
    api.users
      .getTeamDirectory()
      .then((res) => {
        if (res.success) {
          setTeamMembers(res.data as CrmUser[]);
          if (res.data.length > 0 && !exportMemberId) {
            setExportMemberId(res.data[0].id);
          }
        }
      })
      .catch(() => {
        if (user) {
          setTeamMembers([
            {
              id: user.id,
              name: user.name,
              email: user.email,
              roleName: user.roleName,
              roleDisplayName: user.roleName,
            } as CrmUser,
          ]);
        }
      });

    api.departments
      .getDepartments('active')
      .then((res) => {
        if (res.success) setDepartments(res.data);
      })
      .catch(() => {});

    api.meta
      .getLeadPipeline()
      .then((res) => {
        if (res.success) setPipelineMeta(res.data);
      })
      .catch(() => {});
  }, []);

  // Fetch leads
  const fetchLeads = async (page = currentPage) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await api.leads.getLeads({
        search,
        status: statusFilter,
        country: countryFilter,
        priority: priorityFilter,
        assignedMemberId: memberFilter,
        page,
        limit,
      });
      if (res.success) {
        const sorted = [...res.items].sort((a, b) => {
          const aConv = a.leadStatus === 'Converted' || Boolean(a.customerId || a.convertedAt) ? 1 : 0;
          const bConv = b.leadStatus === 'Converted' || Boolean(b.customerId || b.convertedAt) ? 1 : 0;
          return aConv - bConv;
        });
        if (sortBy !== 'default')
          sorted.sort((a, b) =>
            sortBy === 'value'
              ? (Number(b.estimatedValue) || 0) - (Number(a.estimatedValue) || 0)
              : sortBy === 'follow'
                ? Date.parse(a.nextFollowUp || '2100-01-01') - Date.parse(b.nextFollowUp || '2100-01-01')
                : ['Urgent', 'High', 'Medium', 'Low'].indexOf(a.priority) -
                  ['Urgent', 'High', 'Medium', 'Low'].indexOf(b.priority),
          );
        setLeads(sorted);
        setTotalLeads(res.total);
        setCurrentPage(res.page);
        setTotalPages(res.totalPages);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load leads';
      setLoadError(message);
      console.error('Failed to fetch leads:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads(1);
  }, [search, statusFilter, countryFilter, priorityFilter, memberFilter, sortBy]);

  const closeDetail = () => {
    setSelectedLeadId(null);
    setLeadDetail(null);
    setLeadDraft(null);
    setDetailDirty(false);
    setNewNoteContent('');
    setCallForm(emptyCallForm());
  };

  // Load Single Lead Details
  const handleOpenDetail = async (id: string) => {
    setSelectedLeadId(id);
    setIsLoadingDetail(true);
    try {
      const res = await api.leads.getLead(id);
      if (res.success) {
        setLeadDetail({
          ...res.data,
          callLogs: res.data.callLogs || [],
        });
        setLeadDraft(leadToDraft(res.data.lead));
        setDetailDirty(false);
        setCallForm(emptyCallForm());
      }
    } catch (err) {
      console.error('Failed to load lead details:', err);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  useEffect(() => {
    if (!focusLeadId) return;
    handleOpenDetail(focusLeadId).finally(() => onFocusConsumed?.());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusLeadId]);

  const updateDraft = <K extends keyof LeadDraft>(key: K, value: LeadDraft[K]) => {
    setLeadDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
    setDetailDirty(true);
  };

  const handleQuickStatusChange = async (lead: Lead, nextStatus: LeadStatus) => {
    try {
      await api.leads.updateLead(lead.id, {
        leadStatus: nextStatus,
        revision: lead.revision,
      });
      setLeads((prev) =>
        prev.map((l) =>
          l.id === lead.id
            ? { ...l, leadStatus: nextStatus, status: nextStatus, revision: (l.revision ?? 0) + 1 }
            : l,
        ),
      );
      if (selectedLeadId === lead.id) {
        handleOpenDetail(lead.id);
      }
      refreshNotifications();
    } catch (err: any) {
      alert(err.message || 'Failed to update lead status');
      fetchLeads(currentPage);
    }
  };

  const handleOpenAssignmentConfig = async () => {
    setIsAssignmentModalOpen(true);
    setIsLoadingAssignment(true);
    try {
      const res = await api.leads.getAssignmentConfig();
      if (res.success) {
        setAssignmentConfig(res.data);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to load assignment config');
    } finally {
      setIsLoadingAssignment(false);
    }
  };

  const handleSaveAssignmentConfig = async () => {
    if (!assignmentConfig) return;
    setIsSavingAssignment(true);
    try {
      const res = await api.leads.updateAssignmentConfig({
        enabled: assignmentConfig.enabled,
        defaultMode: assignmentConfig.defaultMode,
        roundRobinUserIds: (assignmentConfig.roundRobinUserIds || []).map(
          (u: any) => u?.id || u?._id || u,
        ),
        countryRules: (assignmentConfig.countryRules || []).map((r: any) => ({
          country: r.country,
          userId: r.userId?.id || r.userId?._id || r.userId,
        })),
        productRules: (assignmentConfig.productRules || []).map((r: any) => ({
          product: r.product,
          userId: r.userId?.id || r.userId?._id || r.userId,
        })),
        fallbackUserId:
          assignmentConfig.fallbackUserId?.id ||
          assignmentConfig.fallbackUserId?._id ||
          assignmentConfig.fallbackUserId ||
          null,
      });
      if (res.success) {
        setAssignmentConfig(res.data);
        alert('Assignment configuration successfully saved.');
        setIsAssignmentModalOpen(false);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to save assignment configuration');
    } finally {
      setIsSavingAssignment(false);
    }
  };

  const handleSaveDetail = async () => {
    if (!leadDetail || !leadDraft || !detailDirty) return;
    setIsSavingDetail(true);
    try {
      await api.leads.updateLead(leadDetail.lead.id, {
        name: leadDraft.name,
        company: leadDraft.company,
        phoneNumber: leadDraft.phoneNumber,
        whatsAppNumber: leadDraft.whatsAppNumber,
        email: leadDraft.email,
        country: leadDraft.country,
        product: leadDraft.product,
        productInterest: leadDraft.productInterest,
        grade: leadDraft.grade,
        quantity: leadDraft.quantity,
        packaging: leadDraft.packaging,
        port: leadDraft.port,
        incoterm: leadDraft.incoterm,
        sampleRequired: leadDraft.sampleRequired,
        containerType: leadDraft.containerType,
        leadSource: leadDraft.leadSource,
        leadStatus: leadDraft.leadStatus,
        lostReason: leadDraft.leadStatus === 'Closed' ? leadDraft.lostReason : '',
        priority: leadDraft.priority,
        assignedMemberId: leadDraft.assignedMemberId || null,
        departmentId: leadDraft.departmentId || null,
        nextFollowUp: leadDraft.nextFollowUp || null,
        notes: leadDraft.notes,
        revision: leadDetail.lead.revision,
      });
      await handleOpenDetail(leadDetail.lead.id);
      fetchLeads(currentPage);
      refreshNotifications();
    } catch (err: unknown) {
      const reloaded = await handleConflictWithReload(
        err,
        () => handleOpenDetail(leadDetail.lead.id),
        'Failed to save changes',
      );
      if (reloaded) fetchLeads(currentPage);
    } finally {
      setIsSavingDetail(false);
    }
  };

  const handleConvertLead = async () => {
    if (!leadDetail) return;
    if (!window.confirm('Convert this lead to a customer account? Status will be set to Converted.'))
      return;
    setIsConverting(true);
    try {
      const res = await api.leads.convertLead(leadDetail.lead.id, leadDetail.lead.revision);
      if (res.success) {
        await handleOpenDetail(leadDetail.lead.id);
        fetchLeads(currentPage);
        refreshNotifications();
        alert(
          res.data.alreadyConverted
            ? 'Lead was already converted.'
            : `Converted to customer ${res.data.customer.customerCode}.`,
        );
      }
    } catch (err: unknown) {
      await handleConflictWithReload(
        err,
        () => handleOpenDetail(leadDetail.lead.id),
        'Failed to convert lead',
      );
    } finally {
      setIsConverting(false);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingCreate(true);
    try {
      const res = await api.leads.createLead({
        name: newLeadForm.name,
        company: newLeadForm.company,
        phoneNumber: newLeadForm.phoneNumber,
        whatsAppNumber: newLeadForm.whatsAppNumber,
        email: newLeadForm.email,
        country: newLeadForm.country,
        product: newLeadForm.product,
        productInterest: newLeadForm.productInterest,
        grade: newLeadForm.grade,
        quantity: newLeadForm.quantity,
        packaging: newLeadForm.packaging,
        port: newLeadForm.port,
        incoterm: newLeadForm.incoterm,
        sampleRequired: newLeadForm.sampleRequired,
        containerType: newLeadForm.containerType,
        leadSource: newLeadForm.leadSource,
        leadStatus: newLeadForm.leadStatus,
        priority: newLeadForm.priority,
        assignedMemberId: newLeadForm.assignedMemberId || null,
        departmentId: newLeadForm.departmentId || null,
        nextFollowUp: newLeadForm.nextFollowUp || null,
        notes: newLeadForm.notes,
        clientRequestId: createRequestId,
      });
      if (res.success) {
        setIsCreateOpen(false);
        setNewLeadForm(emptyLeadForm);
        setCreateRequestId(generateClientRequestId());
        fetchLeads(1);
        refreshNotifications();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to create lead');
    } finally {
      setIsSubmittingCreate(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadDetail || !newNoteContent.trim()) return;
    setIsSubmittingNote(true);
    try {
      const res = await api.leads.addNote(leadDetail.lead.id, newNoteContent.trim());
      if (res.success) {
        setNewNoteContent('');
        setLeadDetail((prev) =>
          prev
            ? {
                ...prev,
                notes: [res.data.note, ...prev.notes],
                activities: res.data.activities,
              }
            : prev,
        );
      }
    } catch (err: any) {
      alert(err.message || 'Failed to add note');
    } finally {
      setIsSubmittingNote(false);
    }
  };

  const updateCallForm = <K extends keyof CallLogForm>(key: K, value: CallLogForm[K]) => {
    setCallForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'pickedUp' && value !== null) {
        next.outcome = value ? 'picked_up' : 'not_picked_up';
      }
      if (key === 'outcome') {
        const option = CALL_OUTCOME_OPTIONS.find((o) => o.value === value);
        if (option?.pickedUp !== undefined) next.pickedUp = option.pickedUp;
      }
      return next;
    });
  };

  const submitCallLog = async (leadId: string, form: CallLogForm) => {
    if (form.pickedUp === null) {
      alert('Please select whether the call was picked up or not.');
      return;
    }

    setIsSubmittingCall(true);
    try {
      const res = await api.leads.logCall(leadId, {
        pickedUp: form.pickedUp,
        channel: form.channel,
        direction: form.direction,
        outcome: form.outcome,
        durationMinutes: form.durationMinutes ? Number(form.durationMinutes) : 0,
        spokeWith: form.spokeWith.trim(),
        interestLevel: form.interestLevel,
        disposition: form.disposition.trim(),
        notes: form.notes.trim(),
        nextFollowUp: form.nextFollowUp || null,
        followUpRequired: form.followUpRequired,
        revision: leadDetail?.lead.id === leadId ? leadDetail.lead.revision : undefined,
      });

      if (res.success) {
        setCallForm(emptyCallForm());
        setQuickCallLead(null);
        if (leadDetail?.lead.id === leadId) {
          setLeadDetail({
            lead: res.data.lead,
            activities: res.data.activities,
            notes: leadDetail.notes,
            callLogs: res.data.callLogs,
          });
          setLeadDraft(leadToDraft(res.data.lead));
        }
        fetchLeads(currentPage);
        refreshNotifications();
      }
    } catch (err: unknown) {
      if (leadDetail?.lead.id === leadId) {
        await handleConflictWithReload(err, () => handleOpenDetail(leadId), 'Failed to log call');
      } else {
        alertSaveError(err, 'Failed to log call');
      }
    } finally {
      setIsSubmittingCall(false);
    }
  };

  const handleLogCall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadDetail) return;
    await submitCallLog(leadDetail.lead.id, callForm);
  };

  const handleDeleteLead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!confirm('Are you sure you want to permanently delete this lead?')) return;
    try {
      await api.leads.deleteLead(id);
      if (selectedLeadId === id) {
        closeDetail();
      }
      fetchLeads(currentPage);
    } catch (err: any) {
      alert(err.message || 'Failed to delete lead');
    }
  };

  // Export leads via server-side CSV (respects RBAC and current list filters)
  const handleExportLeads = async () => {
    setIsExporting(true);
    setExportSuccessMsg(null);
    try {
      const assignedMemberId =
        exportTarget === 'specific' ? exportMemberId : memberFilter !== 'all' ? memberFilter : undefined;
      const status =
        exportStatus !== 'all' ? exportStatus : statusFilter !== 'all' ? statusFilter : undefined;

      await api.leads.exportCsv({
        search: search.trim() || undefined,
        status,
        country: countryFilter,
        priority: priorityFilter,
        assignedMemberId,
      });

      const targetMember =
        exportTarget === 'specific' ? teamMembers.find((m) => m.id === exportMemberId) : null;
      setExportSuccessMsg(
        `Export started successfully${targetMember ? ` for ${targetMember.name}` : ''}.`,
      );

      setTimeout(() => {
        setIsExportOpen(false);
        setExportSuccessMsg(null);
      }, 1600);
    } catch (err: unknown) {
      alertSaveError(err, 'Failed to export leads');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="inquiries p-6 space-y-5 mx-auto" style={{ fontFamily: 'var(--vo-font)' }}>
      {/* Header & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-stone-900">Overseas inquiries</h3>
          <p className="text-sm text-stone-500 mt-0.5">
            {totalLeads} {totalLeads === 1 ? 'inquiry' : 'inquiries'} ·{' '}
            {leads.filter((l) => l.priority === 'High' || l.priority === 'Urgent').length} high priority
            on this page
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Auto-Assignment Rules Button */}
          {hasPermission('leads.assign') && (
            <button
              onClick={handleOpenAssignmentConfig}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white text-stone-700 hover:bg-stone-50 border border-stone-200 rounded-lg text-xs font-medium transition-colors"
              title="Configure Automatic Lead Assignment (Round Robin / Country / Product)"
            >
              <UserCheck className="w-3.5 h-3.5 text-teal-600" />
              <span className="hidden sm:inline">Assignment Rules</span>
            </button>
          )}

          {/* Import Leads Button */}
          {hasPermission('leads.create') && (
            <button
              onClick={() => setIsImportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white text-stone-700 hover:bg-stone-50 border border-stone-200 rounded-lg text-xs font-medium transition-colors"
              title="Import Leads CSV"
            >
              <Upload className="w-3.5 h-3.5 text-stone-500" />
              <span>Import CSV</span>
            </button>
          )}
          <button
            onClick={() => setIsExportOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white text-stone-700 hover:bg-stone-50 border border-stone-200 rounded-lg text-xs font-medium transition-colors"
            title="Export Leads Data for Specific Member"
          >
            <Download className="w-3.5 h-3.5 text-stone-500" />
            <span>Export Leads</span>
          </button>

          {/* Add New Lead Button */}
          {hasPermission('leads.create') && (
            <button
              onClick={() => {
                setCreateRequestId(generateClientRequestId());
                setIsCreateOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Lead</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="view-line">
        {/* View Mode Toggle */}
        <div className="flex items-center bg-stone-100 p-1 rounded-lg border border-stone-200">
          <button
            onClick={() => setViewMode('cards')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
              viewMode === 'cards'
                ? 'bg-white text-teal-700 shadow-sm'
                : 'text-stone-600 hover:text-stone-800'
            }`}
            title="Card Form View"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Cards</span>
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
              viewMode === 'table'
                ? 'bg-white text-teal-700 shadow-sm'
                : 'text-stone-600 hover:text-stone-800'
            }`}
            title="Table View"
          >
            <List className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Table</span>
          </button>
          <button
            onClick={() => setViewMode('pipeline')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
              viewMode === 'pipeline'
                ? 'bg-white text-teal-700 shadow-sm'
                : 'text-stone-600 hover:text-stone-800'
            }`}
            title="Pipeline / Kanban View (11 Stages)"
          >
            <Kanban className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Pipeline</span>
          </button>
        </div>

        <div className="view-sort">
          <label>
            Sort page by{' '}
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="default">Default order</option>
              <option value="follow">Next follow-up</option>
              <option value="value">Highest value</option>
              <option value="priority">Priority</option>
            </select>
          </label>
        </div>
      </div>
      <div className="filter-line">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-stone-400" />
            <input
              type="text"
              aria-label="Search leads"
              placeholder="Search buyers or products"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
            />
          </div>

          {/* Status Filter */}
          <SearchableSelect
            options={statusFilterOptions}
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="All Statuses"
            searchPlaceholder="Search status…"
          />

          {/* Country Filter */}
          <SearchableSelect
            options={countryFilterOptions}
            value={countryFilter}
            onChange={setCountryFilter}
            placeholder="All Countries"
            searchPlaceholder="Search country…"
          />

          {/* Priority Filter */}
          <SearchableSelect
            options={priorityFilterOptions}
            value={priorityFilter}
            onChange={setPriorityFilter}
            placeholder="All Priorities"
            searchPlaceholder="Search priority…"
          />

          {/* Assigned Member Filter */}
          <SearchableSelect
            options={memberFilterOptions}
            value={memberFilter}
            onChange={setMemberFilter}
            placeholder="All Team Members"
            searchPlaceholder="Search member…"
          />
        </div>
      </div>

      {(search ||
        [statusFilter, countryFilter, priorityFilter, memberFilter].some((v) => v !== 'all')) && (
        <button
          className="clear-leads"
          onClick={() => {
            setSearch('');
            setStatusFilter('all');
            setCountryFilter('all');
            setPriorityFilter('all');
            setMemberFilter('all');
          }}
        >
          Clear all filters ×
        </button>
      )}
      {/* Main Content: Pipeline (Kanban), Cards, or Table View */}
      {viewMode === 'pipeline' ? (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-3.5 min-w-[2600px] items-start">
            {PIPELINE_STAGES.map((stage, stageIdx) => {
              const stageLeads = leads.filter((l) => (l.leadStatus || 'New Lead') === stage);
              return (
                <div
                  key={stage}
                  className="flex-1 min-w-[225px] max-w-[250px] bg-stone-50 border border-stone-200/80 rounded-xl p-3 flex flex-col max-h-[780px]"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-stone-200">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0" />
                      <h4 className="text-xs font-semibold text-stone-800 truncate" title={stage}>
                        {stage}
                      </h4>
                    </div>
                    <span className="text-[11px] font-mono font-medium px-1.5 py-0.5 bg-white border border-stone-200 rounded text-stone-600">
                      {stageLeads.length}
                    </span>
                  </div>

                  {/* Leads in Column */}
                  <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                    {stageLeads.length === 0 ? (
                      <div className="py-8 text-center text-xs text-stone-400 border border-dashed border-stone-200 rounded-lg">
                        Empty stage
                      </div>
                    ) : (
                      stageLeads.map((lead) => {
                        const assigned = teamMembers.find((m) => m.id === lead.assignedMemberId);
                        const assignedName = assigned
                          ? assigned.name
                          : lead.assignedMemberName || 'Unassigned';

                        return (
                          <div
                            key={lead.id}
                            onClick={() => handleOpenDetail(lead.id)}
                            className="bg-white border border-stone-200 hover:border-teal-400 rounded-lg p-3 shadow-xs hover:shadow-md transition-all cursor-pointer group"
                          >
                            <div className="flex items-center justify-between gap-1 pb-1.5 border-b border-stone-100">
                              <span className="font-mono text-[10px] font-medium text-stone-600 bg-stone-100 px-1.5 py-0.5 rounded">
                                {lead.leadCode}
                              </span>
                              {lead.rfqId && (
                                <span className="font-mono text-[10px] font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-1.5 py-0.5 rounded">
                                  {lead.rfqId}
                                </span>
                              )}
                              <PriorityBadge priority={lead.priority} />
                            </div>

                            <div className="mt-2">
                              <h5 className="text-xs font-semibold text-stone-900 group-hover:text-teal-700 line-clamp-1">
                                {lead.company}
                              </h5>
                              <p className="text-[11px] text-stone-500 truncate mt-0.5">
                                {lead.name} · {lead.country}
                              </p>
                            </div>

                            <div className="mt-2 bg-stone-50 border border-stone-100 rounded p-1.5 text-[11px] text-stone-700">
                              <p
                                className="truncate font-medium"
                                title={lead.product || lead.productInterest}
                              >
                                {lead.product || lead.productInterest || 'Foxnut / Makhana'}
                              </p>
                              <div className="flex items-center justify-between text-[10px] text-stone-500 mt-1">
                                <span>{lead.containerType || '20ft FCL'}</span>
                                {lead.destinationPort && <span>Port: {lead.destinationPort}</span>}
                              </div>
                            </div>

                            <div className="mt-2 pt-2 border-t border-stone-100 flex items-center justify-between text-[10px]">
                              <span
                                className="text-stone-500 truncate max-w-[100px]"
                                title={assignedName}
                              >
                                👤 {assignedName}
                              </span>

                              {/* Stage Transition Controls */}
                              <div
                                className="flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {stageIdx > 0 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleQuickStatusChange(lead, PIPELINE_STAGES[stageIdx - 1])
                                    }
                                    className="p-1 hover:bg-stone-100 text-stone-500 hover:text-stone-800 rounded transition-colors"
                                    title={`Move back to ${PIPELINE_STAGES[stageIdx - 1]}`}
                                  >
                                    <ChevronLeft className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {stageIdx < PIPELINE_STAGES.length - 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleQuickStatusChange(lead, PIPELINE_STAGES[stageIdx + 1])
                                    }
                                    className="p-1 hover:bg-teal-50 text-teal-600 hover:text-teal-800 rounded transition-colors"
                                    title={`Advance to ${PIPELINE_STAGES[stageIdx + 1]}`}
                                  >
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : viewMode === 'cards' ? (
        <div>
          <ListStatePanel
            isLoading={isLoading}
            error={loadError}
            isEmpty={!loadError && leads.length === 0}
            loadingLabel="Loading leads…"
            emptyTitle={
              user?.roleName === 'SALES_MEMBER' && memberFilter === 'all' && !search.trim()
                ? ownScopeEmptyCopy('leads').title
                : 'No leads match the selected criteria'
            }
            emptyDescription={
              user?.roleName === 'SALES_MEMBER' && memberFilter === 'all' && !search.trim()
                ? ownScopeEmptyCopy('leads').description
                : undefined
            }
          />
          {!isLoading && !loadError && leads.length > 0 ? (
            <div className="inquiry-grid">
              {leads.map((lead) => {
                const owner =
                  teamMembers.find((m) => m.id === lead.assignedMemberId)?.name ||
                  lead.assignedMemberName;
                const company = lead.company || lead.name || 'Unnamed buyer';
                const initials = company
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')
                  .toUpperCase();
                const stage = lead.leadStatus || 'New Lead';
                const next = lead.nextFollowUp ? new Date(lead.nextFollowUp) : null;
                const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
                const days = next ? Math.round((day(next) - day(new Date())) / 86400000) : null;
                const dateText = !next
                  ? 'Not scheduled'
                  : days === 0
                    ? 'Today'
                    : days === 1
                      ? 'Tomorrow'
                      : next.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                const contact = buildWhatsAppExportLink(lead, user?.name);
                const dest = [lead.destinationPort || lead.port || lead.city, lead.country]
                  .filter(Boolean)
                  .join(', ');
                const urgent = ['High', 'Urgent'].includes(lead.priority);
                return (
                  <article className="inquiry" key={lead.id} onClick={() => handleOpenDetail(lead.id)}>
                    <div className="buyer">
                      <span className="seal" data-shade={company.charCodeAt(0) % 4}>
                        {initials}
                      </span>
                      <div>
                        <h3 title={company}>{company}</h3>
                        <p title={lead.name}>
                          {lead.name} · {lead.leadCode}
                        </p>
                      </div>
                      <StatusBadge status={stage} />
                    </div>
                    <div className="goods">
                      <div>
                        <strong>{lead.productInterest || lead.product || 'Product pending'}</strong>
                        <p>
                          <MapPin size={13} />
                          {dest || 'Destination pending'}
                        </p>
                      </div>
                      <div>
                        <strong>
                          {lead.estimatedValue
                            ? '$' + Number(lead.estimatedValue).toLocaleString('en-US')
                            : 'On request'}
                        </strong>
                        <p>
                          {[lead.quantity || lead.estimatedVolume, lead.tradeIncoTerms || lead.incoterm]
                            .filter(Boolean)
                            .join(' · ') || 'Quantity pending'}
                        </p>
                      </div>
                    </div>
                    <dl className="lead-facts">
                      <div>
                        <dt>Next follow-up</dt>
                        <dd
                          data-due={days !== null && days <= 0 ? 'yes' : 'no'}
                          title={next?.toLocaleString()}
                        >
                          {days !== null && days < 0 ? 'Overdue · ' : ''}
                          {dateText}
                        </dd>
                      </div>
                      <div>
                        <dt>Assigned to</dt>
                        <dd title={owner || 'Unassigned'}>{owner || 'Unassigned'}</dd>
                      </div>
                      <div>
                        <dt>Priority</dt>
                        <dd data-urgent={urgent ? 'yes' : 'no'}>
                          <PriorityBadge priority={lead.priority} />
                        </dd>
                      </div>
                    </dl>
                    {lead.lastCallAt && (
                      <small>
                        Last call · {OUTCOME_LABELS[lead.lastCallOutcome] || 'Logged'} ·{' '}
                        {new Date(lead.lastCallAt).toLocaleDateString()}
                      </small>
                    )}
                    <footer onClick={(e) => e.stopPropagation()}>
                      {lead.phoneNumber && (
                        <button
                          title={'Log call: ' + lead.phoneNumber}
                          onClick={() => {
                            setQuickCallLead(lead);
                            setCallForm(emptyCallForm());
                          }}
                        >
                          <Phone size={14} />
                          Log call
                        </button>
                      )}
                      <button
                        title="View Details"
                        className="open-lead"
                        onClick={() => handleOpenDetail(lead.id)}
                      >
                        View details
                        <ChevronRight size={15} />
                      </button>
                      <details
                        className="options"
                        onBlur={(e) => {
                          if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') e.currentTarget.open = false;
                        }}
                      >
                        <summary aria-label={'More actions for ' + company} title="More actions">
                          •••
                        </summary>
                        <div>
                          {contact && (
                            <a href={contact} target="_blank" rel="noreferrer">
                              <MessageSquare size={14} />
                              WhatsApp
                            </a>
                          )}
                          {lead.email && (
                            <a href={'mailto:' + lead.email}>
                              <Mail size={14} />
                              Email buyer
                            </a>
                          )}
                          {hasPermission('leads.delete') && (
                            <button title="Delete Lead" onClick={(e) => handleDeleteLead(lead.id, e)}>
                              <Trash2 size={14} />
                              Delete lead
                            </button>
                          )}
                        </div>
                      </details>
                    </footer>
                  </article>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-600 font-medium">
                  <th className="py-3 px-4">Lead ID</th>
                  <th className="py-3 px-4">Buyer / Contact</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Product Requirement</th>
                  <th className="py-3 px-4">Country & Port</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Assigned Member</th>
                  <th className="py-3 px-4">Follow-up</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-stone-400 animate-pulse">
                      Loading leads…
                    </td>
                  </tr>
                ) : loadError ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-rose-600 text-xs">
                      {loadError}
                    </td>
                  </tr>
                ) : leads.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-stone-500 text-xs">
                      {user?.roleName === 'SALES_MEMBER' && memberFilter === 'all' && !search.trim()
                        ? ownScopeEmptyCopy('leads').title
                        : 'No leads match the selected criteria.'}
                    </td>
                  </tr>
                ) : (
                  leads.map((lead) => (
                    <tr
                      key={lead.id}
                      className="hover:bg-stone-50 transition-colors group cursor-pointer"
                      onClick={() => handleOpenDetail(lead.id)}
                    >
                      <td className="py-3 px-4 font-mono font-medium text-stone-700 whitespace-nowrap">
                        {lead.leadCode}
                      </td>
                      <td className="py-3 px-4 font-medium text-stone-800 whitespace-nowrap">
                        <div>
                          <p>{lead.name}</p>
                          <span className="text-xs text-stone-400">{lead.phoneNumber}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-stone-700 whitespace-nowrap">
                        {lead.company}
                      </td>
                      <td className="py-3 px-4 max-w-xs truncate" title={lead.productInterest}>
                        <span className="text-stone-700 font-medium">{lead.productInterest}</span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-stone-600">
                        {[lead.city, lead.country].filter(Boolean).join(', ')}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusBadge status={lead.leadStatus} />
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <PriorityBadge priority={lead.priority} />
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-stone-600">
                        {lead.assignedMemberName || 'Unassigned'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-stone-600">
                        {lead.nextFollowUp ? new Date(lead.nextFollowUp).toLocaleDateString() : 'None'}
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          {buildWhatsAppExportLink(lead, user?.name) && (
                            <a
                              href={buildWhatsAppExportLink(lead, user?.name)!}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                              title="Chat on WhatsApp (Export Template)"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            onClick={() => handleOpenDetail(lead.id)}
                            className="px-2 py-1 rounded bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 text-xs font-medium"
                          >
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Bar */}
      <div className="flex items-center justify-between text-xs text-stone-500 pt-2">
        <span>
          Showing page {currentPage} of {totalPages} ({totalLeads} total leads)
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => fetchLeads(currentPage - 1)}
            disabled={currentPage <= 1 || isLoading}
            className="px-3 py-1.5 border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-40 transition-colors text-stone-700 font-medium"
          >
            Previous
          </button>
          <button
            onClick={() => fetchLeads(currentPage + 1)}
            disabled={currentPage >= totalPages || isLoading}
            className="px-3 py-1.5 border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-40 transition-colors text-stone-700 font-medium"
          >
            Next
          </button>
        </div>
      </div>

      {/* EXPORT LEADS TO SPECIFIC MEMBER MODAL */}
      <Modal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        title="Export Leads Data"
        subtitle="Export international buyer inquiries to CSV for specific team member or entire organization"
        maxWidth="lg"
      >
        <div className="space-y-4 text-xs" style={{ fontFamily: 'var(--vo-font)' }}>
          {exportSuccessMsg && (
            <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{exportSuccessMsg}</span>
            </div>
          )}

          {/* Member Selection Option */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Export Scope</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setExportTarget('specific')}
                className={`p-3 rounded-lg border text-left flex flex-col transition-colors ${
                  exportTarget === 'specific'
                    ? 'border-teal-600 bg-teal-50/60 text-teal-900 ring-1 ring-teal-600'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                <span className="font-medium text-xs">Specific Member Only</span>
                <span className="text-xs text-stone-500 mt-0.5">
                  Export buyer records delegated to one designated staff member
                </span>
              </button>

              <button
                type="button"
                onClick={() => setExportTarget('all')}
                className={`p-3 rounded-lg border text-left flex flex-col transition-colors ${
                  exportTarget === 'all'
                    ? 'border-teal-600 bg-teal-50/60 text-teal-900 ring-1 ring-teal-600'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                <span className="font-medium text-xs">All Team Members</span>
                <span className="text-xs text-stone-500 mt-0.5">
                  Full corporate export containing every inquiry and lead
                </span>
              </button>
            </div>
          </div>

          {/* Member Dropdown (When Specific Member Selected) */}
          {exportTarget === 'specific' && (
            <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200 space-y-2">
              <label className="block text-sm font-medium text-stone-800">
                Select Team Member to Export:
              </label>
              <SearchableSelect
                options={memberOptions}
                value={exportMemberId}
                onChange={setExportMemberId}
                placeholder="Select member…"
                searchPlaceholder="Search member…"
              />
              <p className="text-xs text-stone-500">
                The exported spreadsheet will solely include buyer leads currently assigned to this
                member.
              </p>
            </div>
          )}

          {/* Status Filter for Export */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Filter by Status (Optional)
            </label>
            <SearchableSelect
              options={statusFilterOptions}
              value={exportStatus}
              onChange={setExportStatus}
              placeholder="All Statuses"
              searchPlaceholder="Search status…"
            />
          </div>

          <div className="bg-teal-50/50 p-3 rounded-lg border border-teal-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-teal-600" />
              <span className="text-xs text-teal-900 font-medium">
                Export Format: Standard CSV (Excel / Google Sheets Compatible)
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={() => setIsExportOpen(false)}
              className="px-4 py-2 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50 font-medium"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleExportLeads}
              disabled={isExporting}
              className="px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-medium flex items-center gap-1.5 disabled:opacity-50 transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? 'Generating CSV...' : 'Download Leads CSV'}</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* ADD NEW LEAD MODAL */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Add New Export Buyer Lead"
        subtitle="Register overseas trade inquiry and assign to a team member"
        maxWidth="2xl"
      >
        <form onSubmit={handleCreateLead} className="space-y-6" style={{ fontFamily: 'var(--vo-font)' }}>
          {/* Contact */}
          <section className="space-y-3">
            <h4 className="text-sm font-semibold text-stone-800 pb-2 border-b border-stone-100">
              Contact
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Contact Person / Buyer *
                </label>
                <input
                  type="text"
                  required
                  value={newLeadForm.name}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                  placeholder="e.g. Tariq Al-Mansoor"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Company / Organization *
                </label>
                <input
                  type="text"
                  required
                  value={newLeadForm.company}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, company: e.target.value })}
                  placeholder="e.g. Al-Mansoor General Trading LLC"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Business Email *</label>
                <input
                  type="email"
                  required
                  value={newLeadForm.email}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                  placeholder="buyer@company.com"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Primary Phone *</label>
                <input
                  type="text"
                  required
                  value={newLeadForm.phoneNumber}
                  onChange={(e) =>
                    setNewLeadForm({
                      ...newLeadForm,
                      phoneNumber: e.target.value,
                      whatsAppNumber: newLeadForm.whatsAppNumber || e.target.value,
                    })
                  }
                  placeholder="+971 50 123 4567"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  value={newLeadForm.whatsAppNumber}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, whatsAppNumber: e.target.value })}
                  placeholder="+971 50 123 4567"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
            </div>
          </section>

          {/* Opportunity */}
          <section className="space-y-3">
            <h4 className="text-sm font-semibold text-stone-800 pb-2 border-b border-stone-100">
              Opportunity
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Destination Country *
                </label>
                <SearchableSelect
                  options={countryOptions}
                  value={newLeadForm.country}
                  onChange={(v) => setNewLeadForm({ ...newLeadForm, country: v })}
                  placeholder="Select country…"
                  searchPlaceholder="Search country…"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Product of Interest *
                </label>
                <input
                  type="text"
                  required
                  value={newLeadForm.productInterest}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, productInterest: e.target.value })}
                  placeholder="e.g. Fox Nuts (Makhana) - Premium Grade"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Lead Source</label>
                <SearchableSelect
                  options={LEAD_SOURCES}
                  value={newLeadForm.leadSource}
                  onChange={(v) =>
                    setNewLeadForm({ ...newLeadForm, leadSource: v as typeof newLeadForm.leadSource })
                  }
                  placeholder="Select source…"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Priority</label>
                <SearchableSelect
                  options={PRIORITY_OPTIONS}
                  value={newLeadForm.priority}
                  onChange={(v) => setNewLeadForm({ ...newLeadForm, priority: v as Priority })}
                  placeholder="Select priority…"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Initial Status</label>
                <SearchableSelect
                  options={statusOptions}
                  value={newLeadForm.leadStatus}
                  onChange={(v) => setNewLeadForm({ ...newLeadForm, leadStatus: v as LeadStatus })}
                  placeholder="Select status…"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Notes</label>
              <textarea
                rows={2}
                value={newLeadForm.notes}
                onChange={(e) => setNewLeadForm({ ...newLeadForm, notes: e.target.value })}
                placeholder="e.g. Requires phytosanitary certificate, lab testing report."
                className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
              />
            </div>
          </section>

          {/* RFQ & Trade Parameters */}
          <section className="space-y-3">
            <h4 className="text-sm font-semibold text-stone-800 pb-2 border-b border-stone-100">
              RFQ &amp; Trade Parameters
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Container Type</label>
                <SearchableSelect
                  options={CONTAINER_TYPES}
                  value={newLeadForm.containerType}
                  onChange={(v) => setNewLeadForm({ ...newLeadForm, containerType: v })}
                  placeholder="Select container…"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Grade / Specification
                </label>
                <input
                  type="text"
                  value={newLeadForm.grade}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, grade: e.target.value })}
                  placeholder="e.g. 5 Suta Plus / 6 Suta"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Required Quantity
                </label>
                <input
                  type="text"
                  value={newLeadForm.quantity}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, quantity: e.target.value })}
                  placeholder="e.g. 10 MT"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Packaging</label>
                <input
                  type="text"
                  value={newLeadForm.packaging}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, packaging: e.target.value })}
                  placeholder="e.g. 10kg cartons"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Destination Port</label>
                <input
                  type="text"
                  value={newLeadForm.port}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, port: e.target.value })}
                  placeholder="e.g. Jebel Ali, Dubai"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Incoterm</label>
                <SearchableSelect
                  options={INCOTERM_OPTIONS}
                  value={newLeadForm.incoterm}
                  onChange={(v) => setNewLeadForm({ ...newLeadForm, incoterm: v })}
                  placeholder="Select incoterm…"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="create-sample-required"
                checked={Boolean(newLeadForm.sampleRequired)}
                onChange={(e) => setNewLeadForm({ ...newLeadForm, sampleRequired: e.target.checked })}
                className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-stone-300"
              />
              <label
                htmlFor="create-sample-required"
                className="text-sm font-medium text-stone-700 cursor-pointer"
              >
                Sample required by buyer before order confirmation
              </label>
            </div>
          </section>

          {/* Assignment */}
          <section className="space-y-3">
            <h4 className="text-sm font-semibold text-stone-800 pb-2 border-b border-stone-100">
              Assignment
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Assign Team Member
                </label>
                <SearchableSelect
                  options={[{ value: '', label: 'Leave Unassigned' }, ...memberOptions]}
                  value={newLeadForm.assignedMemberId}
                  onChange={(v) => setNewLeadForm({ ...newLeadForm, assignedMemberId: v })}
                  placeholder="Leave Unassigned"
                  searchPlaceholder="Search member…"
                  allowClear
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Department</label>
                <SearchableSelect
                  options={departmentOptions}
                  value={newLeadForm.departmentId}
                  onChange={(v) => setNewLeadForm({ ...newLeadForm, departmentId: v })}
                  placeholder="None"
                  allowClear
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Next Follow-up Date
                </label>
                <DateTimePicker
                  value={newLeadForm.nextFollowUp}
                  onChange={(v) => setNewLeadForm({ ...newLeadForm, nextFollowUp: v })}
                  placeholder="Pick follow-up date"
                />
              </div>
            </div>
          </section>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50 font-medium text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingCreate}
              className="px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-medium text-sm disabled:opacity-50 transition-colors shadow-sm"
            >
              {isSubmittingCreate ? 'Saving Lead...' : 'Register Buyer Lead'}
            </button>
          </div>
        </form>
      </Modal>

      {/* LEAD DETAILS DRAWER / MODAL */}
      <Modal
        isOpen={!!selectedLeadId}
        onClose={closeDetail}
        title={leadDetail ? `${leadDetail.lead.leadCode} · ${leadDetail.lead.company}` : 'Lead Details'}
        subtitle={
          leadDetail
            ? `Contact Person: ${leadDetail.lead.name} · ${[leadDetail.lead.city, leadDetail.lead.country].filter(Boolean).join(', ')}`
            : ''
        }
        maxWidth="3xl"
      >
        {isLoadingDetail || !leadDetail || !leadDraft ? (
          <div className="py-12 text-center text-stone-400">Loading lead details...</div>
        ) : (
          <div className="space-y-6" style={{ fontFamily: 'var(--vo-font)' }}>
            {/* Top RFQ and Assignment Meta */}
            <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-stone-100">
              {leadDetail.lead.rfqId && (
                <span className="px-2.5 py-1 bg-teal-100 text-teal-800 rounded font-mono font-bold text-xs">
                  RFQ ID: {leadDetail.lead.rfqId}
                </span>
              )}
              {leadDetail.lead.assignmentDetails && (
                <span className="px-2.5 py-1 bg-stone-100 text-stone-700 rounded text-xs">
                  Assigned By:{' '}
                  <strong className="capitalize">
                    {leadDetail.lead.assignmentDetails.assignedBy || 'Manual'}
                  </strong>
                  {leadDetail.lead.assignmentDetails.assignedRule
                    ? ` (${leadDetail.lead.assignmentDetails.assignedRule})`
                    : ''}
                </span>
              )}
              {leadDetail.lead.leadSource && (
                <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded text-xs">
                  Source: <strong>{leadDetail.lead.leadSource}</strong>
                </span>
              )}
              {buildWhatsAppExportLink(leadDraft, user?.name) && (
                <a
                  href={buildWhatsAppExportLink(leadDraft, user?.name)!}
                  target="_blank"
                  rel="noreferrer"
                  className="sm:ml-auto inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-medium transition-colors shadow-2xs"
                  title="Open WhatsApp chat with predefined export message template"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Chat on WhatsApp</span>
                </a>
              )}
            </div>

            {/* Editable 2-column form */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Contact Person</label>
                <input
                  type="text"
                  value={leadDraft.name}
                  onChange={(e) => updateDraft('name', e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Company</label>
                <input
                  type="text"
                  value={leadDraft.company}
                  onChange={(e) => updateDraft('company', e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Email</label>
                <input
                  type="email"
                  value={leadDraft.email}
                  onChange={(e) => updateDraft('email', e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={leadDraft.phoneNumber}
                  onChange={(e) => updateDraft('phoneNumber', e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-stone-700">WhatsApp</label>
                  {buildWhatsAppExportLink(leadDraft, user?.name) && (
                    <a
                      href={buildWhatsAppExportLink(leadDraft, user?.name)!}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700"
                      title="Open WhatsApp chat with export template"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>Chat</span>
                    </a>
                  )}
                </div>
                <input
                  type="text"
                  value={leadDraft.whatsAppNumber}
                  onChange={(e) => updateDraft('whatsAppNumber', e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Country</label>
                <SearchableSelect
                  options={countryOptions}
                  value={leadDraft.country}
                  onChange={(v) => updateDraft('country', v)}
                  placeholder="Select country…"
                  searchPlaceholder="Search country…"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-stone-700 mb-1">Product Interest</label>
                <input
                  type="text"
                  value={leadDraft.productInterest}
                  onChange={(e) => updateDraft('productInterest', e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Lead Source</label>
                <SearchableSelect
                  options={LEAD_SOURCES}
                  value={leadDraft.leadSource}
                  onChange={(v) => updateDraft('leadSource', v)}
                  placeholder="Select source…"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Pipeline Stage *</label>
                <SearchableSelect
                  options={statusOptions}
                  value={leadDraft.leadStatus}
                  onChange={(v) => updateDraft('leadStatus', v as LeadStatus)}
                  placeholder="Select stage…"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Container Type</label>
                <SearchableSelect
                  options={CONTAINER_TYPES}
                  value={leadDraft.containerType}
                  onChange={(v) => updateDraft('containerType', v)}
                  placeholder="Container type…"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Grade / Spec</label>
                <input
                  type="text"
                  value={leadDraft.grade}
                  onChange={(e) => updateDraft('grade', e.target.value)}
                  placeholder="e.g. 5 Suta Plus"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Required Quantity
                </label>
                <input
                  type="text"
                  value={leadDraft.quantity}
                  onChange={(e) => updateDraft('quantity', e.target.value)}
                  placeholder="e.g. 10 MT"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Packaging</label>
                <input
                  type="text"
                  value={leadDraft.packaging}
                  onChange={(e) => updateDraft('packaging', e.target.value)}
                  placeholder="e.g. 10kg cartons"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Destination Port</label>
                <input
                  type="text"
                  value={leadDraft.port}
                  onChange={(e) => updateDraft('port', e.target.value)}
                  placeholder="e.g. Jebel Ali"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Incoterm</label>
                <SearchableSelect
                  options={INCOTERM_OPTIONS}
                  value={leadDraft.incoterm}
                  onChange={(v) => updateDraft('incoterm', v)}
                  placeholder="Select incoterm…"
                />
              </div>
              <div className="sm:col-span-2 flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="detail-sample-required"
                  checked={Boolean(leadDraft.sampleRequired)}
                  onChange={(e) => updateDraft('sampleRequired', e.target.checked)}
                  className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-stone-300"
                />
                <label
                  htmlFor="detail-sample-required"
                  className="text-sm font-medium text-stone-700 cursor-pointer"
                >
                  Sample required by buyer before order confirmation
                </label>
              </div>
              {leadDraft.leadStatus === 'Lost' && (
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-stone-700 mb-1">Lost Reason *</label>
                  <input
                    type="text"
                    value={leadDraft.lostReason}
                    onChange={(e) => updateDraft('lostReason', e.target.value)}
                    placeholder="Why was this lead lost?"
                    className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                  />
                </div>
              )}
              {(leadDetail.lead.customerId || leadDetail.lead.convertedAt) && (
                <div className="sm:col-span-2 p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-sm text-emerald-800">
                  Converted
                  {leadDetail.lead.convertedAt
                    ? ` on ${new Date(leadDetail.lead.convertedAt).toLocaleDateString()}`
                    : ''}
                  {leadDetail.lead.customerId ? ` · Customer linked` : ''}
                </div>
              )}
              {hasPermission('leads.convert') &&
                !leadDetail.lead.customerId &&
                leadDetail.lead.leadStatus !== 'Converted' && (
                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={handleConvertLead}
                      disabled={isConverting}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isConverting ? 'Converting…' : 'Convert to Customer'}
                    </button>
                  </div>
                )}
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Priority</label>
                <SearchableSelect
                  options={PRIORITY_OPTIONS}
                  value={leadDraft.priority}
                  onChange={(v) => updateDraft('priority', v as Priority)}
                  placeholder="Select priority…"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Assigned Member</label>
                <SearchableSelect
                  options={[{ value: '', label: 'Unassigned' }, ...memberOptions]}
                  value={leadDraft.assignedMemberId}
                  onChange={(v) => updateDraft('assignedMemberId', v)}
                  placeholder="Unassigned"
                  searchPlaceholder="Search member…"
                  allowClear
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Department</label>
                <SearchableSelect
                  options={departmentOptions}
                  value={leadDraft.departmentId}
                  onChange={(v) => updateDraft('departmentId', v)}
                  placeholder="None"
                  allowClear
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Next Follow-up</label>
                <DateTimePicker
                  value={leadDraft.nextFollowUp}
                  onChange={(v) => updateDraft('nextFollowUp', v)}
                  placeholder="Pick follow-up date"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-stone-700 mb-1">Notes (summary)</label>
                <textarea
                  rows={2}
                  value={leadDraft.notes}
                  onChange={(e) => updateDraft('notes', e.target.value)}
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                />
              </div>
            </div>

            {/* Log Call / Interaction — assigned member workflow */}
            {hasPermission('leads.edit') && (
              <div className="border border-teal-100 rounded-xl p-4 bg-teal-50/40">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-sm font-semibold text-stone-800 flex items-center gap-2">
                    <PhoneCall className="w-3.5 h-3.5 text-teal-600" />
                    Log Call / Interaction
                  </h4>
                  {leadDetail.lead.lastCallAt && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border ${
                        leadDetail.lead.lastCallPickedUp
                          ? 'text-emerald-700 bg-emerald-50 border-emerald-100'
                          : 'text-amber-700 bg-amber-50 border-amber-100'
                      }`}
                    >
                      {leadDetail.lead.lastCallPickedUp ? (
                        <PhoneCall className="w-3 h-3" />
                      ) : (
                        <PhoneMissed className="w-3 h-3" />
                      )}
                      Last:{' '}
                      {leadDetail.lead.lastCallOutcome
                        ? OUTCOME_LABELS[leadDetail.lead.lastCallOutcome as CallOutcome] ||
                          leadDetail.lead.lastCallOutcome
                        : 'Logged'}{' '}
                      · {leadDetail.lead.totalCallsCount || 0} total
                    </span>
                  )}
                </div>

                <form onSubmit={handleLogCall} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1.5">
                      Was the call picked up? *
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateCallForm('pickedUp', true)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                          callForm.pickedUp === true
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-stone-700 border-stone-200 hover:border-emerald-300'
                        }`}
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        Picked up
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCallForm('pickedUp', false)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                          callForm.pickedUp === false
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'bg-white text-stone-700 border-stone-200 hover:border-amber-300'
                        }`}
                      >
                        <PhoneOff className="w-3.5 h-3.5" />
                        Not picked up
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">Channel</label>
                      <SearchableSelect
                        options={CALL_CHANNEL_OPTIONS}
                        value={callForm.channel}
                        onChange={(v) => updateCallForm('channel', v as CallChannel)}
                        placeholder="Channel…"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">Direction</label>
                      <SearchableSelect
                        options={CALL_DIRECTION_OPTIONS}
                        value={callForm.direction}
                        onChange={(v) => updateCallForm('direction', v as CallDirection)}
                        placeholder="Direction…"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">Outcome</label>
                      <SearchableSelect
                        options={CALL_OUTCOME_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                        value={callForm.outcome}
                        onChange={(v) => updateCallForm('outcome', v as CallOutcome)}
                        placeholder="Outcome…"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">
                        Duration (min)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={callForm.durationMinutes}
                        onChange={(e) => updateCallForm('durationMinutes', e.target.value)}
                        placeholder="e.g. 5"
                        className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">Spoke with</label>
                      <input
                        type="text"
                        value={callForm.spokeWith}
                        onChange={(e) => updateCallForm('spokeWith', e.target.value)}
                        placeholder="Contact person name"
                        className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">
                        Interest level
                      </label>
                      <SearchableSelect
                        options={INTEREST_LEVEL_OPTIONS}
                        value={callForm.interestLevel}
                        onChange={(v) => updateCallForm('interestLevel', v as InterestLevel)}
                        placeholder="Interest…"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">
                        Next follow-up
                      </label>
                      <DateTimePicker
                        value={callForm.nextFollowUp}
                        onChange={(v) => updateCallForm('nextFollowUp', v)}
                        placeholder="Schedule follow-up"
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer pb-2">
                        <input
                          type="checkbox"
                          checked={callForm.followUpRequired}
                          onChange={(e) => updateCallForm('followUpRequired', e.target.checked)}
                          className="rounded border-stone-300 text-teal-600 focus:ring-teal-600"
                        />
                        Follow-up required
                      </label>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-stone-700 mb-1">
                        Disposition / summary
                      </label>
                      <input
                        type="text"
                        value={callForm.disposition}
                        onChange={(e) => updateCallForm('disposition', e.target.value)}
                        placeholder="e.g. Sent CIF quote, requested sample, price negotiation"
                        className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-stone-700 mb-1">Call notes</label>
                      <textarea
                        rows={2}
                        value={callForm.notes}
                        onChange={(e) => updateCallForm('notes', e.target.value)}
                        placeholder="Detailed conversation notes, buyer objections, next steps…"
                        className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmittingCall || callForm.pickedUp === null}
                      className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium disabled:opacity-40 transition-colors"
                    >
                      {isSubmittingCall ? 'Saving call log…' : 'Save call log'}
                    </button>
                  </div>
                </form>

                {(leadDetail.callLogs?.length ?? 0) > 0 && (
                  <div className="mt-4 pt-3 border-t border-teal-100">
                    <p className="text-xs font-medium text-stone-500 mb-2">Recent call history</p>
                    <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                      {leadDetail.callLogs.slice(0, 8).map((log) => (
                        <div
                          key={log.id}
                          className="flex items-start justify-between gap-2 text-xs bg-white/80 border border-stone-100 rounded-lg px-2.5 py-2"
                        >
                          <div>
                            <span
                              className={`inline-flex items-center gap-1 font-medium ${
                                log.pickedUp ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {log.pickedUp ? (
                                <PhoneCall className="w-3 h-3" />
                              ) : (
                                <PhoneMissed className="w-3 h-3" />
                              )}
                              {OUTCOME_LABELS[log.outcome]}
                            </span>
                            <span className="text-stone-500 ml-1">
                              · {log.channel} · {log.performedByName}
                            </span>
                            {log.notes && (
                              <p className="text-stone-600 mt-0.5 line-clamp-2">{log.notes}</p>
                            )}
                          </div>
                          <span className="text-xs text-stone-400 shrink-0">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Notes & Activity Timeline */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="border border-stone-200 rounded-xl p-4 bg-white flex flex-col h-80">
                <h4 className="text-sm font-semibold text-stone-800 mb-3">Trade Notes & Remarks</h4>

                <form onSubmit={handleAddNote} className="mb-3 flex gap-2">
                  <input
                    type="text"
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    placeholder="Add export note, CIF rate quote, sample feedback..."
                    className="flex-1 px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 text-stone-800"
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingNote || !newNoteContent.trim()}
                    className="px-3 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-medium disabled:opacity-40 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {leadDetail.notes.length === 0 ? (
                    <p className="text-stone-400 text-sm text-center py-8">No notes logged yet.</p>
                  ) : (
                    leadDetail.notes.map((note) => (
                      <div
                        key={note.id}
                        className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 text-sm"
                      >
                        <p className="text-stone-800 leading-relaxed">{note.content}</p>
                        <div className="flex items-center justify-between text-xs text-stone-400 mt-1.5">
                          <span>{note.authorName}</span>
                          <span>{new Date(note.createdAt).toLocaleString()}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="border border-stone-200 rounded-xl p-4 bg-white flex flex-col h-80">
                <h4 className="text-sm font-semibold text-stone-800 mb-3 flex items-center justify-between">
                  <span>Activity Timeline</span>
                  <Clock className="w-3.5 h-3.5 text-stone-400" />
                </h4>
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {leadDetail.activities.map((act) => (
                    <div key={act.id} className="relative pl-4 border-l-2 border-stone-200">
                      <div
                        className={`absolute -left-[5px] top-1 w-2 h-2 rounded-full ${
                          act.type === 'call_logged'
                            ? act.title.includes('Connected')
                              ? 'bg-emerald-500'
                              : 'bg-amber-500'
                            : act.type === 'followup_scheduled'
                              ? 'bg-violet-500'
                              : 'bg-teal-600'
                        }`}
                      />
                      <p className="text-sm font-medium text-stone-800">{act.title}</p>
                      <p className="text-xs text-stone-500 mt-0.5">{act.description}</p>
                      <span className="text-xs text-stone-400 mt-1 block">
                        {act.performedByName} · {new Date(act.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={closeDetail}
                className="px-4 py-2 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50 font-medium text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveDetail}
                disabled={!detailDirty || isSavingDetail}
                className="px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-medium text-sm disabled:opacity-40 transition-colors shadow-sm"
              >
                {isSavingDetail ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Quick call log from lead card */}
      <Modal
        isOpen={!!quickCallLead}
        onClose={() => {
          setQuickCallLead(null);
          setCallForm(emptyCallForm());
        }}
        title={quickCallLead ? `Log call · ${quickCallLead.company}` : 'Log call'}
        subtitle={
          quickCallLead ? `${quickCallLead.name} · ${quickCallLead.phoneNumber || 'No phone'}` : ''
        }
        maxWidth="lg"
      >
        {quickCallLead && hasPermission('leads.edit') && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitCallLog(quickCallLead.id, callForm);
            }}
            className="space-y-4"
            style={{ fontFamily: 'var(--vo-font)' }}
          >
            {quickCallLead.phoneNumber && (
              <a
                href={`tel:${quickCallLead.phoneNumber}`}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-teal-200 bg-teal-50 text-teal-800 font-medium text-sm hover:bg-teal-100"
              >
                <Phone className="w-4 h-4" />
                Dial {quickCallLead.phoneNumber}
              </a>
            )}

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Was the call picked up? *
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => updateCallForm('pickedUp', true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium ${
                    callForm.pickedUp === true
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-stone-700 border-stone-200'
                  }`}
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  Picked up
                </button>
                <button
                  type="button"
                  onClick={() => updateCallForm('pickedUp', false)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium ${
                    callForm.pickedUp === false
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white text-stone-700 border-stone-200'
                  }`}
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  Not picked up
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Outcome</label>
                <SearchableSelect
                  options={CALL_OUTCOME_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                  value={callForm.outcome}
                  onChange={(v) => updateCallForm('outcome', v as CallOutcome)}
                  placeholder="Outcome…"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Next follow-up</label>
                <DateTimePicker
                  value={callForm.nextFollowUp}
                  onChange={(v) => updateCallForm('nextFollowUp', v)}
                  placeholder="Schedule follow-up"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-stone-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={callForm.notes}
                  onChange={(e) => updateCallForm('notes', e.target.value)}
                  placeholder="Quick call notes…"
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setQuickCallLead(null);
                  setCallForm(emptyCallForm());
                }}
                className="px-4 py-2 rounded-lg border border-stone-200 text-stone-700 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingCall || callForm.pickedUp === null}
                className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium disabled:opacity-40"
              >
                {isSubmittingCall ? 'Saving…' : 'Save call log'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* AUTOMATIC ASSIGNMENT CONFIGURATION MODAL */}
      <Modal
        isOpen={isAssignmentModalOpen}
        onClose={() => setIsAssignmentModalOpen(false)}
        title="Automatic Lead Assignment Settings"
        subtitle="Configure Round Robin, Country, and Product-based assignment rules"
        maxWidth="2xl"
      >
        {isLoadingAssignment || !assignmentConfig ? (
          <div className="py-10 text-center text-stone-400">Loading assignment configuration...</div>
        ) : (
          <div className="space-y-6 text-xs text-stone-700" style={{ fontFamily: 'var(--vo-font)' }}>
            {/* Enable switch & default mode */}
            <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-stone-900 text-sm">Automatic Assignment Engine</h4>
                  <p className="text-stone-500 text-xs">Automatically assign incoming RFQs and leads</p>
                </div>
                <input
                  type="checkbox"
                  checked={assignmentConfig.enabled}
                  onChange={(e) =>
                    setAssignmentConfig({ ...assignmentConfig, enabled: e.target.checked })
                  }
                  className="w-5 h-5 rounded text-teal-600 focus:ring-teal-500 border-stone-300"
                />
              </div>

              <div className="pt-2 border-t border-stone-200">
                <label className="block text-xs font-medium text-stone-700 mb-1">Assignment Mode</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { value: 'rules', label: 'Hybrid Rules', desc: 'Country → Product → Round Robin' },
                    { value: 'round_robin', label: 'Round Robin', desc: 'Even distribution' },
                    { value: 'country', label: 'Country Based', desc: 'Match country' },
                    { value: 'product', label: 'Product Based', desc: 'Match product' },
                  ].map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setAssignmentConfig({ ...assignmentConfig, defaultMode: m.value })}
                      className={`p-2.5 rounded-lg border text-left transition-colors ${
                        assignmentConfig.defaultMode === m.value
                          ? 'border-teal-600 bg-teal-50 text-teal-900 font-semibold'
                          : 'border-stone-200 bg-white hover:border-stone-300 text-stone-700'
                      }`}
                    >
                      <div className="font-medium text-xs">{m.label}</div>
                      <div className="text-[10px] text-stone-500 mt-0.5">{m.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Country Rules */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-stone-800 text-sm">1. Country Assignment Rules</h4>
                <span className="text-stone-500 text-xs">
                  {(assignmentConfig.countryRules || []).length} active rule(s)
                </span>
              </div>
              <div className="space-y-2">
                {(assignmentConfig.countryRules || []).map((rule: any, idx: number) => {
                  const assignedUser = teamMembers.find(
                    (m) => m.id === (rule.userId?.id || rule.userId?._id || rule.userId),
                  );
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 bg-white border border-stone-200 rounded-lg"
                    >
                      <div>
                        <span className="font-medium text-stone-800">{rule.country}</span>
                        <span className="text-stone-400 mx-2">→</span>
                        <span className="text-teal-700 font-medium">
                          {assignedUser ? assignedUser.name : 'Unknown User'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = [...(assignmentConfig.countryRules || [])];
                          updated.splice(idx, 1);
                          setAssignmentConfig({ ...assignmentConfig, countryRules: updated });
                        }}
                        className="text-stone-400 hover:text-rose-600 p-1"
                        title="Remove rule"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}

                {/* Add country rule */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newCountryRule.country}
                    onChange={(e) => setNewCountryRule({ ...newCountryRule, country: e.target.value })}
                    placeholder="Country (e.g. United States)"
                    className="flex-1 px-3 py-1.5 border border-stone-200 rounded-lg text-xs"
                  />
                  <select
                    value={newCountryRule.userId}
                    onChange={(e) => setNewCountryRule({ ...newCountryRule, userId: e.target.value })}
                    className="flex-1 px-3 py-1.5 border border-stone-200 rounded-lg text-xs bg-white"
                  >
                    <option value="">Select Assignee…</option>
                    {teamMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newCountryRule.country.trim() || !newCountryRule.userId) return;
                      setAssignmentConfig({
                        ...assignmentConfig,
                        countryRules: [
                          ...(assignmentConfig.countryRules || []),
                          { country: newCountryRule.country.trim(), userId: newCountryRule.userId },
                        ],
                      });
                      setNewCountryRule({ country: '', userId: '' });
                    }}
                    disabled={!newCountryRule.country.trim() || !newCountryRule.userId}
                    className="px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-medium disabled:opacity-40"
                  >
                    Add Rule
                  </button>
                </div>
              </div>
            </div>

            {/* Product Rules */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-stone-800 text-sm">2. Product Assignment Rules</h4>
                <span className="text-stone-500 text-xs">
                  {(assignmentConfig.productRules || []).length} active rule(s)
                </span>
              </div>
              <div className="space-y-2">
                {(assignmentConfig.productRules || []).map((rule: any, idx: number) => {
                  const assignedUser = teamMembers.find(
                    (m) => m.id === (rule.userId?.id || rule.userId?._id || rule.userId),
                  );
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 bg-white border border-stone-200 rounded-lg"
                    >
                      <div>
                        <span className="font-medium text-stone-800">{rule.product}</span>
                        <span className="text-stone-400 mx-2">→</span>
                        <span className="text-teal-700 font-medium">
                          {assignedUser ? assignedUser.name : 'Unknown User'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = [...(assignmentConfig.productRules || [])];
                          updated.splice(idx, 1);
                          setAssignmentConfig({ ...assignmentConfig, productRules: updated });
                        }}
                        className="text-stone-400 hover:text-rose-600 p-1"
                        title="Remove rule"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}

                {/* Add product rule */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newProductRule.product}
                    onChange={(e) => setNewProductRule({ ...newProductRule, product: e.target.value })}
                    placeholder="Product keyword (e.g. Makhana, Foxnut)"
                    className="flex-1 px-3 py-1.5 border border-stone-200 rounded-lg text-xs"
                  />
                  <select
                    value={newProductRule.userId}
                    onChange={(e) => setNewProductRule({ ...newProductRule, userId: e.target.value })}
                    className="flex-1 px-3 py-1.5 border border-stone-200 rounded-lg text-xs bg-white"
                  >
                    <option value="">Select Assignee…</option>
                    {teamMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newProductRule.product.trim() || !newProductRule.userId) return;
                      setAssignmentConfig({
                        ...assignmentConfig,
                        productRules: [
                          ...(assignmentConfig.productRules || []),
                          { product: newProductRule.product.trim(), userId: newProductRule.userId },
                        ],
                      });
                      setNewProductRule({ product: '', userId: '' });
                    }}
                    disabled={!newProductRule.product.trim() || !newProductRule.userId}
                    className="px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-medium disabled:opacity-40"
                  >
                    Add Rule
                  </button>
                </div>
              </div>
            </div>

            {/* Round Robin Members Pool */}
            <div className="space-y-2">
              <h4 className="font-semibold text-stone-800 text-sm">3. Round Robin Distribution Pool</h4>
              <p className="text-stone-500 text-xs">Members included in the round-robin rotation</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {teamMembers.map((m) => {
                  const selectedIds = (assignmentConfig.roundRobinUserIds || []).map(
                    (u: any) => u?.id || u?._id || u,
                  );
                  const isSelected = selectedIds.includes(m.id);
                  return (
                    <label
                      key={m.id}
                      className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-teal-50 border-teal-300 text-teal-900 font-medium'
                          : 'bg-white border-stone-200 text-stone-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => {
                          const updated = e.target.checked
                            ? [...selectedIds, m.id]
                            : selectedIds.filter((id: string) => id !== m.id);
                          setAssignmentConfig({ ...assignmentConfig, roundRobinUserIds: updated });
                        }}
                        className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-stone-300"
                      />
                      <span className="truncate">{m.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-2 pt-3 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setIsAssignmentModalOpen(false)}
                className="px-4 py-2 border border-stone-200 text-stone-700 rounded-lg hover:bg-stone-50 font-medium text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAssignmentConfig}
                disabled={isSavingAssignment}
                className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-medium text-xs disabled:opacity-40"
              >
                {isSavingAssignment ? 'Saving…' : 'Save Assignment Settings'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ImportWizard
        entity="leads"
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onComplete={() => fetchLeads(currentPage)}
      />
    </div>
  );
};
