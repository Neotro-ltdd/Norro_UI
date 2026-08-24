import { User, UserActivityLog, ROLE_PERMISSIONS_PRESETS } from '../types/user';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-001',
    userCode: 'USR-ADM-01',
    fullName: 'Otoabasi Nenty',
    email: 'nenty.otoabasi@vatebra.com',
    phone: '+234 803 123 4567',
    jobTitle: 'Executive Commercial Director & Superadmin',
    role: 'Superadmin',
    department: 'Executive Leadership',
    status: 'Active',
    authProvider: 'Microsoft Entra ID (Azure AD)',
    assignedProjectIds: ['prj-101', 'prj-102', 'prj-103'],
    mfaEnabled: true,
    permissions: ROLE_PERMISSIONS_PRESETS['Superadmin'],
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    lastLogin: '2026-08-17T16:45:00Z',
    createdAt: '2026-01-10T09:00:00Z'
  },
  {
    id: 'usr-003',
    userCode: 'USR-QS-01',
    fullName: 'Chidimma Okonkwo (MNIQS)',
    email: 'c.okonkwo@norro.com',
    phone: '+234 814 567 8901',
    jobTitle: 'Lead Quantity Surveyor',
    role: 'Quantity Surveyor',
    department: 'Commercial & Cost Management',
    status: 'Active',
    authProvider: 'Local Account (Password)',
    assignedProjectIds: ['prj-101'],
    mfaEnabled: true,
    permissions: ROLE_PERMISSIONS_PRESETS['Quantity Surveyor'],
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    lastLogin: '2026-08-17T14:10:00Z',
    createdAt: '2026-02-01T11:00:00Z'
  },
  {
    id: 'usr-002',
    userCode: 'USR-QS-02',
    fullName: 'Babajide Adeleke (FNIS)',
    email: 'b.adeleke@norro.com',
    phone: '+234 802 345 6789',
    jobTitle: 'Senior Quantity Surveyor',
    role: 'Quantity Surveyor',
    department: 'Commercial & Cost Management',
    status: 'Active',
    authProvider: 'Local Account (Password)',
    assignedProjectIds: ['prj-102'],
    mfaEnabled: true,
    permissions: ROLE_PERMISSIONS_PRESETS['Quantity Surveyor'],
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    lastLogin: '2026-08-17T15:30:00Z',
    createdAt: '2026-01-15T10:00:00Z'
  },
  {
    id: 'usr-004',
    userCode: 'USR-QS-03',
    fullName: 'Emmanuel Danjuma',
    email: 'e.danjuma@norro.com',
    phone: '+234 809 876 5432',
    jobTitle: 'Project Quantity Surveyor',
    role: 'Quantity Surveyor',
    department: 'Estimating & Pre-Contracts',
    status: 'Active',
    authProvider: 'Local Account (Password)',
    assignedProjectIds: ['prj-103'],
    mfaEnabled: false,
    permissions: ROLE_PERMISSIONS_PRESETS['Quantity Surveyor'],
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    lastLogin: '2026-08-16T17:20:00Z',
    createdAt: '2026-03-10T08:30:00Z'
  },
  {
    id: 'usr-005',
    userCode: 'USR-AUD-01',
    fullName: 'Engr. Femi Balogun',
    email: 'femi.balogun@ekoatlantic.com',
    phone: '+234 805 111 2233',
    jobTitle: 'External Client Representative & Auditor',
    role: 'Client Auditor / Consultant',
    department: 'External Client / Consultant',
    status: 'Active',
    authProvider: 'Google Workspace OAuth',
    assignedProjectIds: ['prj-101'],
    mfaEnabled: true,
    permissions: ROLE_PERMISSIONS_PRESETS['Client Auditor / Consultant'],
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
    lastLogin: '2026-08-15T11:00:00Z',
    createdAt: '2026-04-05T14:00:00Z'
  }
];

export const INITIAL_USER_LOGS: UserActivityLog[] = [
  {
    id: 'log-101',
    userId: 'usr-001',
    userName: 'Otoabasi Nenty',
    userRole: 'Superadmin',
    action: 'Superadmin Overview Audit: Verified isolated QS project workspaces',
    module: 'User Management',
    ipAddress: '197.210.64.12',
    timestamp: '2026-08-17T16:50:00Z'
  },
  {
    id: 'log-102',
    userId: 'usr-003',
    userName: 'Chidimma Okonkwo (MNIQS)',
    userRole: 'Quantity Surveyor',
    action: 'Created Taking-Off Entries for Eko Atlantic Horizon Luxury Tower',
    module: 'Taking-Off',
    ipAddress: '102.89.43.18',
    timestamp: '2026-08-17T15:25:00Z'
  },
  {
    id: 'log-103',
    userId: 'usr-002',
    userName: 'Babajide Adeleke (FNIS)',
    userRole: 'Quantity Surveyor',
    action: 'Prepared BOQ Bill for Lekki Commercial Mall Phase 2',
    module: 'Taking-Off',
    ipAddress: '197.210.22.45',
    timestamp: '2026-08-17T14:05:00Z'
  }
];
