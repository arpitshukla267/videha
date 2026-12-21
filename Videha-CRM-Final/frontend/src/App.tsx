import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Topbar } from './components/layout/Topbar';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { LeadsPage } from './features/leads/LeadsPage';
import { CustomersPage } from './features/customers/CustomersPage';
import { TasksPage } from './features/tasks/TasksPage';
import { OrdersPage } from './features/orders/OrdersPage';
import { FinancePage } from './features/finance/FinancePage';
import { BillsPage } from './features/bills/BillsPage';
import { TeamPage } from './features/team/TeamPage';
import { ReportsPage } from './features/reports/ReportsPage';
import { SettingsPage } from './features/settings/SettingsPage';
import { FollowUpsPage } from './features/followups/FollowUpsPage';
import { QuotationsPage } from './features/quotations/QuotationsPage';
import { QuotationBuilderPage } from './features/quotations/QuotationBuilderPage';
import type { BuilderQuotationData } from './lib/crmToBuilderQuotation';
import { DocumentsPage } from './features/documents/DocumentsPage';
import { ShipmentsPage } from './features/shipments/ShipmentsPage';
import { SuppliersPage } from './features/suppliers/SuppliersPage';
import { PublicOrderTrackingPage } from './features/tracking/PublicOrderTrackingPage';
import { LoginPage } from './features/auth/LoginPage';
import { ProfileModal } from './components/ui/ProfileModal';
import { Sidebar, NavigationTab, SIDEBAR_COLLAPSED_WIDTH } from './components/layout/Sidebar';

