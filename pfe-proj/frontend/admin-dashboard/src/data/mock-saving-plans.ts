import type { SavingPlan } from "./types";

export const mockSavingPlans: SavingPlan[] = [
  { id: "1", userId: "1", name: "New Iphone", monthlySaving: 5000, currentAmount: 40000, targetAmount: 80000 },
  { id: "2", userId: "1", name: "My Dream TV", monthlySaving: 2000, currentAmount: 6000, targetAmount: 80000 },
  { id: "3", userId: "1", name: "Vacation", monthlySaving: 1000, currentAmount: 27000, targetAmount: 40000 },
  { id: "4", userId: "2", name: "Emergency Fund", monthlySaving: 1500, currentAmount: 12000, targetAmount: 50000 },
];
