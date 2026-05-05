import type { Transfer } from "./types";

export const mockTransfers: Transfer[] = [
  {
    id: "1",
    fromUserId: "1",
    toName: "Max",
    toUserId: "2",
    amount: 1250,
    currency: "TND",
    date: "2026-10-28",
    status: "completed",
  },
  {
    id: "2",
    fromUserId: "1",
    toName: "Workman",
    toUserId: "3",
    amount: 500,
    currency: "TND",
    date: "2026-10-25",
    status: "completed",
  },
  {
    id: "3",
    fromUserId: "2",
    toName: "Bella Baxter",
    toUserId: "1",
    amount: 200,
    currency: "TND",
    date: "2026-10-27",
    status: "pending",
  },
];
