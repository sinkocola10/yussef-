"use client";

import React, { useState, useEffect } from "react";
import { fetchAdminLoanApplications, ApiAdminLoanApplication } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { Eye, Clock, CheckCircle2, XCircle, Search } from "lucide-react";
import Link from "next/link";

export default function LoansPage() {
  const { token } = useAuth();
  const { t } = useI18n();
  const [loans, setLoans] = useState<ApiAdminLoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadData = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const data = await fetchAdminLoanApplications(token);
      setLoans(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const filteredLoans = loans.filter((l) =>
    l.loanType.toLowerCase().includes(search.toLowerCase()) ||
    l.userName?.toLowerCase().includes(search.toLowerCase()) ||
    l.status.toLowerCase().includes(search.toLowerCase()) ||
    l.id.toString().includes(search)
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "APPROVED":
        return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" />{t("loans.statusApproved")}</span>;
      case "REJECTED":
        return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-500 border border-red-500/20 flex items-center gap-1.5"><XCircle className="w-3.5 h-3.5" />{t("loans.statusRejected")}</span>;
      case "UNDER_REVIEW":
        return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{t("loans.statusUnderReview")}</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-500 border border-blue-500/20 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{t("loans.statusPending")}</span>;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold text-foreground">{t("loans.title")}</h1>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder={t("loans.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-card border border-border-card text-sm rounded-xl pl-10 pr-4 py-2 text-foreground focus:outline-none focus:border-accent-blue"
          />
        </div>
      </div>

      <div className="bg-card border border-border-card rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-muted">
            <thead className="bg-[#121212] font-semibold text-foreground border-b border-border-card">
              <tr>
                <th className="px-6 py-4">{t("loans.id")}</th>
                <th className="px-6 py-4">{t("loans.user")}</th>
                <th className="px-6 py-4">{t("loans.type")}</th>
                <th className="px-6 py-4">{t("loans.amount")}</th>
                <th className="px-6 py-4">{t("loans.duration")}</th>
                <th className="px-6 py-4">{t("loans.status")}</th>
                <th className="px-6 py-4">{t("loans.submitted")}</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center">Loading...</td>
                </tr>
              ) : filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center">{t("common.noData")}</td>
                </tr>
              ) : (
                filteredLoans.map((loan) => (
                  <tr key={loan.id} className="border-b border-border-card last:border-0 hover:bg-[#121212]/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">#{loan.id}</td>
                    <td className="px-6 py-4">{loan.userName || `User ${loan.userId}`}</td>
                    <td className="px-6 py-4 font-medium text-foreground">{loan.loanType}</td>
                    <td className="px-6 py-4">{loan.amountRequested.toLocaleString()} TND</td>
                    <td className="px-6 py-4">{loan.durationMonths} Mos</td>
                    <td className="px-6 py-4">{getStatusBadge(loan.status)}</td>
                    <td className="px-6 py-4">{new Date(loan.submittedAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/loans/${loan.id}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-accent-blue bg-accent-bg hover:bg-accent-blue hover:text-white rounded-lg transition-colors">
                        <Eye className="w-3.5 h-3.5" />
                        {t("common.view")}
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
