const getAuthApiUrl = () =>
  process.env.NEXT_PUBLIC_AUTH_API_URL || "http://localhost:8080";

const getApiBaseUrl = () =>
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface ApiAuditLog {
  id: number;
  adminAuthenticator: string;
  action: string;
  entityType: string | null;
  entityId: number | null;
  details: string | null;
  createdAt: string;
}

export interface ApiAuditLogsPage {
  content: ApiAuditLog[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export async function fetchAuditLogs(
  token: string,
  page = 0,
  size = 20
): Promise<ApiAuditLogsPage> {
  const res = await fetch(
    `${getAuthApiUrl()}/admin/audit-logs?page=${page}&size=${size}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch audit logs");
  }
  return res.json();
}

export interface ApiUser {
  id: number;
  authenticator: string;
  role: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  masterAgencyId?: number;
  masterAgencyName?: string;
  createdAt: string;
}

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  address?: string;
  password: string;
  role?: string;
  masterAgencyId?: number;
}

export async function fetchAdminUsers(token: string): Promise<ApiUser[]> {
  const res = await fetch(`${getAuthApiUrl()}/admin/users`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch users");
  }
  return res.json();
}

export interface UpdateUserPayload {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  address?: string;
  password?: string;
  role?: string;
  masterAgencyId?: number;
}

export async function createAdminUser(token: string, payload: CreateUserPayload): Promise<ApiUser> {
  const res = await fetch(`${getAuthApiUrl()}/admin/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to create user"));
  }
  return res.json();
}

export async function updateAdminUser(token: string, id: number, payload: UpdateUserPayload): Promise<ApiUser> {
  const res = await fetch(`${getAuthApiUrl()}/admin/users/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to update user"));
  }
  return res.json();
}

export async function deleteAdminUser(token: string, id: number): Promise<void> {
  const res = await fetch(`${getAuthApiUrl()}/admin/users/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to delete user"));
  }
}

export async function fetchAdminUser(token: string, id: number): Promise<ApiUser | null> {
  const res = await fetch(`${getAuthApiUrl()}/admin/users/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch user");
  }
  return res.json();
}

// --- Agencies (tij-auth /admin/agencies) ---

export interface ApiAgency {
  id: number;
  code: string;
  name: string;
  governorateCode: string;
  address?: string;
}

export interface GovernorateDto {
  code: string;
  name: string;
}

export async function fetchGovernorates(token: string): Promise<GovernorateDto[]> {
  const res = await fetch(`${getAuthApiUrl()}/admin/governorates`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch governorates");
  }
  return res.json();
}

export async function fetchAgencies(token: string): Promise<ApiAgency[]> {
  const res = await fetch(`${getAuthApiUrl()}/admin/agencies`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch agencies");
  }
  return res.json();
}

export async function fetchAgency(token: string, id: number): Promise<ApiAgency | null> {
  const res = await fetch(`${getAuthApiUrl()}/admin/agencies/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch agency");
  }
  return res.json();
}

export async function createAgency(
  token: string,
  payload: { code: string; name: string; governorateCode: string; address?: string }
): Promise<ApiAgency> {
  const res = await fetch(`${getAuthApiUrl()}/admin/agencies`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to create agency"));
  }
  return res.json();
}

export async function updateAgency(
  token: string,
  id: number,
  payload: { code: string; name: string; governorateCode: string; address?: string }
): Promise<ApiAgency> {
  const res = await fetch(`${getAuthApiUrl()}/admin/agencies/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to update agency"));
  }
  return res.json();
}

export async function deleteAgency(token: string, id: number): Promise<void> {
  const res = await fetch(`${getAuthApiUrl()}/admin/agencies/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 409) {
    throw new Error("Cannot delete agency: some users are assigned to it");
  }
  if (!res.ok && res.status !== 204) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to delete agency");
  }
}

// --- tij-api: appointments, services, branches ---

export interface ApiAppointment {
  id: number;
  userId: number;
  userName: string;
  service: string;
  branch: string;
  date: string;
  time: string;
  status: "awaiting" | "upcoming" | "completed" | "cancelled";
}

export interface ApiService {
  id: number;
  key: string;
  name: string;
}

export interface ApiBranch {
  id: number;
  code: string;
  name: string;
  address: string;
}

export async function fetchAppointments(token: string): Promise<ApiAppointment[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/appointments`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch appointments");
  }
  return res.json();
}

export async function updateAppointmentStatus(
  token: string,
  id: number,
  status: "awaiting" | "upcoming" | "completed" | "cancelled"
): Promise<ApiAppointment> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/appointments/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to update appointment");
  }
  return res.json();
}

export async function fetchServices(token: string): Promise<ApiService[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/services`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch services");
  }
  return res.json();
}

