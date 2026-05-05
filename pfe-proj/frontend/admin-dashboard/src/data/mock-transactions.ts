import type { Transaction } from "./types";

const today = new Date().toISOString().slice(0, 10);
const d = (days: number) => {
  const t = new Date();
  t.setDate(t.getDate() - days);
  return t.toISOString().slice(0, 10);
};

export const mockTransactions: Transaction[] = [
  {
    id: "1",
    userId: "1",
    name: "Mcdonalds",
    type: "expense",
    typeLabel: "Dining",
    card: "4556",
    date: today,
    amount: -5.0,
    currency: "TND",
    status: "completed",
  },
  {
    id: "2",
    userId: "1",
    name: "From Jane Doe",
    type: "income",
    typeLabel: "Income",
    card: "9363",
    date: d(1),
    amount: 600.0,
    currency: "TND",
    status: "completed",
  },
  {
    id: "3",
    userId: "2",
    name: "Netflix",
    type: "expense",
    typeLabel: "Subscription",
    card: "5282",
    date: d(2),
    amount: -25.0,
    currency: "TND",
    status: "completed",
  },
  {
    id: "4",
    userId: "1",
    name: "Salary",
    type: "income",
    typeLabel: "Income",
    card: "9363",
    date: d(5),
    amount: 3500.0,
    currency: "TND",
    status: "completed",
  },
  {
    id: "5",
    userId: "3",
    name: "Transfer to Max",
    type: "expense",
    typeLabel: "Transfer",
    card: "4111",
    date: d(3),
    amount: -500.0,
    currency: "TND",
    status: "completed",
  },
];
