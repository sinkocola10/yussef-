"use client";

import React, { useState, useEffect } from "react";
import { UploadCloud, Trash2, FileText, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ApiLoanDocument, uploadLoanDocument, fetchLoanDocuments, deleteLoanDocument, submitLoanApplication } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

type Props = {
  loanId: number;
  loanType: string;
  employmentType: string;
  onNext: () => void;
  onBack: () => void;
};

import { en } from "@/translations/en";
import { fr } from "@/translations/fr";

export function DocumentUploader({ loanId, loanType, employmentType, onNext, onBack }: Props) {
  const { language } = useLanguage();
  const { token } = useAuth();
  const t = language === 'en' ? en.credit : fr.credit;

  const [documents, setDocuments] = useState<ApiLoanDocument[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (token && loanId) {
      fetchLoanDocuments(token, loanId).then(setDocuments).catch(console.error);
    }
  }, [token, loanId]);

  // Determine required documents
  let requiredTypes = ["CIN", "BANK_STATEMENT", "UTILITY_BILL"];
  
  if (employmentType === "PRIVATE") {
    requiredTypes.push("PAY_STUB_MONTH_1", "PAY_STUB_MONTH_2", "PAY_STUB_MONTH_3", "WORK_CERTIFICATE_TITULARISATION");
  } else if (employmentType === "PUBLIC") {
    requiredTypes.push("PAY_STUB", "WORK_CERTIFICATE");
  } else if (employmentType === "RETIREE") {
    requiredTypes.push("PENSION_CERTIFICATE");
  } else if (employmentType === "LIBERAL") {
    requiredTypes.push("PATENTE", "INCOME_DECLARATION_Y1", "INCOME_DECLARATION_Y2");
  } else if (employmentType === "TRE") {
    requiredTypes.push("FOREIGN_PAY_STUB", "FOREIGN_BANK_STATEMENT");
  }

  if (["MELKI", "BINAA", "ARDHI"].includes(loanType)) {
    requiredTypes.push("TITLE_DEED");
    if (loanType === "BINAA" || loanType === "ARDHI") requiredTypes.push("BUILDING_PERMIT");
  } else if (loanType === "AUTO_NEUF") {
    requiredTypes.push("PROFORMA_INVOICE");
  } else if (loanType === "AUTO_OCCASION") {
    requiredTypes.push("CARTE_GRISE", "TECHNICAL_REPORT");
  } else if (loanType === "ETUDES") {
    requiredTypes.push("ENROLLMENT_CERTIFICATE");
  }

  // Deduplicate
  requiredTypes = Array.from(new Set(requiredTypes));

  const handleUpload = async (docType: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !token) return;
    const file = e.target.files[0];
    setUploading(docType);
    try {
      const doc = await uploadLoanDocument(token, loanId, docType, file);
      setDocuments(prev => [...prev, doc]);
    } catch (err) {
      alert("Failed to upload document");
    } finally {
      setUploading(null);
    }
  };

  const handleDelete = async (docId: number) => {
    if (!token) return;
    try {
      await deleteLoanDocument(token, loanId, docId);
      setDocuments(prev => prev.filter(d => d.id !== docId));
    } catch (err) {
      alert("Failed to delete document");
    }
  };

  const handleSubmit = async () => {
    if (!token) return;
    setSubmitting(true);
    try {
      await submitLoanApplication(token, loanId);
      onNext();
    } catch (err) {
      alert("Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  const allRequiredUploaded = requiredTypes.every(type => documents.some(d => d.docType === type));

  return (
    <div className="bg-card border border-border-card rounded-[24px] p-8">
      <h2 className="text-2xl font-semibold text-foreground mb-2">{t.documents.title}</h2>
      <p className="text-muted mb-8 text-sm">Please upload all required files to process your request.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {requiredTypes.map(type => {
          const uploadedDoc = documents.find(d => d.docType === type);
          const isUploading = uploading === type;

          return (
            <div key={type} className={`border rounded-xl p-4 flex flex-col gap-3 transition-colors ${uploadedDoc ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-[#121212] border-[#333333]'}`}>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <FileText className={`w-5 h-5 ${uploadedDoc ? 'text-emerald-500' : 'text-muted'}`} />
                  <span className="font-medium text-white text-sm">{t.documents.types[type as keyof typeof t.documents.types] || type}</span>
                </div>
                {uploadedDoc && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
              </div>
              
              {uploadedDoc ? (
                <div className="flex items-center justify-between mt-2 pt-3 border-t border-[#333333]/50">
                  <span className="text-xs text-muted truncate max-w-[200px]">{uploadedDoc.fileName}</span>
                  <button onClick={() => handleDelete(uploadedDoc.id)} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
                    <Trash2 className="w-3 h-3" />
                    {t.documents.delete}
                  </button>
                </div>
              ) : (
                <div className="mt-2 text-center w-full relative">
                  <label className={`w-full py-2 px-4 rounded-lg bg-[#222222] hover:bg-[#2a2a2a] border border-dashed border-[#444] text-xs text-muted font-medium cursor-pointer flex items-center justify-center gap-2 transition-colors ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                    <UploadCloud className="w-4 h-4" />
                    {isUploading ? 'Uploading...' : t.documents.upload}
                    <input type="file" className="hidden" onChange={(e) => handleUpload(type, e)} accept="image/*,.pdf" />
                  </label>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-between items-center pt-8 mt-6 border-t border-[#333333]">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3 rounded-full border border-[#333333] hover:bg-[#333333] text-white font-medium transition-colors"
        >
          {t.back}
        </button>
        <button
          onClick={handleSubmit}
          disabled={!allRequiredUploaded || submitting}
          className={`px-6 py-3 rounded-full font-medium transition-all shadow-lg shadow-primary/25 flex items-center gap-2 ${allRequiredUploaded && !submitting ? 'bg-primary hover:bg-primary/90 text-white' : 'bg-[#333333] text-muted cursor-not-allowed'}`}
        >
          {submitting ? 'Submitting...' : t.submit}
        </button>
      </div>
    </div>
  );
}