const CrmApp: React.FC = () => {
  const { user, isLoading, hasPermission, permissions } = useAuth();
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  React.useEffect(() => {
    document.querySelector('main')?.parentElement?.scrollTo(0, 0);
  }, [currentTab]);
  const [publicOrderCode, setPublicOrderCode] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [focusEntityId, setFocusEntityId] = useState<string | null>(null);
  const [initialLeadMemberFilter, setInitialLeadMemberFilter] = useState<string | null>(null);
  const [quotationBuilderPayload, setQuotationBuilderPayload] = useState<BuilderQuotationData | null>(
    null,
  );

  // Check URL pathname or query for /order-tracking
  useEffect(() => {
    const path = window.location.pathname;
    const urlParams = new URLSearchParams(window.location.search);
    const orderParam = urlParams.get('order');

    if (path === '/order-tracking' || urlParams.get('page') === 'order-tracking') {
      setCurrentTab('public-tracking');
      if (orderParam) {
        setPublicOrderCode(orderParam);
      }
    }
  }, []);

  // Land users without dashboard access on their first available module
  useEffect(() => {
    if (!user || isLoading) return;
    if (currentTab !== 'dashboard') return;
    if (hasPermission('dashboard.view')) return;

    const fallbacks: Array<{ tab: NavigationTab; perm: string }> = [
      { tab: 'leads', perm: 'leads.view' },
      { tab: 'customers', perm: 'customers.view' },
      { tab: 'followups', perm: 'followups.view' },
      { tab: 'quotations', perm: 'quotations.view' },
      { tab: 'documents', perm: 'documents.view' },
      { tab: 'tasks', perm: 'tasks.view' },
      { tab: 'orders', perm: 'orders.view' },
      { tab: 'shipments', perm: 'shipments.view' },
      { tab: 'suppliers', perm: 'suppliers.view' },
      { tab: 'finance', perm: 'finance.view' },
      { tab: 'bills', perm: 'bills.view' },
      { tab: 'team', perm: 'users.view' },
      { tab: 'reports', perm: 'reports.view' },
      { tab: 'settings', perm: 'settings.manage' },
    ];
    const next = fallbacks.find((f) => hasPermission(f.perm));
    if (next) setCurrentTab(next.tab);
  }, [user, isLoading, permissions, currentTab, hasPermission]);

  const handleNavigate = (tab: NavigationTab, entityId?: string, extra?: { filter?: string }) => {
    setFocusEntityId(entityId || null);
    if (extra?.filter) {
      setInitialLeadMemberFilter(extra.filter);
    }
    setCurrentTab(tab);
  };

  const clearFocusEntity = () => setFocusEntityId(null);

  const handleOpenPublicTracking = (orderCode?: string) => {
    if (orderCode) {
      setPublicOrderCode(orderCode);
    }
    setCurrentTab('public-tracking');
  };

  // If loading session
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center vo-splash bg-slate-50">
        <div className="text-center space-y-4">
          <div className="w-36 h-36 rounded-xl flex items-center justify-center mx-auto -mb-6">
            <img src="/logo.png" alt="Videha Overseas" className="h-48 w-48 object-contain" />
          </div>
          <p className="text-xs font-medium text-[#104a27] tracking-wide">Initializing Videha CRM…</p>
        </div>
      </div>
    );
  }

  // Public URL (logged out): full standalone portal
  if (currentTab === 'public-tracking' && !user) {
    return <PublicOrderTrackingPage initialOrderCode={publicOrderCode} isLoggedIn={false} />;
  }

  // If not logged in, render LoginPage
  if (!user) {
    return <LoginPage onOpenPublicTracking={() => setCurrentTab('public-tracking')} />;
  }

  // Safe fallback if user has no permission for current tab
  const renderTabContent = () => {
    switch (currentTab) {
      case 'dashboard':
        if (!hasPermission('dashboard.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view the Dashboard.
            </div>
          );
        }
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'leads':
        if (!hasPermission('leads.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Leads.
            </div>
          );
        }
        return (
          <LeadsPage
            focusLeadId={focusEntityId}
            onFocusConsumed={clearFocusEntity}
            initialMemberFilter={initialLeadMemberFilter}
            onFilterConsumed={() => setInitialLeadMemberFilter(null)}
          />
        );
      case 'customers':
        if (!hasPermission('customers.view') && !hasPermission('leads.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Customers.
            </div>
          );
        }
        return (
          <CustomersPage
            onNavigate={handleNavigate}
            focusCustomerId={focusEntityId}
            onFocusConsumed={clearFocusEntity}
          />
        );
      case 'followups':
        if (!hasPermission('followups.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Follow-ups.
            </div>
          );
        }
        return <FollowUpsPage />;
      case 'quotations':
        if (!hasPermission('quotations.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Quotations.
            </div>
          );
        }
        return (
          <QuotationsPage
            onOpenBuilder={(payload) => {
              setQuotationBuilderPayload(payload ?? null);
              setCurrentTab('quotation-builder');
            }}
          />
        );
      case 'quotation-builder':
        if (!hasPermission('quotations.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to use the Quotation Builder.
            </div>
          );
        }
        return (
          <QuotationBuilderPage
            initialPayload={quotationBuilderPayload}
            onBack={() => {
              setQuotationBuilderPayload(null);
              setCurrentTab('quotations');
            }}
          />
        );
      case 'documents':
        if (!hasPermission('documents.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Documents.
            </div>
          );
        }
        return <DocumentsPage />;
      case 'tasks':
        if (!hasPermission('tasks.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Tasks.
            </div>
          );
        }
        return <TasksPage focusTaskId={focusEntityId} onFocusConsumed={clearFocusEntity} />;
      case 'orders':
        if (!hasPermission('orders.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Orders.
            </div>
          );
        }
        return (
          <OrdersPage
            onNavigate={handleNavigate}
            onOpenPublicTracking={handleOpenPublicTracking}
            focusOrderId={focusEntityId}
            onFocusConsumed={clearFocusEntity}
          />
        );
      case 'shipments':
        if (!hasPermission('shipments.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Shipments.
            </div>
          );
        }
        return <ShipmentsPage />;
      case 'suppliers':
        if (!hasPermission('suppliers.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Suppliers.
            </div>
          );
        }
        return <SuppliersPage />;
      case 'finance':
        if (!hasPermission('finance.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Finance.
            </div>
          );
        }
        return <FinancePage onNavigate={handleNavigate} />;
      case 'bills':
        if (!hasPermission('bills.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Bills.
            </div>
          );
        }
        return <BillsPage />;
      case 'team':
        if (!hasPermission('users.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Team Directory.
            </div>
          );
        }
        return <TeamPage />;
      case 'reports':
        if (!hasPermission('reports.view')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to view Reports.
            </div>
          );
        }
        return <ReportsPage />;
      case 'settings':
        if (!hasPermission('settings.manage')) {
          return (
            <div className="p-8 text-center text-xs text-slate-500">
              You do not have permission to manage Settings.
            </div>
          );
        }
        return <SettingsPage />;
      case 'public-tracking':
        return <PublicOrderTrackingPage initialOrderCode={publicOrderCode} isLoggedIn embedded />;
      default:
        return hasPermission('dashboard.view') ? (
          <DashboardPage onNavigate={handleNavigate} />
        ) : (
          <div className="p-8 text-center text-xs text-slate-500">No modules available.</div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          clearFocusEntity();
          if (tab === 'public-tracking') {
            setPublicOrderCode('VO-2026-0182');
          }
          setCurrentTab(tab);
        }}
        unreadCount={0}
      />

      {/* Main Content Area */}
      <div
        className={`flex flex-col min-w-0 h-screen ${
          currentTab === 'quotation-builder' ? 'overflow-hidden' : 'overflow-y-auto'
        }`}
        style={{ marginLeft: 'var(--rail)' }}
      >
        <Topbar
          currentTab={currentTab}
          onNavigate={handleNavigate}
          onOpenProfile={() => setIsProfileOpen(true)}
        />

        <main
          key={currentTab}
          className={
            currentTab === 'quotation-builder'
              ? 'flex-1 min-h-0 overflow-hidden'
              : 'flex-1 pb-12'
          }
        >
          {renderTabContent()}
        </main>
      </div>

      {/* User Profile / Password Modal */}
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <CrmApp />
    </AuthProvider>
  );
}
