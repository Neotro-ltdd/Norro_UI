export type UserRole = 
  | 'Superadmin'
  | 'SystemAdministrator'
  | 'Quantity Surveyor'
  | 'Client Auditor / Consultant';

export type UserStatus = 
  | 'Active' 
  | 'Pending Invite' 
  | 'Suspended' 
  | 'Locked Out';

export type Department = 
  | 'Commercial & Cost Management'
  | 'Estimating & Pre-Contracts'
  | 'Procurement & Supply Chain'
  | 'Executive Leadership'
  | 'External Client / Consultant';

export type AuthProviderType = 
  | 'Local Account (Password)'
  | 'Google Workspace OAuth'
  | 'Microsoft Entra ID (Azure AD)';

export interface UserPermission {
  canManageUsers: boolean;
  canCreateProjects: boolean;
  canEditTakingOff: boolean;
  canApproveRates: boolean;
  canLockBOQ: boolean;
  canUploadDrawings: boolean;
  canExportFinancials: boolean;
  canModifyMarketPrices: boolean;
}

export interface User {
  id: string;
  userCode: string;             // e.g. "USR-QS-001"
  fullName: string;
  email: string;
  phone: string;
  jobTitle: string;
  role: UserRole;
  department: Department;
  status: UserStatus;
  authProvider: AuthProviderType;
  assignedProjectIds: string[];  // Array of project IDs this user has access to
  mfaEnabled: boolean;
  permissions: UserPermission;
  avatarUrl?: string;
  lastLogin: string;
  createdAt: string;
  isEmailVerified?: boolean;     // Email verification status from server
}

export interface UserActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;                // e.g., "Created Taking-Off Item TAK-1004", "Locked BOQ for Project PRJ-EKO-01"
  module: 'Taking-Off' | 'Market Prices' | 'Rate Analysis' | 'Drawings' | 'User Management' | 'Authentication';
  ipAddress: string;
  timestamp: string;
}

export const ROLE_PERMISSIONS_PRESETS: Record<UserRole, UserPermission> = {
  'Superadmin': {
    canManageUsers: true,
    canCreateProjects: true,
    canEditTakingOff: true,
    canApproveRates: true,
    canLockBOQ: true,
    canUploadDrawings: true,
    canExportFinancials: true,
    canModifyMarketPrices: true
  },
  'SystemAdministrator': {
    canManageUsers: true,
    canCreateProjects: true,
    canEditTakingOff: true,
    canApproveRates: true,
    canLockBOQ: true,
    canUploadDrawings: true,
    canExportFinancials: true,
    canModifyMarketPrices: true
  },
  'Quantity Surveyor': {
    canManageUsers: false,
    canCreateProjects: true,
    canEditTakingOff: true,
    canApproveRates: true,
    canLockBOQ: true,
    canUploadDrawings: true,
    canExportFinancials: true,
    canModifyMarketPrices: true
  },
  'Client Auditor / Consultant': {
    canManageUsers: false,
    canCreateProjects: false,
    canEditTakingOff: false,
    canApproveRates: false,
    canLockBOQ: false,
    canUploadDrawings: false,
    canExportFinancials: true,
    canModifyMarketPrices: false
  }
};
