"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { ApiLoanApplication, fetchMyLoanApplications, createLoanApplication, LoanApplicationCreatePayload } from "@/lib/api";
import { Plus, ChevronRight, CheckCircle2 } from "lucide-react";
import { LoanCatalog } from "@/components/credit/LoanCatalog";
import { LoanDetailPanel } from "@/components/credit/LoanDetailPanel";
import { DocumentUploader } from "@/components/credit/DocumentUploader";
import { MyApplicationsList } from "@/components/credit/MyApplicationsList";
import { ProductDetailsPage } from "@/components/credit/ProductDetailsPage";

import { en } from "@/translations/en";
import { fr } from "@/translations/fr";

export default function CreditPage() {
  const { language } = useLanguage();
  const { token } = useAuth();
  const t = language === 'en' ? en.credit : fr.credit;

  const [view, setView] = useState<"LIST" | "STEP1_TYPE" | "STEP1_INFO" | "STEP2_DETAIL" | "STEP3_DOCS" | "STEP4_DONE">("LIST");
  const [applications, setApplications] = useState<ApiLoanApplication[]>([]);
  const [loading, setLoading] = useState(true);

  // Application Draft State
  const [draftId, setDraftId] = useState<number | null>(null);
  const [selectedType, setSelectedType] = useState<string>("");
  const [employmentType, setEmploymentType] = useState<string>("");

  const loadData = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const data = await fetchMyLoanApplications(token);
      setApplications(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token, view]);

  const handleCreateDraft = async (data: Partial<LoanApplicationCreatePayload>) => {
    if (!token) return;
    try {
      // Step 2 submit creates the persistent DB record so docs can bind to it
      const created = await createLoanApplication(token, data as LoanApplicationCreatePayload);
      setDraftId(created.id);
      setEmploymentType(created.employmentType);
      setView("STEP3_DOCS");
    } catch (err) {
      alert("Failed to save application details.");
    }
  };

  const Breadcrumb = () => (
    <div className="flex items-center gap-2 text-sm font-medium mb-6">
      <span className={view === "STEP1_TYPE" ? "text-primary" : "text-muted"}>{t.step1}</span>
      <ChevronRight className="w-4 h-4 text-muted" />
      <span className={view === "STEP1_INFO" || view === "STEP2_DETAIL" ? "text-primary" : "text-muted"}>{t.step2}</span>
      <ChevronRight className="w-4 h-4 text-muted" />
      <span className={view === "STEP3_DOCS" ? "text-primary" : "text-muted"}>{t.step3}</span>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 w-full h-full pb-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60 mb-2">
            {view === "LIST" ? t.title : t.newApplication}
          </h1>
          <p className="text-muted">{view === "LIST" ? t.subtitle : "Complete the steps below."}</p>
        </div>
        
        {view === "LIST" && (
          <button
            onClick={() => setView("STEP1_TYPE")}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-full font-medium transition-all shadow-lg shadow-primary/25"
          >
            <Plus className="w-5 h-5" />
            {t.newApplication}
          </button>
        )}
      </div>

      <div className="mt-4">
        {view === "LIST" && (
          loading ? (
             <div className="h-40 flex items-center justify-center text-muted">Loading...</div>
          ) : (
            <MyApplicationsList applications={applications.filter(a => a.status !== "DRAFT")} onRefresh={loadData} />
          )
        )}

        {view !== "LIST" && view !== "STEP4_DONE" && <Breadcrumb />}

        {view === "STEP1_TYPE" && (
           <LoanCatalog onSelect={(id) => { setSelectedType(id); setView("STEP1_INFO"); }} />
        )}

        {view === "STEP1_INFO" && (
           <ProductDetailsPage 
             loanType={selectedType}
             onNext={() => setView("STEP2_DETAIL")}
             onBack={() => setView("STEP1_TYPE")}
           />
        )}

        {view === "STEP2_DETAIL" && (
           <LoanDetailPanel 
             loanType={selectedType} 
             onNext={handleCreateDraft}
             onBack={() => setView("STEP1_INFO")} 
           />
        )}

        {view === "STEP3_DOCS" && draftId && (
           <DocumentUploader
             loanId={draftId}
             loanType={selectedType}
             employmentType={employmentType}
             onNext={() => setView("STEP4_DONE")}
             onBack={() => setView("STEP2_DETAIL")}
           />
        )}

        {view === "STEP4_DONE" && (
           <div className="bg-card border border-border-card rounded-[24px] p-12 text-center flex flex-col items-center">
             <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6">
               <CheckCircle2 className="w-10 h-10 text-emerald-500" />
             </div>
             <h2 className="text-2xl font-bold text-white mb-2">Application Submitted!</h2>
             <p className="text-muted max-w-md mx-auto mb-8">
               Your loan application has been successfully submitted and is now under review. We'll notify you once a decision is made.
             </p>
             <button
               onClick={() => { setView("LIST"); setDraftId(null); setSelectedType(""); }}
               className="px-6 py-3 rounded-full bg-primary hover:bg-primary/90 text-white font-medium transition-colors"
             >
               Go to My Applications
             </button>
           </div>
        )}
      </div>
    </div>
  );
}
