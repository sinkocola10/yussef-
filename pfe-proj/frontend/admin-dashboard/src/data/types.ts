export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatar?: string;
}

export interface Transaction {
  id: string;
  userId: string;
  name: string;
  type: "income" | "expense";
  typeLabel: string;
  card: string;
  date: string;
  amount: number;
  currency: string;
  status: string;
}

export interface Transfer {
  id: string;
  fromUserId: string;
  toName: string;
  toUserId?: string;
  amount: number;
  currency: string;
  date: string;
  status: string;
}

export interface Appointment {
  id: string;
  userId: string;
  service: string;
  branch: string;
  date: string;
  time: string;
  status: "upcoming" | "completed" | "cancelled";
}

export interface Branch {
  id: string;
  code: string;
  name: string;
  address: string;
}

export interface Service {
  id: string;
  key: string;
  name: string;
}

export interface SavingPlan {
  id: string;
  userId: string;
  name: string;
  monthlySaving: number;
  currentAmount: number;
  targetAmount: number;
}

export interface Card {
  id: string;
  userId: string;
  type: "physical" | "virtual";
  last4: string;
  expiry: string;
  status: "active" | "blocked" | "frozen";
  balanceOrLimit?: number;
}
