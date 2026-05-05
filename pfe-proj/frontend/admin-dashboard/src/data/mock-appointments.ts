import type { Appointment } from "./types";

export const mockAppointments: Appointment[] = [
  {
    id: "1",
    userId: "1",
    service: "Credit & Loans",
    branch: "Tunis - Siège Central",
    date: "2026-03-05",
    time: "10:00 AM",
    status: "upcoming",
  },
  {
    id: "2",
    userId: "1",
    service: "Saving & Investment",
    branch: "Les Berges du Lac",
    date: "2026-02-15",
    time: "02:00 PM",
    status: "completed",
  },
  {
    id: "3",
    userId: "2",
    service: "Account Management",
    branch: "Sousse - Khezama",
    date: "2026-01-20",
    time: "09:00 AM",
    status: "cancelled",
  },
];
