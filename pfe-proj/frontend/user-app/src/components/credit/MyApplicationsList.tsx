"use client";

import React from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ApiLoanApplication, deleteLoanApplication } from "@/lib/api";
import { Clock, CheckCircle2, XCircle, FileText, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

import { en } from "@/translations/en";
import { fr } from "@/translations/fr";

export function MyApplicationsList({ applications, onRefresh }: { applications: ApiLoanApplication[], onRefresh?: () => void }) {
  const { language } = useLanguage();
  const { token } = useAuth();
  const t = language === 'en' ? en.credit : fr.credit;

  const handleCancel = async (id: number) => {
    if (!token) return;
    if (!confirm("Are you sure you want to cancel this application?")) return;
    try {
      await deleteLoanApplication(token, id);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert("Failed to cancel application");
    }
  };

  if (applications.length === 0) {
    return (
      <div className="bg-card border border-border-card rounded-[24px] p-12 text-center text-muted col-span-full">
        <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>You haven't submitted any loan applications yet.</p>
      </div>
    );
  }

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "APPROVED":
        return { icon: <CheckCircle2 className="w-4 h-4" />, color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20" };
      case "REJECTED":
        return { icon: <XCircle className="w-4 h-4" />, color: "text-red-500", bg: "bg-red-500/10 border-red-500/20" };
      case "UNDER_REVIEW":
        return { icon: <Clock className="w-4 h-4" />, color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" };
      default:
        return { icon: <Clock className="w-4 h-4" />, color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20" };
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      {applications.map((app) => {
        const statusConfig = getStatusConfig(app.status);
        return (
          <div key={app.id} className="bg-card border border-border-card rounded-[24px] overflow-hidden group">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="text-xs text-muted mb-1 flex items-center gap-2">
                    <span>{new Date(app.submittedAt).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>ID: #{app.id}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    {t.loanTypes[app.loanType as keyof typeof t.loanTypes] || app.loanType}
                  </h3>
                </div>
                <div className={`px-3 py-1 rounded-full border flex items-center gap-1.5 text-xs font-medium ${statusConfig.bg} ${statusConfig.color}`}>
                  {statusConfig.icon}
                  {t.status[app.status as keyof typeof t.status] || app.status}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-6 p-4 rounded-xl bg-[#121212] border border-[#222]">
                <div>
                  <p className="text-xs text-muted mb-1 text-center">Amount</p>
                  <p className="font-semibold text-white text-center text-sm">{app.amountRequested} TND</p>
                </div>
                <div>
                  <p className="text-xs text-muted mb-1 text-center">Duration</p>
                  <p className="font-semibold text-white text-center text-sm">{app.durationMonths} Mos</p>
                </div>
              </div>

              {app.adminNotes && (
                <div className="mt-4 p-3 rounded-lg bg-orange-500/5 border border-orange-500/10 text-orange-200/90 text-sm italic">
                  <strong>Notes:</strong> {app.adminNotes}
                </div>
              )}
              
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => handleCancel(app.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Cancel Application
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
