import type { Card } from "./types";

export const mockCards: Card[] = [
  {
    id: "1",
    userId: "1",
    type: "physical",
    last4: "1289",
    expiry: "09/25",
    status: "active",
    balanceOrLimit: 5750.2,
  },
  {
    id: "2",
    userId: "1",
    type: "virtual",
    last4: "4444",
    expiry: "12/26",
    status: "active",
    balanceOrLimit: 2000,
  },
  {
    id: "3",
    userId: "2",
    type: "physical",
    last4: "5678",
    expiry: "06/26",
    status: "active",
    balanceOrLimit: 3200,
  },
];
