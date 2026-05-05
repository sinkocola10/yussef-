"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { ArrowLeft, Save, Download, FileText, File } from "lucide-react";
import { 
  fetchAdminLoanApplication, 
  fetchAdminLoanDocuments, 
  updateAdminLoanStatus,
  downloadAdminLoanDocument,
  ApiAdminLoanApplication,
  ApiAdminLoanDocument
} from "@/lib/api";

export default function LoanDetailAdminPage() {
  const { id } = useParams();
  const router = useRouter();
  const { token } = useAuth();
  const { t } = useI18n();

  const [loan, setLoan] = useState<ApiAdminLoanApplication | null>(null);
  const [docs, setDocs] = useState<ApiAdminLoanDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState<string>("PENDING");
  const [notes, setNotes] = useState<string>("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token || !id) return;
    const loadInfo = async () => {
      try {
        setLoading(true);
        const lId = Number(id);
        const [loanData, docsData] = await Promise.all([
          fetchAdminLoanApplication(token, lId),
          fetchAdminLoanDocuments(token, lId)
        ]);
        setLoan(loanData);
        setDocs(docsData);
        if (loanData) {
          setStatus(loanData.status);
          setNotes(loanData.adminNotes || "");
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadInfo();
  }, [id, token]);

  const handleSave = async () => {
    if (!token || !loan) return;
    try {
      setSaving(true);
      const updated = await updateAdminLoanStatus(token, loan.id, status as any, notes);
      setLoan(updated);
      alert("Status updated successfully");
    } catch (e) {
      alert("Failed to update status");
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async (doc: ApiAdminLoanDocument) => {
    if (!token) return;
    try {
      const blob = await downloadAdminLoanDocument(token, loan!.id, doc.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (e) {
      alert("Download failed");
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!loan) return <div>Not found</div>;

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto pb-10">
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-4">
            <button onClick={() => router.back()} className="p-2 bg-card hover:bg-[#222] border border-border-card rounded-xl transition-colors">
              <ArrowLeft className="w-5 h-5 text-muted" />
            </button>
            <h1 className="text-2xl font-bold text-foreground">
              {t("loans.applicationDetails")} #{loan.id}
            </h1>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border-card rounded-[24px] p-6">
             <h2 className="text-xl font-semibold text-foreground mb-4">{t("loans.loanInfo")}</h2>
             <div className="grid grid-cols-2 gap-y-4 text-sm">
                <div><span className="text-muted block mb-1">{t("loans.type")}</span><span className="font-medium text-white">{loan.loanType}</span></div>
                <div><span className="text-muted block mb-1">{t("loans.amount")}</span><span className="font-medium text-white">{loan.amountRequested} TND</span></div>
                <div><span className="text-muted block mb-1">{t("loans.duration")}</span><span className="font-medium text-white">{loan.durationMonths} Mos</span></div>
                <div><span className="text-muted block mb-1">{t("loans.submitted")}</span><span className="font-medium text-white">{new Date(loan.submittedAt).toLocaleString()}</span></div>
                {loan.purpose && <div className="col-span-2"><span className="text-muted block mb-1">{t("loans.purpose")}</span><span className="text-white">{loan.purpose}</span></div>}
             </div>
          </div>

          <div className="bg-card border border-border-card rounded-[24px] p-6">
             <h2 className="text-xl font-semibold text-foreground mb-4">{t("loans.financialInfo")}</h2>
             <div className="grid grid-cols-2 gap-y-4 text-sm">
                <div><span className="text-muted block mb-1">{t("loans.employmentType")}</span><span className="font-medium text-white">{loan.employmentType}</span></div>
                <div><span className="text-muted block mb-1">{t("loans.monthlyIncome")}</span><span className="font-medium text-white">{loan.monthlyIncome} TND</span></div>
                {loan.vehicleFiscalPower !== null && <div><span className="text-muted block mb-1">{t("loans.vehiclePower")}</span><span className="text-white">{loan.vehicleFiscalPower}</span></div>}
                {loan.vehicleValue !== null && <div><span className="text-muted block mb-1">{t("loans.vehicleValue")}</span><span className="text-white">{loan.vehicleValue} TND</span></div>}
                {loan.propertyValue !== null && <div><span className="text-muted block mb-1">{t("loans.propertyValue")}</span><span className="text-white">{loan.propertyValue} TND</span></div>}
             </div>
          </div>

          <div className="bg-card border border-border-card rounded-[24px] p-6">
             <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
               <FileText className="w-5 h-5" />
               {t("loans.documents")}
             </h2>
             {docs.length === 0 ? (
               <p className="text-sm text-muted">{t("loans.noDocuments")}</p>
             ) : (
               <ul className="space-y-3">
                 {docs.map(doc => (
                   <li key={doc.id} className="flex justify-between items-center bg-[#121212] border border-[#222] p-4 rounded-xl">
                      <div className="flex items-center gap-3">
                         <div className="p-2 bg-accent-bg rounded-lg">
                           <File className="w-5 h-5 text-accent-blue" />
                         </div>
                         <div>
                            <p className="font-medium text-sm text-foreground">{doc.docType}</p>
                            <p className="text-xs text-muted truncate max-w-[250px]">{doc.fileName}</p>
                         </div>
                      </div>
                      <button onClick={() => handleDownload(doc)} className="flex items-center gap-2 px-4 py-2 bg-accent-blue hover:bg-opacity-90 text-white rounded-lg text-xs font-semibold transition-colors">
                         <Download className="w-4 h-4" />
                         {t("common.download")}
                      </button>
                   </li>
                 ))}
               </ul>
             )}
          </div>
        </div>

        <div className="space-y-6">
           <div className="bg-card border border-border-card rounded-[24px] p-6 sticky top-6">
             <h2 className="text-xl font-semibold text-foreground mb-6">{t("loans.statusUpdate")}</h2>
             <div className="space-y-4">
                <div>
                   <label className="text-sm font-medium text-muted block mb-2">{t("loans.status")}</label>
                   <select 
                     value={status} 
                     onChange={(e) => setStatus(e.target.value)}
                     className="w-full bg-[#121212] border border-[#333333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent-blue"
                   >
                     <option value="PENDING">{t("loans.statusPending")}</option>
                     <option value="UNDER_REVIEW">{t("loans.statusUnderReview")}</option>
                     <option value="APPROVED">{t("loans.statusApproved")}</option>
                     <option value="REJECTED">{t("loans.statusRejected")}</option>
                   </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted block mb-2">{t("loans.notes")}</label>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-[#121212] border border-[#333333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent-blue resize-none"
                    placeholder="Internal notes..."
                  />
                </div>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full py-3 rounded-xl bg-accent-blue hover:bg-opacity-90 text-white font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <Save className="w-5 h-5" />
                  {saving ? t("users.saving") : t("common.save")}
                </button>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
