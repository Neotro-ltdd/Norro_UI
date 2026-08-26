# Norro QS — System Flow Documentation

> **Version:** 1.1
> **Last Updated:** August 2026
> **Changelog:** v1.1 — Added email verification flow (OTP), resend verification, blocked login for unverified users
> **Backend:** .NET 8 Minimal API + EF Core + SQL Server
> **Frontend:** React 18 + TypeScript + Vite + TanStack React Query + Tailwind CSS

---

## Table of Contents

1. [Authentication Flow](#1-authentication-flow)
   - [Registration](#11-registration)
   - [Email Verification (OTP)](#11a-email-verification)
   - [Login](#12-login)
   - [Forgot Password](#13-forgot-password)
2. [Session Management](#2-session-management)
3. [Dashboard](#3-dashboard)
4. [Project Management](#4-project-management)
5. [Quantity Taking-Off](#5-quantity-taking-off)
6. [Split-Screen Dual Take-Off](#6-split-screen-dual-take-off)
7. [Rate Analysis](#7-rate-analysis)
8. [Market Prices](#8-market-prices)
9. [Labor Rates](#9-labor-rates)
10. [Item Catalog](#10-item-catalog)
11. [Bar Bending Schedule (BBS)](#11-bar-bending-schedule-bbs)
12. [Project Drawings](#12-project-drawings)
13. [BOQ Template & Exports](#13-boq-template--exports)
14. [Material Schedule Export](#14-material-schedule-export)
15. [Project Schedule Export](#15-project-schedule-export)
16. [Procurement Schedule Export](#16-procurement-schedule-export)
17. [Reports & Analytics](#17-reports--analytics)
18. [User Management](#18-user-management)
19. [Profile Management](#19-profile-management)
20. [Logout](#20-logout)

---

## 1. Authentication Flow

### 1.1 Registration

**User Action:** Click "Create Account" on the login screen.

**Frontend Flow:**
```
AuthScreen.tsx → registerApi() → POST /api/auth/register
                                       ↓
                                  Verify Email Screen
                                       ↓
                              verifyEmailApi() → POST /api/auth/verify-email
                                       ↓
                                    Dashboard
```

**Step-by-step:**
1. User selects account type: **Individual** or **Company**
2. Fills in: Company Name (if Company), First Name, Last Name, Email, Password
3. Frontend validates: email format, password min 8 chars
4. `registerApi()` sends `POST /api/auth/register` with payload:
   ```json
   {
     "accountType": "Individual|Company",
     "companyName": "Acme Construction",
     "firstName": "John",
     "lastName": "Doe",
     "email": "john@acme.com",
     "password": "SecurePass123!"
   }
   ```
5. Backend `Register.cs` handler:
   - Checks if email already exists → throws `InvalidOperationException` if duplicate
   - Creates a new `Tenant` (company/individual workspace)
   - Creates `ApplicationUser` linked to the tenant with `IsEmailVerified = false`
   - Generates a **6-digit OTP** (cryptographically secure via `RandomNumberGenerator`)
   - Stores OTP and expiry (15 minutes) on the user entity
   - Sends verification email via `IEmailService` with branded HTML template
   - Assigns **QuantitySurveyor** role
   - **Does NOT return a JWT** — returns `{ id, email, firstName, lastName, fullName, requiresEmailVerification: true }`
6. Frontend switches to **Email Verification mode** (`mode === 'verify'`)
7. User sees: "We sent a 6-digit code to john@acme.com" with 6 individual digit inputs

**API Response (no token):**
```json
{
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "data": {
    "id": "a1b2c3d4-...",
    "email": "john@acme.com",
    "firstName": "John",
    "lastName": "Doe",
    "fullName": "John Doe",
    "requiresEmailVerification": true
  }
}
```

---

### 1.1a Email Verification

**User Action:** Enter the 6-digit OTP from the verification email.

**Frontend Flow:**
```
AuthScreen.tsx (verify mode) → verifyEmailApi() → POST /api/auth/verify-email
```

**Step-by-step:**
1. User receives email from `noreply@norroqs.com` with subject: "Norro QS - Verify Your Email Address"
2. Email contains branded HTML template with 6-digit code (e.g., `482917`)
3. User enters code in 6 individual digit inputs (auto-focus on next, paste support)
4. `verifyEmailApi(email, otp)` sends `POST /api/auth/verify-email`:
   ```json
   { "email": "john@acme.com", "otp": "482917" }
   ```
5. Backend `VerifyEmail.cs` handler:
   - Finds user by email → throws if not found
   - If already verified → returns JWT immediately
   - Validates OTP matches stored value → throws if wrong
   - Checks OTP hasn't expired (15-minute window) → throws if expired
   - Sets `IsEmailVerified = true`, clears OTP fields
   - Generates JWT token via `TokenService`
   - Returns token + full user profile
6. Frontend stores token in `localStorage` as `norro_auth_token`
7. `onLoginSuccess` callback triggers `useSessionQuery.refetch()` → calls `GET /api/auth/me`
8. User is redirected to the Dashboard

**Resend Code:**
- User clicks "Resend Code" link below the verify button
- `resendVerificationApi(email)` sends `POST /api/auth/resend-verification`
- Backend generates new OTP, sends new email
- Rate limited: **5 requests per minute** (`auth-strict` policy)
- Success message: "Code resent successfully!"

**Back to Sign In:**
- User clicks "Back to Sign In" → returns to login form
- Can sign in after verifying email from a separate session

**API Response (verified):**
```json
{
  "success": true,
  "message": "Email verified successfully.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "id": "a1b2c3d4-...",
    "email": "john@acme.com",
    "firstName": "John",
    "lastName": "Doe",
    "fullName": "John Doe",
    "phoneNumber": "",
    "avatarUrl": "",
    "role": "QuantitySurveyor"
  }
}
```

**OTP Expiry Rules:**
- OTP expires after **15 minutes**
- Resend generates a new OTP (invalidates previous)
- Resend rate-limited to **1 per minute** (client-side debounce)
- After 3 failed OTP attempts, user should click "Resend Code"

---

### 1.2 Login

**User Action:** Enter email and password on the login screen.

**Frontend Flow:**
```
AuthScreen.tsx → loginApi() → POST /api/auth/login
                                  ↓
                         ┌──── Success ────┐
                         │                 │
                      Dashboard    EMAIL_NOT_VERIFIED
                                      ↓
                                  Verify Screen
```

**Step-by-step:**
1. User enters email and password
2. `loginApi()` sends `POST /api/auth/login`:
   ```json
   { "email": "john@acme.com", "password": "SecurePass123!" }
   ```
3. Backend `Login.cs` handler:
   - Finds user by email → throws `UnauthorizedAccessException` if not found
   - Verifies password via `UserManager.CheckPasswordAsync()` → throws if wrong
   - **Checks `IsEmailVerified` flag:**
     - If `false` → generates new OTP, sends verification email, throws `UnauthorizedAccessException` with message prefix `EMAIL_NOT_VERIFIED:`
     - If `true` → proceeds to generate JWT
   - Generates JWT token with claims: `sub` (user ID), `email`, `tenantId`, `role`
   - Sets HTTP-only cookie `X-Access-Token` (for cookie-based auth)
   - Returns token + user profile
4. Frontend stores token in `localStorage`
5. `onLoginSuccess` → `useSessionQuery.refetch()` → `GET /api/auth/me`
6. User sees Dashboard

**Email Not Verified Flow:**
- Backend returns error: `"EMAIL_NOT_VERIFIED: Please verify your email address before signing in. A new verification code has been sent to your email."
- Frontend catches `EMAIL_NOT_VERIFIED` prefix in the error message
- Switches to `mode === 'verify'` and pre-fills the email
- Shows the same OTP verification screen as post-registration
- User enters the new OTP → verified → dashboard
- **A fresh OTP is automatically sent on each failed login attempt** for unverified users

**JWT Token Claims:**
```
sub: a1b2c3d4-...
email: john@acme.com
tenantId: e5f6g7h8-...
role: QuantitySurveyor
exp: (now + 60 minutes)
iss: Norro.Api
aud: Norro.ApiClients
```

---

### 1.3 Forgot Password

**User Action:** Click "Forgot?" link on the login form.

**Frontend Flow:**
```
AuthScreen.tsx → ForgotPasswordModal → forgotPasswordApi() → POST /api/auth/forgot-password
```

**Step-by-step:**
1. Modal opens with email input
2. User enters their email address
3. `forgotPasswordApi(email)` sends `POST /api/auth/forgot-password`
4. Backend:
   - Looks up user by email
   - Generates password reset token via `UserManager.GeneratePasswordResetTokenAsync()`
   - Sends email with reset code via `IEmailService` (SMTP)
   - Returns success message (doesn't reveal if email exists)
5. Modal advances to Step 2: enter code + new password
6. User pastes the code from email, enters new password
7. `resetPasswordApi(email, token, newPassword)` sends `POST /api/auth/reset-password`
8. Backend `ResetPassword.cs`:
   - Finds user by email
   - Calls `UserManager.ResetPasswordAsync(user, token, newPassword)`
   - Returns success
9. Modal shows success screen → "Return to Sign In"

**Rate Limiting:** Forgot-password is rate-limited to **5 requests per minute per IP** (`auth-strict` policy).

---

## 2. Session Management

### 2.1 Session Validation on App Load

**Frontend Flow:**
```
App.tsx → useSessionQuery() → getMeApi() → GET /api/auth/me
```

**Step-by-step:**
1. App loads → `useSessionQuery` checks for `norro_auth_token` in localStorage
2. If token exists → calls `GET /api/auth/me` with `Authorization: Bearer <token>`
3. Backend `AuthEndpoints.cs` `/me`:
   - Extracts user ID from JWT claims
   - Fetches user from database via `UserManager`
   - Returns profile: id, email, firstName, lastName, fullName, role, tenantId, avatarUrl, **isEmailVerified**
4. Frontend maps response to `User` object → sets `currentUser`
5. If 401 → token cleared from localStorage → login screen shown
6. `refetchOnWindowFocus: true` → revalidates when user returns to browser tab
7. If `isEmailVerified` is `false` (should not happen after login flow), a warning banner can be shown

### 2.2 Token Refresh

- Tokens expire after **60 minutes** (configurable in `appsettings.json`)
- No automatic refresh — when token expires, next API call returns 401
- Axios interceptor clears token on 401 → user sees login screen
- User must re-login to get a new token

---

## 3. Dashboard

**Frontend:** `DashboardPage.tsx`
**Data Sources:**
- `useProjectsQuery()` → `GET /api/projects`
- `useMarketPricesQuery()` → `GET /api/market-prices`
- `useLaborRatesQuery()` → `GET /api/labor-rates`
- `useSessionQuery()` → current user

**What it shows:**
- Total Projects count
- Total Take-Off Items count
- Total Budget (NGN)
- Recent projects list
- Quick action buttons: Create Project, Take-Off, Rate Analysis, Market Prices
- Activity feed (if available)

**Actions:**
- "Create New Project" → opens `CreateProjectModal`
- Click project → navigates to Projects tab with that project selected
- Click "Open BOQ" → opens `BOQTemplateModal` for that project

---

## 4. Project Management

### 4.1 Create Project

**User Action:** Click "+ New Project" button.

**Frontend Flow:**
```
ProjectsPage.tsx → CreateProjectModal → createProjectApi() → POST /api/projects
```

**Step-by-step:**
1. Modal opens with form fields:
   - Project Code (auto-generated or manual)
   - Project Name
   - Client Name
   - Location
   - Budget (NGN)
   - Description
   - Start Date
   - Completion Date
2. User fills in all fields
3. `createProjectApi()` sends `POST /api/projects`:
   ```json
   {
     "projectCode": "PRJ-ABJ-001",
     "name": "Residential Estate Phase 2",
     "clientName": "Dangote Group",
     "location": "Lagos, Nigeria",
     "budget": 85000000,
     "description": "20-unit residential estate",
     "startDate": "2026-09-01T00:00:00Z",
     "completionDate": "2027-06-30T00:00:00Z"
   }
   ```
4. Backend `CreateProject.cs`:
   - Creates `Project` entity with tenant isolation
   - Returns `ProjectDto` with generated ID
5. Frontend invalidates `['projects']` query cache
6. Activity log created: `Created New Quantity Surveying Project: ...`

### 4.2 Edit Project

**User Action:** Click edit icon on a project card.

**Frontend Flow:**
```
ProjectsPage.tsx → EditProjectModal → updateProjectApi() → PUT /api/projects/{id}
```

**Step-by-step:**
1. Modal pre-fills with current project data
2. User modifies fields
3. `updateProjectApi(id, payload)` sends `PUT /api/projects/{id}`
4. Backend `UpdateProject.cs`:
   - Validates project exists and belongs to current tenant
   - Updates fields: Name, ClientName, Location, Budget, Status, Description, Dates
   - Returns updated `ProjectDto`
5. Frontend invalidates `['projects']` cache

### 4.3 Delete Project

**User Action:** Click delete icon on a project card.

**Frontend Flow:**
```
ProjectsPage.tsx → window.confirm() → deleteProjectApi() → DELETE /api/projects/{id}
```

**Step-by-step:**
1. Browser confirmation dialog: "Are you sure you want to delete...?"
2. `deleteProjectApi(id)` sends `DELETE /api/projects/{id}`
3. Backend `DeleteProject.cs` cascading soft-delete:
   - Soft-deletes all TakingOffDeductions
   - Soft-deletes all TakingOffItems
   - Soft-deletes all ProjectDrawings
   - Soft-deletes all BarBendingScheduleItems
   - Soft-deletes all ReinforcementCuttingRuns
   - Soft-deletes all RebarOffcutInventory
   - Soft-deletes the Project itself
4. Frontend invalidates `['projects']` cache
5. If deleted project was selected → `activeProjectId` cleared

### 4.4 View Project Details

**User Action:** Click on a project card.

**Frontend Flow:**
```
ProjectsPage.tsx → project detail view
```

**What it shows:**
- Project header: code, name, client, location, status, budget
- Tabs: Take-Off Items, Drawings, BOQ Summary
- Action buttons: New Take-Off Entry, Split-Screen Take-Off, BOQ Template, Material Schedule, Project Schedule, Procurement Schedule

---

## 5. Quantity Taking-Off

### 5.1 Create Take-Off Item

**User Action:** Click "+ New Take-Off Entry" on the Taking-Off tab.

**Frontend Flow:**
```
TakingOffPage.tsx → TakingOffModal → createTakingOffItemApi() → POST /api/projects/{id}/taking-off
```

**Step-by-step:**
1. Wizard modal opens with BOQ Bill selector (10 bills)
2. User selects bill → sub-categories appear (e.g., "Bill 3: Substructure" → "1. Earthworks & Excavation")
3. User selects sub-category → preset items appear
4. User fills in measurement form:
   - Description
   - Location
   - Unit (m², m³, m, nr, kg, ton)
   - Timesing (multiplier)
   - Length (m)
   - Width (m)
   - Height (m)
   - Waste %
5. **Client-side calculation:**
   ```
   Gross Quantity = Timesing × Length × Width × Height (varies by unit)
   Net Quantity = Gross Quantity - Total Deductions
   Payable Quantity = Net Quantity × (1 + Waste%)
   ```
6. `createTakingOffItemApi(projectId, payload)` sends `POST /api/projects/{id}/taking-off`
7. Backend `AddTakingOffItem.cs`:
   - Validates: Timesing ≥ 1, dimensions ≥ 0, waste ≥ 0
   - Creates `TakingOffItem` entity
   - Returns `TakingOffItemDto` with computed quantities
8. Frontend invalidates `['takingOffItems', projectId]` cache

### 5.2 Add Deductions (Voids/Openings)

**User Action:** Click "Add Deduction" on a take-off item.

**Frontend Flow:**
```
TakingOffPage.tsx → deduction form → POST /api/projects/{id}/taking-off/{itemId}/deductions
```

**Step-by-step:**
1. User enters: Reason, Unit, Timesing, Length, Width, Height
2. Deduction quantity calculated client-side
3. `POST /api/projects/{id}/taking-off/{itemId}/deductions`
4. Backend creates `TakingOffDeduction` linked to the item
5. Item's `TotalDeductions` and `NetQuantity` are recalculated

### 5.3 Edit Take-Off Item

**User Action:** Click edit icon on a take-off row.

**Frontend Flow:**
```
TakingOffPage.tsx → inline edit → updateTakingOffItemApi() → PUT /api/projects/{id}/taking-off/{itemId}
```

### 5.4 Delete Take-Off Item

**User Action:** Click delete icon on a take-off row.

**Frontend Flow:**
```
TakingOffPage.tsx → ConfirmDialog → deleteTakingOffItemApi() → DELETE /api/projects/{id}/taking-off/{itemId}
```

---

## 6. Split-Screen Dual Take-Off

**User Action:** Click "📐 Split-Screen Dual Take-Off" on the Taking-Off page.

**Frontend Flow:**
```
TakingOffPage.tsx → SplitScreenTakingOff.tsx
```

**Layout:**
```
┌─────────────────────────┬─────────────────────────┐
│                         │                         │
│   PDF Drawing Viewer    │   Measurement Form      │
│   (DrawingViewer.tsx)   │   (TakingOffModal)      │
│                         │                         │
│   - Zoom in/out         │   - BOQ Bill selector   │
│   - Rotate              │   - Sub-category picker │
│   - Drawing selector    │   - Dimension inputs    │
│   - Dimension extract   │   - Calculate & Save    │
│                         │                         │
└─────────────────────────┴─────────────────────────┘
```

**How it works:**
1. Left panel: `DrawingViewer` shows uploaded PDF/image drawings
2. Right panel: Measurement form for creating take-off items
3. User can reference dimensions from the drawing while filling in the form
4. Both panels share the same project context

---

## 7. Rate Analysis

**User Action:** Click "Rate Analysis" in the sidebar.

**Frontend Flow:**
```
RateAnalysisPage.tsx → rateAnalysisApi.ts → GET/POST/DELETE /api/rate-analysis/records
```

**Step-by-step:**
1. Page loads → `fetchRateAnalysisRecordsApi(location)` → `GET /api/rate-analysis/records?location=Lagos`
2. User selects **Location**: Lagos / Abuja / Port Harcourt
3. User picks **Trade Section** from 10 NRM2 categories:
   - Substructure & Earthworks
   - Superstructure — Concrete Works
   - Superstructure — Masonry & Walling
   - Superstructure — Roofing & Waterproofing
   - Carpentry, Joinery & Ironmongery
   - Metalwork & Windows
   - Finishes (Internal & External)
   - Mechanical & Plumbing
   - Electrical & Low-Voltage
   - External Works & Civil Infrastructure
4. User picks **Work Item** under the section
5. Calculator auto-populates with defaults
6. User adjusts:
   - Material base price (NGN)
   - Item dimensions (Length × Width)
   - Labor cost per unit area
   - Plant cost per unit area
   - Waste allowance %
   - Overhead & profit %
7. **Derived calculation:**
   ```
   Material Rate = Base Price × (1 + Waste%)
   Net Cost = Material Rate + Labor + Plant
   Analyzed Rate = Net Cost × (1 + Overhead%)
   ```
8. **Specialized sub-calculators** (context-aware):
   - **Concrete** → Cement bags + sand M³ + granite M³ by mix ratio
   - **Mortar/Blockwork** → Cement + sand per m²
   - **Excavation** → Mechanical (excavator) or Manual (daily wage)
   - **Rebar** → BS 4466 diameter/weight lookup
   - **Tiling** → Standard rate per m²
9. **Save** → `POST /api/rate-analysis/records` (upsert on edit)
10. **Delete** → `DELETE /api/rate-analysis/records/{id}`

---

## 8. Market Prices

**User Action:** Click "Market Prices" in the sidebar.

**Frontend Flow:**
```
MarketPricesPage.tsx → marketPricesApi.ts → GET/POST/PUT/DELETE /api/market-prices
```

**Step-by-step:**
1. Page loads → `fetchMarketPricesApi()` → `GET /api/market-prices`
2. Table displays all materials with: Code, Name, Category, Price (NGN), Unit, Supplier, Location, Last Updated
3. **Filter** by category: Binders & Aggregates, Masonry & Blocks, Metals & Steel, Finishes & Tiles, Roofing
4. **Search** by name or material code
5. **Create new material** → Modal form → `POST /api/market-prices`
6. **Edit price** → Inline edit → `PUT /api/market-prices/{id}`
7. **Delete material** → Confirm → `DELETE /api/market-prices/{id}`

---

## 9. Labor Rates

**User Action:** Click "Labor Rates" in the sidebar.

**Frontend Flow:**
```
LaborRatesPage.tsx → laborRatesApi.ts → GET/POST/PUT/DELETE /api/labor-rates
```

**Step-by-step:**
1. Page loads → `fetchLaborRatesApi()` → `GET /api/labor-rates`
2. Table displays: Trade Title, Daily Gang Rate (NGN), Skill Level, Daily Output, Unit, Last Updated
3. **Create new rate** → Modal form → `POST /api/labor-rates`
4. **Edit rate** → Inline edit → `PUT /api/labor-rates/{id}`
5. **Delete rate** → Confirm → `DELETE /api/labor-rates/{id}`

---

## 10. Item Catalog

**User Action:** Click "Item Catalog" in the sidebar.

**Frontend Flow:**
```
ItemCatalogPage.tsx → itemCatalogApi.ts → GET/POST/PUT/DELETE /api/item-catalog
```

**Step-by-step:**
1. Page loads → `fetchItemCatalogApi()` → `GET /api/item-catalog`
2. Table displays: Item Code, Work Description, Element Category, Unit, BOQ Section
3. **Search** by description or item code
4. **Filter** by element category
5. **Create new entry** → Modal form → `POST /api/item-catalog`
6. **Edit entry** → Pencil icon → prompt for new description → `PUT /api/item-catalog/{id}`
7. **Delete entry** → Trash icon → confirm → `DELETE /api/item-catalog/{id}`

---

## 11. Bar Bending Schedule (BBS)

**User Action:** Click "BBS" in the sidebar.

**Frontend Flow:**
```
BarBendingSchedulePage.tsx → bbsApi.ts → GET/POST/DELETE /api/projects/{id}/bbs
```

**Step-by-step:**
1. Page loads → `fetchBbsItemsApi(projectId)` → `GET /api/projects/{id}/bbs`
2. Table displays: Bar Mark, Diameter, Shape Code, Members, Bars/Member, Total Bars, Cut Length, Mass (kg)
3. **Add BBS entry** → Form with:
   - Bar Mark, Diameter (Y8–Y40), Shape Code (00, 11, 21, 51)
   - Dimensions A–E, Number of Members, Bars per Member
   - `POST /api/projects/{id}/bbs`
4. **Run Cutting Optimization** → `POST /api/projects/{id}/bbs/optimize`
   - Backend runs Best-Fit Decreasing 1D nesting algorithm
   - Returns: stock bars required, net/gross length, reusable offcuts, scrap percentage
5. **Delete entry** → `DELETE /api/projects/{id}/bbs/{id}`
6. **View offcut inventory** → `GET /api/projects/{id}/bbs/offcuts`

---

## 12. Project Drawings

**User Action:** Click "Drawings" tab on a project.

**Frontend Flow:**
```
ProjectsPage.tsx → ProjectDrawingsModal → saveProjectDrawingsBatchApi() → POST /api/projects/{id}/drawings
```

**Step-by-step:**
1. Modal opens showing existing drawings list
2. User can upload new drawings:
   - File upload via `uploadProjectDrawingApi()` → `POST /api/projects/{id}/drawings/upload` (multipart/form-data)
   - Or batch save metadata via `saveProjectDrawingsBatchApi()` → `POST /api/projects/{id}/drawings`
3. Each drawing has: Sheet Number, Title, Drawing Type (Architectural/Structural/MEP), File URL
4. Drawings are stored in `ProjectDrawings` database table
5. **View drawings** → `SplitScreenTakeOff` or `DrawingViewer` renders PDF/images

---

## 13. BOQ Template & Exports

**User Action:** Click "BOQ Template" on a project.

**Frontend Flow:**
```
ProjectsPage.tsx → BOQTemplateModal → fetchProjectBoqSummaryApi() → GET /api/projects/{id}/boq-summary
```

**Step-by-step:**
1. Modal opens → fetches BOQ summary from backend
2. Backend `GetProjectBoqSummary.cs`:
   - Aggregates all take-off items by BOQ section
   - Resolves unit rates using 5-level hierarchy:
     1. Exact Rate Match (by description + unit + location)
     2. Element Fallback (by element + unit + location)
     3. Exact Market Price (by name + unit + location)
     4. Category Market Price (by category + unit + location)
     5. Dynamic Average (by unit across all market prices)
   - Calculates: Net Quantity × Unit Rate = Amount per item
   - Sums section totals and grand total
3. Preview shows formatted BOQ with:
   - Header: Project code, name, client, location
   - Sections: Bill 1–10 with items
   - Columns: Item Ref, Description, Unit, Qty, Rate, Amount
   - Totals: Subtotal, Contingency (5%), VAT (7.5%), Grand Total
4. **Download PDF** → Opens print-ready HTML in new window → browser Print dialog
5. **Download CSV** → `GET /api/projects/{id}/export/boq` → downloads CSV file

---

## 14. Material Schedule Export

**User Action:** Click "Material Schedule" on a project.

**Frontend Flow:**
```
ProjectsPage.tsx → MaterialScheduleModal → GET /api/projects/{id}/export/material
```

**Step-by-step:**
1. Modal opens showing material requirements grouped by category
2. Materials are calculated from take-off items:
   - Blockwork items → blocks, cement
   - Concrete items → cement, granite
   - Steelwork items → rebar
3. Each material shows: Code, Description, Category, Qty, Unit, Unit Price, Total Cost
4. **Download PDF** → Print-ready material schedule
5. **Download CSV** → `GET /api/projects/{id}/export/material` → downloads CSV

---

## 15. Project Schedule Export

**User Action:** Click "Project Schedule" on a project.

**Frontend Flow:**
```
ProjectsPage.tsx → ProjectScheduleModal → GET /api/projects/{id}/export/project
```

**Step-by-step:**
1. Modal opens showing Gantt chart timeline
2. Activities auto-generated from project dates:
   - Mobilization (weeks 1–2)
   - Substructure (weeks 3–7)
   - Superstructure (weeks 8–13)
   - Roofing & Finishes (weeks 14–18)
   - MEP & External (weeks 19–end)
3. Color-coded bars by category
4. **Download PDF** → Print-ready Gantt chart
5. **Download CSV** → `GET /api/projects/{id}/export/project` → downloads CSV

---

## 16. Procurement Schedule Export

**User Action:** Click "Procurement Schedule" on a project.

**Frontend Flow:**
```
ProjectsPage.tsx → GET /api/projects/{id}/export/procurement
```

**Step-by-step:**
1. Backend generates procurement list from take-off items
2. Resolves supplier and price from market prices
3. CSV columns: Item Code, Description, Quantity, Unit, Supplier, Unit Price, Total Cost
4. Downloads as CSV file

---

## 17. Reports & Analytics

**User Action:** Click "Reports" in the sidebar.

**Frontend Flow:**
```
ReportsPage.tsx → reportsApi.ts → GET /api/reports/dashboard, GET /api/reports/summary
```

**What it shows:**
- Total Projects
- Total Estimate Items
- Total Budget Value
- Projects by status (Active, Planning, Completed)
- Budget distribution chart
- Recent activity feed

---

## 18. User Management

**User Action:** Click "User Management" in the sidebar (admin only).

**Frontend Flow:**
```
UserManagementPage.tsx → usersApi.ts → GET/POST/PUT /api/users
```

**Step-by-step:**
1. Page loads → `fetchUsersApi()` → `GET /api/users`
2. Table displays: User Code, Name, Email, Role, Department, Status, Last Login
3. **Add User** → Modal form → `POST /api/users` → creates with role assignment
4. **Edit User** → Modal form → `PUT /api/users/{id}` → updates name/role
5. **Toggle Status** → Activate/Suspend → `POST /api/users/{id}/toggle-status`
6. **Activity Logs** → `GET /api/users/activity-logs` → audit trail of all actions
7. **Invite Client** → `POST /api/users/invite-client`
8. **Bulk Upload** → CSV upload → `POST /api/users/upload`

**Access Control:**
- Only `SystemAdministrator` role can access User Management
- Non-admins see "Access Restricted" message

---

## 19. Profile Management

**User Action:** Click profile avatar in the header.

**Frontend Flow:**
```
Header.tsx → UserProfileModal → updateUserProfileApi() → PUT /api/users/profile
```

**Step-by-step:**
1. Modal opens with current profile data
2. User can update: First Name, Last Name, Phone Number
3. **Upload profile picture** → File upload → `POST /api/users/profile-picture` → Cloudinary
4. `updateUserProfileApi(payload)` → `PUT /api/users/profile`
5. Frontend updates `currentUser` in React Query cache

---

## 20. Logout

**User Action:** Click "Sign Out" in the header.

**Frontend Flow:**
```
Header.tsx → handleLogout() → logoutApi() → POST /api/auth/logout
```

**Step-by-step:**
1. `logoutApi()` sends `POST /api/auth/logout`
2. Backend deletes `X-Access-Token` cookie
3. Frontend:
   - Removes `norro_auth_token` from localStorage
   - Refetches session query (will get 401 → clears user)
   - Clears all React Query caches (`queryClient.clear()`)
   - Resets `activeTab` to 'dashboard'
4. User sees login screen

---

## API Authentication Flow Summary

### Registration + Email Verification Flow

```
┌──────────────┐   POST /auth/register      ┌──────────────┐
│   Frontend   │ ──────────────────────────→ │   Backend    │
│  (React)     │ ←────────────────────────── │  (.NET API)  │
│              │  { requiresEmailVerification│              │
│              │    = true, id, email }      │              │
└──────┬───────┘                             └──────┬───────┘
       │                                            │
       │  Show OTP verification screen             │  Generate 6-digit OTP
       │  User enters code                         │  Store on user entity
       │                                            │  Send email via SMTP
       ▼                                            │
┌──────────────┐   POST /auth/verify-email   ┌──────┴───────┐
│   Frontend   │ ──────────────────────────→ │   Backend    │
│              │  { email, otp }              │              │
│              │ ←────────────────────────── │              │
│  Store JWT   │  { JWT token, profile }      │              │
└──────┬───────┘                             └──────────────┘
       │
       │  Redirect to Dashboard
       ▼
┌──────────────┐     GET /auth/me            ┌──────────────┐
│  useSession  │ ──────────────────────────→ │   Backend    │
│    Query     │ ←────────────────────────── │              │
│              │  { profile + isVerified }    │              │
└──────────────┘                             └──────────────┘
```

### Login Flow

```
┌──────────────┐     POST /auth/login       ┌──────────────┐
│   Frontend   │ ──────────────────────────→ │   Backend    │
│  (React)     │ ←────────────────────────── │  (.NET API)  │
│              │  ┌─── isEmailVerified? ───┐ │              │
│              │  │ YES: JWT token          │ │              │
│              │  │ NO:  EMAIL_NOT_VERIFIED │ │              │
│              │  │      + auto-send OTP    │ │              │
│              │  └────────────────────────┘ │              │
└──────────────┘                             └──────────────┘
```

### Authenticated Request Flow

```
┌──────────────┐                             ┌──────────────┐
│   Axios      │ ──────────────────────────→ │   JWT        │
│  Interceptor │  Authorization: Bearer <tok>│  Middleware   │
│              │ ←────────────────────────── │              │
│              │     200 OK / 401 Unauthorized              │
└──────────────┘                             └──────────────┘
```

**Token Storage:**
- `localStorage.setItem('norro_auth_token', token)` — sent as `Authorization: Bearer` header
- `X-Access-Token` cookie — set by backend, used as fallback
- Token is **only issued after email verification** (registration or login with verified email)

**Request Flow:**
1. Axios interceptor reads token from localStorage
2. Adds `Authorization: Bearer <token>` header
3. Backend JWT middleware validates: signature, issuer, audience, expiry
4. Claims extracted: `sub` (user ID), `email`, `tenantId`, `role`
5. `ITenantService` reads `tenantId` from claims → tenant isolation

---

## Database Entity Relationships

```
Tenant (1) ──── (∞) User
    │
    ├── (∞) Project
    │       ├── (∞) TakingOffItem
    │       │       └── (∞) TakingOffDeduction
    │       ├── (∞) ProjectDrawing
    │       ├── (∞) BarBendingScheduleItem
    │       ├── (∞) ReinforcementCuttingRun
    │       └── (∞) RebarOffcutInventory
    │
    ├── (∞) MarketPriceItem
    ├── (∞) LaborRateItem
    ├── (∞) ItemCatalogEntry
    ├── (∞) RateAnalysisRecord
    ├── (∞) TradeCategory
    ├── (∞) TradePreset
    └── (∞) UserActivityLog
```

---

## Rate Limiting

| Endpoint | Policy | Limit | Window |
|---|---|---|---|
| `POST /auth/register` | `auth-standard` | 10 requests | 1 minute |
| `POST /auth/login` | `auth-standard` | 10 requests | 1 minute |
| `POST /auth/verify-email` | `auth-standard` | 10 requests | 1 minute |
| `POST /auth/resend-verification` | `auth-strict` | 5 requests | 1 minute |
| `POST /auth/forgot-password` | `auth-strict` | 5 requests | 1 minute |
| All other endpoints | None | Unlimited | — |

**Response on rate limit exceeded:**
```json
{
  "status": 429,
  "title": "Too Many Requests",
  "detail": "Rate limit exceeded. Please try again after 60 seconds.",
  "instance": "/api/auth/login"
}
```

---

## Environment Configuration

| Variable | Development | Production |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:5139/api` | `https://api.norroqs.com/api` |
| `VITE_STORAGE_BASE_URL` | `http://localhost:5139` | `https://api.norroqs.com` |
| `ConnectionStrings__DefaultConnection` | User Secrets | Environment variable |
| `JwtSettings__Secret` | User Secrets | Environment variable |
| `EmailSettings__Username` | User Secrets | Environment variable |
| `EmailSettings__Password` | User Secrets | Environment variable |
| `Cloudinary__CloudName` | User Secrets | Environment variable |
| `Cloudinary__ApiKey` | User Secrets | Environment variable |
| `Cloudinary__ApiSecret` | User Secrets | Environment variable |

---

## Error Handling

| HTTP Status | Meaning | Frontend Behavior |
|---|---|---|
| 200 | Success | Process response data |
| 400 | Bad Request / Validation | Show error message from `response.data.message` |
| 401 | Unauthorized | Clear token → show login screen |
| 401 | EMAIL_NOT_VERIFIED | Switch to OTP verification screen (auto-sent) |
| 403 | Forbidden | Show "Access Restricted" message |
| 404 | Not Found | Show "Not Found" message |
| 429 | Rate Limited | Show "Rate limit exceeded" with retry timer |
| 500 | Server Error | Show "Something went wrong" (ErrorBoundary) |

**Email Verification Error Messages:**
| Error | Meaning | Action |
|---|---|---|
| `EMAIL_NOT_VERIFIED: ...` | User's email not verified yet | Auto-show OTP screen |
| `Invalid verification code` | Wrong OTP entered | Show error, user retries |
| `Verification code has expired` | OTP older than 15 min | Show error, user clicks "Resend Code" |
| `No account found` | Email doesn't exist (verify-email) | Show generic error |
| `Email already registered` | Duplicate email (register) | Suggest "Sign In" instead |
