import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { TakingOffPage } from './components/TakingOffPage';
const NeoppeAiPage = React.lazy(() =>
  import('./components/NeoppeAiPage').then((m) => ({ default: m.NeoppeAiPage }))
);
const CommercialHubPage = React.lazy(() =>
  import('./components/CommercialHubPage').then((m) => ({ default: m.CommercialHubPage }))
);
import { ProjectsPage } from './components/ProjectsPage';
import { RateAnalysisPage } from './components/RateAnalysisPage';
import { MarketPricesPage } from './components/MarketPricesPage';
import { LaborRatesPage } from './components/LaborRatesPage';
import { ItemCatalogPage } from './components/ItemCatalogPage';
import { BarBendingSchedulePage } from './components/BarBendingSchedulePage';
import { UserManagementPage } from './components/UserManagementPage';
import { ReportsPage } from './components/ReportsPage';
import { AuthScreen } from './components/AuthScreen';
import { LandingPage } from './components/LandingPage';
import { EmailVerificationBanner } from './components/EmailVerificationBanner';
import { UserProfileModal } from './components/UserProfileModal';
import { DashboardPage } from './components/DashboardPage';
import { CreateProjectModal } from './components/CreateProjectModal';
import { BOQTemplateModal } from './components/BOQTemplateModal';
import { Project, TakingOffItem, MarketPriceItem, LaborRateItem } from './types/takingOff';
import { User, UserActivityLog, UserRole, Department, UserStatus, ROLE_PERMISSIONS_PRESETS } from './types/user';
import { logoutApi } from './api/authApi';
import { createProjectApi, createTakingOffItemApi, updateProjectApi, deleteProjectApi } from './api/projectsApi';
import { createUserApi, updateUserApi, toggleUserStatusApi, createUserActivityLogApi } from './api/usersApi';
import { 
  useSessionQuery,
  useProjectsQuery, 
  useMarketPricesQuery, 
  useLaborRatesQuery,
  useUsersQuery,
  useUserActivityLogsQuery,
  useTakingOffItemsQuery
} from './hooks/useEstimatingQueries';
import { ShieldAlert, Loader2 } from 'lucide-react';

