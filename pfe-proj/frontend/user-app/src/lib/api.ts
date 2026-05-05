const getApiBaseUrl = () =>
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface ApiUserAccount {
  balance: number;
}

export interface ApiCard {
  id: number;
  userId: number;
  userName: string | null;
  type: string;
  last4: string;
  expiry: string;
  status: string;
  balanceOrLimit: number;
}

export interface ApiAccountTransaction {
  id: number;
  userId: number;
  userName: string | null;
  type: "DEPOSIT" | "WITHDRAW" | "SAVING_DEPOSIT" | "SAVING_WITHDRAW";
  amount: number;
  createdAt: string | null;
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

export interface ApiAppointment {
  id: number;
  userId: number;
  userName: string | null;
  service: string;
  branch: string;
  date: string;
  time: string;
  status: "upcoming" | "completed" | "cancelled";
}

export interface ApiSavingPlan {
  id: number;
  userId?: number;
  userName?: string | null;
  name: string;
  monthlySaving: number;
  currentAmount: number;
  targetAmount: number;
  periodType?: string | null;
  periodInterval?: number | null;
  amountPerPeriod?: number | null;
  currency?: string | null;
  autoDebitEnabled?: boolean;
  debitTime?: string | null;
  debitDayOfWeek?: number | null;
  debitDayOfMonth?: number | null;
  nextDebitAt?: string | null;
}

export interface ApiSavingContribution {
  id: number;
  amount: number;
  type: string;
  createdAt: string | null;
}

export interface ApiBeneficiarySearchResult {
  id: number;
  fullName: string;
  authenticator: string;
}

export interface ApiTransfer {
  id: number;
  toUserId: number;
  toUserName: string;
  amount: number;
  reference?: string | null;
  createdAt: string | null;
}

export async function searchBeneficiaries(
  token: string,
  q: string
): Promise<ApiBeneficiarySearchResult[]> {
  const params = new URLSearchParams({ q: q.trim() });
  const res = await fetch(
    `${getApiBaseUrl()}/api/user/beneficiaries/search?${params}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to search beneficiaries");
  }
  return res.json();
}

export async function createTransfer(
  token: string,
  payload: { recipientUserId: number; amount: number; reference?: string }
): Promise<ApiTransfer> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/transfers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to create transfer"));
  }
  return res.json();
}

export async function fetchMyTransfers(token: string): Promise<ApiTransfer[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/transfers`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch transfers");
  }
  return res.json();
}

export async function fetchMySavingPlans(token: string): Promise<ApiSavingPlan[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/saving-plans`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch saving plans");
  }
  return res.json();
}

export type SavingPlanCreatePayload = {
  name: string;
  monthlySaving: number;
  currentAmount: number;
  targetAmount: number;
  periodType?: string | null;
  periodInterval?: number | null;
  amountPerPeriod?: number | null;
  currency?: string | null;
  autoDebitEnabled?: boolean;
  debitTime?: string | null;
  debitDayOfWeek?: number | null;
  debitDayOfMonth?: number | null;
};

export type SavingPlanUpdatePayload = SavingPlanCreatePayload;

export async function createSavingPlan(
  token: string,
  payload: SavingPlanCreatePayload
): Promise<ApiSavingPlan> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/saving-plans`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to create saving plan");
  }
  return res.json();
}

export async function updateSavingPlan(
  token: string,
  id: number,
  payload: SavingPlanUpdatePayload
): Promise<ApiSavingPlan> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/saving-plans/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to update saving plan");
  }
  return res.json();
}

export async function depositToSavingPlan(
  token: string,
  planId: number,
  amount: number
): Promise<ApiSavingPlan> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/saving-plans/${planId}/deposit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ amount: amount }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to deposit"));
  }
  return res.json();
}

export async function withdrawFromSavingPlan(
  token: string,
  planId: number,
  amount: number
): Promise<ApiSavingPlan> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/saving-plans/${planId}/withdraw`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ amount: amount }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to withdraw"));
  }
  return res.json();
}

export async function fetchSavingPlanContributions(
  token: string,
  planId: number
): Promise<ApiSavingContribution[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/saving-plans/${planId}/contributions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch contributions");
  }
  return res.json();
}

export async function deleteSavingPlan(token: string, id: number): Promise<void> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/saving-plans/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok && res.status !== 204) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to delete saving plan");
  }
}

export async function fetchMyAccount(token: string): Promise<ApiUserAccount> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/account`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch account");
  }
  return res.json();
}

export async function fetchMyCards(token: string): Promise<ApiCard[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/cards`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch cards");
  }
  return res.json();
}

export async function fetchMyTransactions(token: string): Promise<ApiAccountTransaction[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/transactions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch transactions");
  }
  return res.json();
}

export async function fetchServices(token: string): Promise<ApiService[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/services`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch services");
  }
  return res.json();
}