export async function createService(
  token: string,
  payload: { key: string; name: string }
): Promise<ApiService> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/services`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to create service"));
  }
  return res.json();
}

export async function updateService(
  token: string,
  id: number,
  payload: { key: string; name: string }
): Promise<ApiService> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/services/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to update service"));
  }
  return res.json();
}

export async function deleteService(token: string, id: number): Promise<void> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/services/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok && res.status !== 204) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to delete service");
  }
}

export async function fetchBranches(token: string): Promise<ApiBranch[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/branches`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch branches");
  }
  return res.json();
}

export async function createBranch(
  token: string,
  payload: { code: string; name: string; address?: string }
): Promise<ApiBranch> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/branches`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to create branch"));
  }
  return res.json();
}

export async function updateBranch(
  token: string,
  id: number,
  payload: { code: string; name: string; address?: string }
): Promise<ApiBranch> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/branches/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to update branch"));
  }
  return res.json();
}

export async function deleteBranch(token: string, id: number): Promise<void> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/branches/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok && res.status !== 204) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to delete branch");
  }
}

// --- Cards (admin: list, issue, update status) ---

export interface ApiCard {
  id: number;
  userId: number;
  userName: string;
  type: "physical" | "virtual";
  last4: string;
  expiry: string;
  status: "active" | "blocked" | "frozen";
  balanceOrLimit?: number;
}

export interface IssueCardPayload {
  userId: number;
  type: "physical" | "virtual";
}

/** Response from issueCard; includes one-time cardNumber and cvc */
export interface IssueCardResult extends ApiCard {
  cardNumber?: string;
  cvc?: string;
}

export async function fetchCards(token: string): Promise<ApiCard[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/cards`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch cards");
  }
  return res.json();
}

export async function issueCard(token: string, payload: IssueCardPayload): Promise<IssueCardResult> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/cards`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to issue card"));
  }
  return res.json();
}

export interface UpdateCardPayload {
  type?: "physical" | "virtual";
  balanceOrLimit?: number;
}

export async function updateCard(
  token: string,
  id: number,
  payload: UpdateCardPayload
): Promise<ApiCard> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/cards/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to update card"));
  }
  return res.json();
}

export async function updateCardStatus(
  token: string,
  id: number,
  status: "active" | "blocked" | "frozen"
): Promise<ApiCard> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/cards/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to update card status");
  }
  return res.json();
}

// --- Account transactions (deposit/withdraw history) ---

export interface ApiAccountTransaction {
  id: number;
  userId: number;
  userName: string;
  type: "DEPOSIT" | "WITHDRAW";
  amount: number;
  createdAt: string;
}

export async function fetchTransactions(token: string): Promise<ApiAccountTransaction[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/transactions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch transactions");
  }
  return res.json();
}

// --- Transfers (admin) ---

export interface ApiTransfer {
  id: number;
  fromUserId: number;
  fromUserName: string;
  toUserId: number;
  toUserName: string;
  amount: number;
  reference: string | null;
  createdAt: string | null;
}

export async function fetchTransfers(token: string): Promise<ApiTransfer[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/transfers`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch transfers");
  }
  return res.json();
}

// --- Saving plans (admin) ---

export interface ApiSavingPlan {
  id: number;
  userId: number;
  userName: string | null;
  userAuthenticator?: string | null;
  name: string;
  monthlySaving: number;
  currentAmount: number;
  targetAmount: number;
}

export async function fetchSavingPlans(token: string): Promise<ApiSavingPlan[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/saving-plans`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch saving plans");
  }
  return res.json();
}

// --- Accounts / Deposit (admin) ---

export interface ApiUserAccount {
  userId: number;
  userName: string;
  balance: number;
}

export async function fetchAccounts(token: string): Promise<ApiUserAccount[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/accounts`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch accounts");
  }
  return res.json();
}