export const App: React.FC = () => {
  // ─── Auth State (React Query) ──────────────────────────────────────────
  const sessionQuery = useSessionQuery();
  const currentUser = sessionQuery.data ?? null;
  const isRestoringSession = sessionQuery.isLoading;

  // ─── UI State ───────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [showAuth, setShowAuth] = useState<boolean>(false);
  const [activeProjectId, setActiveProjectId] = useState<string>('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] = useState(false);
  const [selectedBOQProject, setSelectedBOQProject] = useState<Project | null>(null);

  // ─── React Query: Fetch all data once at the top level ──────────────────
  const projectsQuery = useProjectsQuery();
  const marketPricesQuery = useMarketPricesQuery();
  const laborRatesQuery = useLaborRatesQuery();
  const usersQuery = useUsersQuery();
  const logsQuery = useUserActivityLogsQuery();
  
  const projects = projectsQuery.data || [];
  const marketPrices = marketPricesQuery.data || [];
  const laborRates = laborRatesQuery.data || [];
  const queryClient = useQueryClient();

  // ─── API Connection Offline Detection ───────────────────────────────
  const isOffline = projectsQuery.isError || marketPricesQuery.isError || laborRatesQuery.isError || usersQuery.isError;

  // ─── Map API Users DTO list to Client State ─────────────────────────────
  const users = useMemo(() => {
    return (usersQuery.data || []).map((u: any) => {
      const roleName = u.role === 'SystemAdministrator' || u.role === 'Superadmin' ? 'SystemAdministrator' : 
                       u.role === 'Client' || u.role === 'Client Auditor / Consultant' ? 'Client Auditor / Consultant' :
                       'Quantity Surveyor';

      return {
        id: u.id,
        userCode: `USR-QS-${u.id.substring(0, 4).toUpperCase()}`,
        fullName: `${u.firstName} ${u.lastName}`.trim() || u.email,
        email: u.email,
        phone: u.phoneNumber || '+234 800 000 0000',
        jobTitle: roleName === 'SystemAdministrator' ? 'System Administrator' : 'Quantity Surveyor',
        role: roleName as UserRole,
        department: (roleName === 'SystemAdministrator' ? 'Executive Leadership' : 'Commercial & Cost Management') as Department,
        status: ((u.lockoutEnd && new Date(u.lockoutEnd) > new Date()) ? 'Suspended' : 'Active') as UserStatus,
        authProvider: 'Local Account (Password)' as const,
        assignedProjectIds: [],
        mfaEnabled: true,
        permissions: ROLE_PERMISSIONS_PRESETS[roleName as UserRole] || ROLE_PERMISSIONS_PRESETS['Quantity Surveyor'],
        lastLogin: 'Never',
        createdAt: new Date().toISOString()
      };
    });
  }, [usersQuery.data]);

  // ─── Map API Activity Logs DTO list to Client State ─────────────────────
  const activityLogs = useMemo(() => {
    return (logsQuery.data || []).map((l: any) => ({
      id: l.id,
      userId: l.userId,
      userName: l.userName,
      userRole: l.userRole as UserRole,
      action: l.action,
      module: l.module as any,
      ipAddress: l.ipAddress,
      timestamp: l.timestamp
    }));
  }, [logsQuery.data]);

  // Session is managed by useSessionQuery — no useEffect needed.

  // ─── Derived data ───────────────────────────────────────────────────────
  const isAdmin = currentUser?.role === 'SystemAdministrator' || 
                  currentUser?.role === 'Superadmin' || 
                  currentUser?.permissions?.canManageUsers === true;

  const accessibleProjects = useMemo(() => {
    if (!currentUser) return [];
    return projects.filter(p => p.createdByUserId === currentUser.id || currentUser.assignedProjectIds?.includes(p.id));
  }, [projects, currentUser]);

  const accessibleProjectIds = useMemo(() => accessibleProjects.map(p => p.id), [accessibleProjects]);

  // ─── Fetch items only for accessible projects (per-project queries) ──────
  const primaryProjectId = accessibleProjectIds[0] || '';
  const { data: primaryItems = [] } = useTakingOffItemsQuery(primaryProjectId);
  
  const accessibleItems = useMemo(() => {
    return primaryItems.filter(i => accessibleProjectIds.includes(i.projectId));
  }, [primaryItems, accessibleProjectIds]);

  // Keep activeProjectId synchronized with accessible projects
  useEffect(() => {
    if (accessibleProjects.length > 0) {
      if (!accessibleProjectIds.includes(activeProjectId)) {
        setActiveProjectId(accessibleProjects[0].id);
      }
    } else {
      setActiveProjectId('');
    }
  }, [accessibleProjects, accessibleProjectIds, activeProjectId]);

  // ─── Handlers ───────────────────────────────────────────────────────────
  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch (e) {
      console.error('Logout error:', e);
    }
    localStorage.removeItem('norro_auth_token');
    sessionQuery.refetch(); // triggers 401 → clears query data → shows login
    setActiveTab('dashboard');
    queryClient.clear();
  };

  const handleAddProject = async (newProject: Project) => {
    if (!currentUser) return;

    const createdProject = await createProjectApi({
      projectCode: newProject.projectCode,
      name: newProject.name,
      clientName: newProject.clientName,
      location: newProject.location,
      budget: newProject.budget,
      description: newProject.description,
      startDate: newProject.startDate,
      completionDate: newProject.completionDate
    });

    queryClient.invalidateQueries({ queryKey: ['projects'] });
    setActiveProjectId(createdProject.id);
    setActiveTab('projects');

    try {
      await createUserActivityLogApi({
        userId: currentUser.id,
        userName: currentUser.fullName,
        userRole: currentUser.role,
        action: `Created New Quantity Surveying Project: ${createdProject.name} (${createdProject.projectCode})`,
        module: 'Taking-Off',
        ipAddress: '127.0.0.1'
      });
      queryClient.invalidateQueries({ queryKey: ['userActivityLogs'] });
    } catch (err) {
      console.warn('Failed to persist project activity log:', err);
    }
  };

  const handleUpdateProject = async (id: string, payload: any) => {
    try {
      const updated = await updateProjectApi(id, payload);
      if (updated) {
        queryClient.invalidateQueries({ queryKey: ['projects'] });
        if (currentUser) {
          await createUserActivityLogApi({
            userId: currentUser.id,
            userName: currentUser.fullName,
            userRole: currentUser.role,
            action: `Updated Construction Project: ${payload.name || id}`,
            module: 'Taking-Off',
            ipAddress: '127.0.0.1'
          });
          queryClient.invalidateQueries({ queryKey: ['userActivityLogs'] });
        }
      }
    } catch (err) {
      console.error('Failed to update project via API:', err);
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const success = await deleteProjectApi(id);
      if (success) {
        queryClient.invalidateQueries({ queryKey: ['projects'] });
        if (activeProjectId === id) {
          setActiveProjectId('');
        }
        if (currentUser) {
          await createUserActivityLogApi({
            userId: currentUser.id,
            userName: currentUser.fullName,
            userRole: currentUser.role,
            action: `Soft-Deleted Construction Project ID ${id}`,
            module: 'Taking-Off',
            ipAddress: '127.0.0.1'
          });
          queryClient.invalidateQueries({ queryKey: ['userActivityLogs'] });
        }
      }
    } catch (err) {
      console.error('Failed to delete project via API:', err);
    }
  };

  const handleSaveItem = async (savedItem: TakingOffItem) => {
    try {
      const createdItem = await createTakingOffItemApi(savedItem.projectId, {
        boqSection: savedItem.boqSection || 'Bill 4: Superstructure',
        itemReference: savedItem.itemReference || `TAK-${Math.floor(1000 + Math.random() * 9000)}`,
        element: savedItem.element || 'Blockwork',
        description: savedItem.description,
        location: savedItem.location || 'Site',
        classificationCode: savedItem.classificationCode || 'F10/210',
        unit: savedItem.unit || 'm²',
        timesing: savedItem.timesing || 1,
        length: savedItem.length,
        width: savedItem.width,
        height: savedItem.height,
        wastePercentage: savedItem.wastePercentage || 5
      });

      queryClient.invalidateQueries({ queryKey: ['takingOffItems', savedItem.projectId] });
    } catch (err) {
      console.error('Failed to save taking-off item:', err);
    }
  };

  const handleDeleteItem = (id: string) => {
    queryClient.invalidateQueries({ queryKey: ['takingOffItems'] });
  };

  const handleUpdateProfile = (updatedFields: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updatedFields };
    queryClient.setQueryData(['session'], updated);
    queryClient.invalidateQueries({ queryKey: ['users'] });
  };

  const onAddUser = async (newUser: User) => {
    const nameParts = newUser.fullName.trim().split(' ');
    const firstName = nameParts[0] || newUser.fullName;
    const lastName = nameParts.slice(1).join(' ') || '';
    
    await createUserApi({
      email: newUser.email,
      firstName,
      lastName,
      role: newUser.role === 'SystemAdministrator' ? 'SystemAdministrator' : 'Quantity Surveyor'
    });

    if (currentUser) {
      await createUserActivityLogApi({
        userId: currentUser.id,
        userName: currentUser.fullName,
        userRole: currentUser.role,
        action: `Invited new team member: ${newUser.fullName} (${newUser.email})`,
        module: 'User Management',
        ipAddress: '127.0.0.1'
      });
    }

    queryClient.invalidateQueries({ queryKey: ['users'] });
    queryClient.invalidateQueries({ queryKey: ['userActivityLogs'] });
  };

  const onUpdateUser = async (id: string, updatedFields: Partial<User>) => {
    if (updatedFields.status) {
      const lockout = updatedFields.status === 'Suspended';
      await toggleUserStatusApi(id, lockout);
      
      if (currentUser) {
        const targetUser = users.find(u => u.id === id);
        const actionText = lockout 
          ? `Suspended user account: ${targetUser?.fullName || id}`
          : `Reactivated user account: ${targetUser?.fullName || id}`;
        await createUserActivityLogApi({
          userId: currentUser.id,
          userName: currentUser.fullName,
          userRole: currentUser.role,
          action: actionText,
          module: 'User Management',
          ipAddress: '127.0.0.1'
        });
      }
    } else {
      const targetUser = users.find(u => u.id === id);
      if (targetUser) {
        const nameParts = (updatedFields.fullName || targetUser.fullName).trim().split(' ');
        const firstName = nameParts[0] || targetUser.fullName;
        const lastName = nameParts.slice(1).join(' ') || '';
        await updateUserApi(id, {
          firstName,
          lastName,
          role: updatedFields.role || targetUser.role
        });
      }
    }
    queryClient.invalidateQueries({ queryKey: ['users'] });
    queryClient.invalidateQueries({ queryKey: ['userActivityLogs'] });
  };

  const onDeleteUser = async (id: string) => {
    await toggleUserStatusApi(id, true);
    queryClient.invalidateQueries({ queryKey: ['users'] });
  };

  // ─── Render: Auth Screen ────────────────────────────────────────────────
  if (isRestoringSession) {
    return (
      <div className="min-h-screen bg-surface-dark flex flex-col items-center justify-center space-y-4 text-white">
        <div className="star-field" />
        <Loader2 className="w-10 h-10 text-brand-600 animate-spin" />
        <p className="text-xs text-slate-400 font-bold tracking-wide">Restoring secure session...</p>
      </div>
    );
  }

  if (!currentUser) {
    if (!showAuth) {
      return <LandingPage onGetStarted={() => setShowAuth(true)} />;
    }
    return (        <AuthScreen 
        onLoginSuccess={(_user) => {
          sessionQuery.refetch(); // refetch /me with the new token
          setActiveTab('dashboard');
        }} 
      />
    );
  }

  // ─── Render: Main App Layout ────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-surface-dark flex flex-col font-sans text-white antialiased selection:bg-brand-500/30 selection:text-white relative">
      {/* Star field background */}
      <div className="star-field" />

      {/* Top Header Bar */}
      <Header 
        currentUser={currentUser}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        onLogout={handleLogout}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen(prev => !prev)}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebar={() => setIsSidebarCollapsed(prev => !prev)}
      />

      {/* Email Verification Banner */}
      {currentUser?.isEmailVerified === false && (
        <EmailVerificationBanner email={currentUser.email} />
      )}

      {/* Main Layout Grid */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar Navigation */}
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab}
          currentUser={currentUser}
          projectCount={accessibleProjects.length}
          userCount={users.length}
          marketPriceCount={marketPrices.length}
          laborRateCount={laborRates.length}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(prev => !prev)}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Content Workspace Views */}
        <main className="flex-1 overflow-y-auto bg-surface-dark/50 text-white">
          {activeTab === 'dashboard' && (
            <DashboardPage 
              currentUser={currentUser}
              projects={accessibleProjects}
              items={accessibleItems}
              isOffline={isOffline}
              onOpenCreateProjectModal={() => setIsCreateProjectModalOpen(true)}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onSelectProject={(projId) => {
                setActiveProjectId(projId);
                setActiveTab('projects');
              }}
              onOpenBOQModal={(proj) => setSelectedBOQProject(proj)}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsPage 
              projects={accessibleProjects}
              items={accessibleItems}
              marketPrices={marketPrices}
              laborRates={laborRates}
              isOffline={isOffline}
              onSaveItem={handleSaveItem}
              onDeleteItem={handleDeleteItem}
              onDuplicateItem={(item) => handleSaveItem({ ...item, id: 'itm-' + Date.now() })}
              onUpdateProjectDrawings={(projId, drawings) => {
                queryClient.setQueryData(['projects'], (old: Project[] | undefined) => 
                  old?.map(p => p.id === projId ? { ...p, drawings } : p)
                );
              }}
              onOpenCreateProjectModal={() => setIsCreateProjectModalOpen(true)}
              onUpdateProject={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
              onNavigateTab={(tab) => setActiveTab(tab)}
              activeProjectId={activeProjectId}
              setActiveProjectId={setActiveProjectId}
            />
          )}

          <Suspense fallback={<div className="p-6 text-sm text-navy-500">Loading workspace...</div>}>
            {activeTab === 'neoppe-ai' && <NeoppeAiPage />}

            {activeTab === 'commercial-hub' && (
              <CommercialHubPage projects={accessibleProjects} activeProjectId={activeProjectId} />
            )}
          </Suspense>

          {activeTab === 'taking-off' && (
            <TakingOffPage 
              projects={accessibleProjects}
              items={accessibleItems}
              isOffline={isOffline}
              onSaveItem={handleSaveItem}
              onDeleteItem={handleDeleteItem}
              onDuplicateItem={(item) => handleSaveItem({ ...item, id: 'itm-' + Date.now() })}
              activeProjectId={activeProjectId}
            />
          )}

          {activeTab === 'rate-analysis' && (
            <RateAnalysisPage 
              marketPrices={marketPrices}
              laborRates={laborRates}
              isOffline={isOffline}
            />
          )}

          {activeTab === 'bbs' && (
            <BarBendingSchedulePage 
              activeProjectId={activeProjectId}
              isOffline={isOffline}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'market-prices' && (
            <MarketPricesPage 
              prices={marketPrices}
              isOffline={isOffline}
              onUpdatePrice={(id, price) => {
                queryClient.setQueryData(['marketPrices'], (old: MarketPriceItem[] | undefined) =>
                  old?.map(p => p.id === id ? { ...p, currentPrice: price, lastUpdated: new Date().toISOString() } : p)
                );
              }}
              onAddPriceItem={(newPrice) => {
                queryClient.setQueryData(['marketPrices'], (old: MarketPriceItem[] | undefined) =>
                  [newPrice, ...(old || [])]
                );
              }}
            />
          )}

          {activeTab === 'labor-rates' && (
            <LaborRatesPage 
              rates={laborRates}
              isOffline={isOffline}
              onUpdateRate={(id, newGangRate, newOutput) => {
                queryClient.setQueryData(['laborRates'], (old: LaborRateItem[] | undefined) =>
                  old?.map(r => r.id === id ? { ...r, dailyGangRate: newGangRate, dailyOutputUnitArea: newOutput, lastUpdated: new Date().toISOString() } : r)
                );
              }}
              onAddRateItem={(newRate) => {
                queryClient.setQueryData(['laborRates'], (old: LaborRateItem[] | undefined) =>
                  [newRate, ...(old || [])]
                );
              }}
            />
          )}

          {activeTab === 'item-catalog' && (
            <ItemCatalogPage 
              catalogItems={[]}
              isOffline={isOffline}
              onAddCatalogEntry={(entry) => {
                queryClient.invalidateQueries({ queryKey: ['itemCatalog'] });
              }}
            />
          )}

          {activeTab === 'user-management' && (
            isAdmin ? (
              <UserManagementPage 
                users={users}
                projects={accessibleProjects}
                activityLogs={activityLogs}
                isOffline={isOffline}
                onAddUser={onAddUser}
                onUpdateUser={onUpdateUser}
                onDeleteUser={onDeleteUser}
              />
            ) : (
              <div className="p-8 text-center bg-surface-card/60 backdrop-blur-sm rounded-3xl m-6 border border-surface-edge/30 shadow-glass space-y-4 font-sans">
                <div className="w-14 h-14 bg-red-500/10 text-red-400 rounded-2xl flex items-center justify-center mx-auto border border-red-500/20">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h3 className="font-extrabold text-white text-lg">Access Restricted to System Administrators</h3>
                <p className="text-xs text-white/40 max-w-md mx-auto font-medium">
                  User Management & Security RBAC configuration requires System Administrator privileges.
                </p>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl transition-all"
                >
                  Return to Dashboard
                </button>
              </div>
            )
          )}

          {activeTab === 'reports' && (
            <ReportsPage 
              projects={accessibleProjects}
              items={accessibleItems}
              marketPrices={marketPrices}
              laborRates={laborRates}
              isOffline={isOffline}
            />
          )}
        </main>
      </div>

      {/* User Profile Settings Modal */}
      {currentUser && (
        <UserProfileModal 
          isOpen={isProfileModalOpen}
          currentUser={currentUser}
          onClose={() => setIsProfileModalOpen(false)}
          onUpdateProfile={handleUpdateProfile}
        />
      )}

      {/* Global Project Modals */}
      {isCreateProjectModalOpen && (
        <CreateProjectModal 
          isOpen={isCreateProjectModalOpen}
          currentUser={currentUser}
          onAddProject={handleAddProject}
          onClose={() => setIsCreateProjectModalOpen(false)}
        />
      )}

      {selectedBOQProject && (
        <BOQTemplateModal 
          project={selectedBOQProject}
          items={accessibleItems.filter(i => i.projectId === selectedBOQProject.id)}
          marketPrices={marketPrices}
          laborRates={laborRates}
          onClose={() => setSelectedBOQProject(null)}
        />
      )}
    </div>
  );
};

export default App;