export async function fetchBranches(token: string): Promise<ApiBranch[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/branches`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch branches");
  }
  return res.json();
}

export async function fetchMyAppointments(token: string): Promise<ApiAppointment[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/appointments`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch appointments");
  }
  return res.json();
}

export async function bookAppointment(
  token: string,
  payload: { serviceId: number; branchId: number; date: string; time: string }
): Promise<ApiAppointment> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/appointments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to book appointment"));
  }
  return res.json();
}

export async function cancelAppointment(token: string, appointmentId: number): Promise<ApiAppointment> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/appointments/${appointmentId}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status: "cancelled" }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to cancel appointment"));
  }
  return res.json();
}

// ---- Chat (Tijjani) ----
export interface ApiConversation {
  id: number;
  updated_at: string;
  preview: string;
}

export interface ApiChatMessage {
  id: number;
  role: string;
  content: string;
  created_at: string;
}

export interface ApiChatResponse {
  reply: string;
  conversation_id: number;
  message_id: number;
}

export async function listConversations(token: string): Promise<ApiConversation[]> {
  const res = await fetch(`${getApiBaseUrl()}/ai/conversations`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(res.status === 401 ? "Unauthorized" : "Failed to load conversations");
  return res.json();
}

export async function getConversationMessages(
  token: string,
  conversationId: number
): Promise<ApiChatMessage[]> {
  const res = await fetch(`${getApiBaseUrl()}/ai/conversations/${conversationId}/messages`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(res.status === 401 ? "Unauthorized" : "Failed to load messages");
  return res.json();
}

export async function sendChatMessage(
  token: string,
  message: string,
  conversationId?: number
): Promise<ApiChatResponse> {
  const res = await fetch(`${getApiBaseUrl()}/ai/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message, conversation_id: conversationId ?? null }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { detail?: string };
    throw new Error(err.detail || (res.status === 401 ? "Unauthorized" : "Failed to send message"));
  }
  return res.json();
}

// ──────────────────────────────────────────────────────────
// Loans (tij-loans microservice)
// ──────────────────────────────────────────────────────────

export interface ApiLoanApplication {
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
  status: "DRAFT" | "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
  adminNotes: string | null;
  submittedAt: string;
  updatedAt: string;
  documentCount: number;
}

export interface ApiLoanDocument {
  id: number;
  loanApplicationId: number;
  docType: string;
  fileName: string;
  contentType: string | null;
  uploadedAt: string;
}

export type LoanApplicationCreatePayload = {
  loanType: string;
  amountRequested: number;
  durationMonths: number;
  purpose?: string;
  employmentType: string;
  monthlyIncome: number;
  vehicleFiscalPower?: number | null;
  vehicleValue?: number | null;
  propertyValue?: number | null;
};

export async function fetchMyLoanApplications(token: string): Promise<ApiLoanApplication[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/loans`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch loan applications");
  }
  return res.json();
}

export async function createLoanApplication(
  token: string,
  payload: LoanApplicationCreatePayload
): Promise<ApiLoanApplication> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/loans`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to submit loan application"));
  }
  return res.json();
}

export async function fetchLoanApplicationById(token: string, id: number): Promise<ApiLoanApplication> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/loans/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch loan application");
  }
  return res.json();
}

export async function submitLoanApplication(token: string, id: number): Promise<ApiLoanApplication> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/loans/${id}/submit`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to submit loan application");
  }
  return res.json();
}

export async function deleteLoanApplication(token: string, id: number): Promise<void> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/loans/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to delete loan application");
  }
}

export async function fetchLoanDocuments(token: string, loanId: number): Promise<ApiLoanDocument[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/loans/${loanId}/documents`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to fetch loan documents");
  }
  return res.json();
}

export async function uploadLoanDocument(
  token: string,
  loanId: number,
  docType: string,
  file: File
): Promise<ApiLoanDocument> {
  const formData = new FormData();
  formData.append("docType", docType);
  formData.append("file", file);
  const res = await fetch(`${getApiBaseUrl()}/api/user/loans/${loanId}/documents`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || (res.status === 401 ? "Unauthorized" : "Failed to upload document"));
  }
  return res.json();
}

export async function deleteLoanDocument(token: string, loanId: number, docId: number): Promise<void> {
  const res = await fetch(`${getApiBaseUrl()}/api/user/loans/${loanId}/documents/${docId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok && res.status !== 204) {
    const text = await res.text();
    throw new Error(res.status === 401 ? "Unauthorized" : text || "Failed to delete document");
  }
}