export async function deposit(
  token: string,
  userId: number,
  amount: number
): Promise<ApiUserAccount> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/accounts/${userId}/deposit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ amount }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to deposit"));
  }
  return res.json();
}

export async function withdraw(
  token: string,
  userId: number,
  amount: number
): Promise<ApiUserAccount> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/accounts/${userId}/withdraw`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ amount }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to withdraw"));
  }
  return res.json();
}

// ──────────────────────────────────────────────────────────
// Loans (tij-loans /admin/loans)
// ──────────────────────────────────────────────────────────

export interface ApiAdminLoanApplication {
  id: number;
  userId: number;
  userName: string | null;
  loanType: string;
  amountRequested: number;
  durationMonths: number;
  purpose: string | null;
  employmentType: string;
  monthlyIncome: number;
  vehicleFiscalPower: number | null;
  vehicleValue: number | null;
  propertyValue: number | null;
  status: "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
  adminNotes: string | null;
  submittedAt: string;
  updatedAt: string;
  documentCount: number;
}

export interface ApiAdminLoanDocument {
  id: number;
  loanApplicationId: number;
  docType: string;
  fileName: string;
  contentType: string | null;
  uploadedAt: string;
}

export async function fetchAdminLoanApplications(token: string): Promise<ApiAdminLoanApplication[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/loans`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch loan applications");
  }
  return res.json();
}

export async function fetchAdminLoanApplication(token: string, id: number): Promise<ApiAdminLoanApplication | null> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/loans/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch loan application");
  }
  return res.json();
}

export async function fetchAdminLoanDocuments(token: string, loanId: number): Promise<ApiAdminLoanDocument[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/loans/${loanId}/documents`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch loan documents");
  }
  return res.json();
}

export async function downloadAdminLoanDocument(token: string, loanId: number, docId: number): Promise<Blob> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/loans/${loanId}/documents/${docId}/download`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to download document");
  }
  return res.blob();
}

export async function updateAdminLoanStatus(
  token: string,
  id: number,
  status: "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED",
  adminNotes?: string
): Promise<ApiAdminLoanApplication> {
  const res = await fetch(`${getApiBaseUrl()}/api/admin/loans/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status, adminNotes }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to update loan status");
  }
  return res.json();
}

// ──────────────────────────────────────────────────────────
// Workers (tij-auth /admin/workers)
// ──────────────────────────────────────────────────────────

export interface ApiWorker {
  id: number;
  authenticator: string;
  role: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  masterAgencyId: number | null;
  masterAgencyName: string | null;
  createdAt: string;
}

export interface CreateWorkerPayload {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  password: string;
  role: string;
  masterAgencyId?: number;
}

export interface UpdateWorkerPayload {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  password?: string;
  role: string;
  masterAgencyId?: number;
}

export async function fetchWorkers(token: string): Promise<ApiWorker[]> {
  const res = await fetch(`${getAuthApiUrl()}/admin/workers`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch workers");
  }
  return res.json();
}

export async function fetchWorker(token: string, id: number): Promise<ApiWorker | null> {
  const res = await fetch(`${getAuthApiUrl()}/admin/workers/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch worker");
  }
  return res.json();
}

export async function createWorker(token: string, payload: CreateWorkerPayload): Promise<ApiWorker> {
  const res = await fetch(`${getAuthApiUrl()}/admin/workers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to create worker"));
  }
  return res.json();
}

export async function updateWorker(
  token: string,
  id: number,
  payload: UpdateWorkerPayload
): Promise<ApiWorker> {
  const res = await fetch(`${getAuthApiUrl()}/admin/workers/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to update worker"));
  }
  return res.json();
}

export async function deleteWorker(token: string, id: number): Promise<void> {
  const res = await fetch(`${getAuthApiUrl()}/admin/workers/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok && res.status !== 204) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to delete worker"));
  }
}

export async function fetchAdminRoles(token: string): Promise<string[]> {
  const res = await fetch(`${getAuthApiUrl()}/admin/roles`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch roles");
  }
  return res.json();
}
