"use client";

import React from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Briefcase, Car, Home, Building, GraduationCap, Map, Landmark } from "lucide-react";

interface LoanType {
  id: string;
  icon: React.ReactNode;
  translationKey: string;
  maxAmount: string;
  duration: string;
  features: string[];
}

const loanTypes: LoanType[] = [
  { id: "CREDEX", icon: <Briefcase className="w-8 h-8 text-primary" />, translationKey: "CREDEX", maxAmount: "50,000 TND", duration: "Up to 3 years", features: ["Study commission (~2%)", "Max duration 36 months", "Mandatory Assuremprunt (Life Insurance)"] },
  { id: "TAKSIT", icon: <Briefcase className="w-8 h-8 text-emerald-500" />, translationKey: "TAKSIT", maxAmount: "20,000 TND", duration: "Up to 7 years", features: ["Point-of-sale financing (up to 84 months)", "Partner networks: Mytek, Global Net, Agora, Ooredoo"] },
  { id: "ETUDES", icon: <GraduationCap className="w-8 h-8 text-blue-500" />, translationKey: "ETUDES", maxAmount: "30,000 TND", duration: "Up to 5 years", features: ["Proof of enrollment required"] },
  { id: "AUTO_NEUF", icon: <Car className="w-8 h-8 text-indigo-500" />, translationKey: "AUTO_NEUF", maxAmount: "150,000 TND", duration: "Up to 7 years", features: ["Limits tied to Fiscal Horsepower (CV)", "Min self-financing 20%"] },
  { id: "AUTO_OCCASION", icon: <Car className="w-8 h-8 text-indigo-400" />, translationKey: "AUTO_OCCASION", maxAmount: "100,000 TND", duration: "Up to 5 years", features: ["Requires technical inspection report", "Subject to vehicle age/CV limits"] },
  { id: "MELKI", icon: <Home className="w-8 h-8 text-violet-500" />, translationKey: "MELKI", maxAmount: "No Limit", duration: "Up to 20 years", features: ["20% self-financing required", "Max 80% coverage", "Optional 3-month grace period"] },
  { id: "BINAA", icon: <Building className="w-8 h-8 text-orange-500" />, translationKey: "BINAA", maxAmount: "No Limit", duration: "Up to 20 years", features: ["Requires Building Permit (Autorisation de bâtir)", "Disbursements by tranches"] },
  { id: "ARDHI", icon: <Map className="w-8 h-8 text-yellow-600" />, translationKey: "ARDHI", maxAmount: "80% of Land Value", duration: "Up to 15 years", features: ["Max 80% of Land Value"] },
  { id: "PREMIER_LOGEMENT", icon: <Home className="w-8 h-8 text-rose-500" />, translationKey: "PREMIER_LOGEMENT", maxAmount: "FOPROLOS Rules", duration: "Up to 25 years", features: ["Max property value 220,000 TND (excl. VAT)", "State provides 0% interest loan for 20% self-financing"] },
  { id: "DARI_FI_BLEDI", icon: <Landmark className="w-8 h-8 text-sky-500" />, translationKey: "DARI_FI_BLEDI", maxAmount: "Up to 1M TND", duration: "Up to 20 years", features: ["Requires CDI contract", "Minimum income 2,500 EUR for 80% financing"] },
];

import { en } from "@/translations/en";
import { fr } from "@/translations/fr";

export function LoanCatalog({ onSelect }: { onSelect: (id: string) => void }) {
  const { language } = useLanguage();
  const t = language === 'en' ? en.credit : fr.credit;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {loanTypes.map((loan) => (
        <div
          key={loan.id}
          className="bg-card border border-border-card rounded-[24px] p-6 hover:border-primary cursor-pointer transition-all hover:shadow-lg group flex flex-col h-full"
          onClick={() => onSelect(loan.id)}
        >
          <div className="flex flex-col items-center text-center gap-4 mb-4">
            <div className="bg-[#121212] p-4 rounded-2xl group-hover:bg-primary/10 transition-colors">
              {loan.icon}
            </div>
            <h3 className="text-xl font-bold text-foreground">
              {t.loanTypes[loan.translationKey as keyof typeof t.loanTypes] || loan.id}
            </h3>
            <div className="text-sm text-muted space-y-1">
              <p><strong>Max Amount:</strong> {loan.maxAmount}</p>
              <p><strong>Duration:</strong> {loan.duration}</p>
            </div>
          </div>
          
          <div className="mt-auto pt-4 border-t border-[#333333]">
            <p className="text-xs font-semibold text-primary mb-2 uppercase tracking-wide">Key Information</p>
            <ul className="text-xs text-muted text-left space-y-1.5 list-disc list-inside">
              {loan.features.map((f, idx) => (
                <li key={idx} className="leading-relaxed">{f}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
