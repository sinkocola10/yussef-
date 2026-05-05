"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { LoanApplicationCreatePayload } from "@/lib/api";

type Props = {
  loanType: string;
  onNext: (data: Partial<LoanApplicationCreatePayload>) => void;
  onBack: () => void;
};

import { en } from "@/translations/en";
import { fr } from "@/translations/fr";

export function LoanDetailPanel({ loanType, onNext, onBack }: Props) {
  const { language } = useLanguage();
  const t = language === 'en' ? en.credit : fr.credit;

  const [amount, setAmount] = useState<number | "">("");
  const [duration, setDuration] = useState<number | "">("");
  const [employmentType, setEmploymentType] = useState<string>("PRIVATE");
  const [income, setIncome] = useState<number | "">("");
  const [purpose, setPurpose] = useState("");
  
  // Specific fields
  const showVehicle = loanType.startsWith("AUTO");
  const showProperty = ["MELKI", "BINAA", "ARDHI", "PREMIER_LOGEMENT", "DARI_FI_BLEDI"].includes(loanType);
  
  const [vehiclePower, setVehiclePower] = useState<number | "">("");
  const [vehicleValue, setVehicleValue] = useState<number | "">("");
  const [propertyValue, setPropertyValue] = useState<number | "">("");

  // Simulator state
  const [monthlyPayment, setMonthlyPayment] = useState<string>("0");
  
  // Dynamic Interest Rates and Caps
  const CURRENT_TMM = 0.0796; // 7.96% TMM
  let MARGIN = 0;
  let maxAmountAllowed = Infinity;
  let maxDurationAllowed = Infinity;

  // Real Estate (Melki, Binaa, Ardhi, Premier Logement, Dari Fi Bledi)
  if (["MELKI", "BINAA", "ARDHI", "PREMIER_LOGEMENT", "DARI_FI_BLEDI"].includes(loanType)) {
    MARGIN = 0.04; // TMM + 4.0%
    if (loanType === "PREMIER_LOGEMENT") {
      maxAmountAllowed = 220000;
      maxDurationAllowed = 300; // 25 years
    } else if (loanType === "DARI_FI_BLEDI") {
      maxAmountAllowed = 1000000;
      maxDurationAllowed = 240; // 20 years
    } else if (loanType === "ARDHI") {
      maxDurationAllowed = 180; // 15 years
    } else {
      maxDurationAllowed = 240; // 20 years MELKI/BINAA
    }
  } 
  // Consumer
  else if (loanType === "CREDEX") {
    MARGIN = 0.07; // TMM + 7.0%
    maxAmountAllowed = 50000;
    maxDurationAllowed = 36;
  } 
  else if (loanType === "TAKSIT") {
    MARGIN = 0.07;
    maxAmountAllowed = 20000;
    maxDurationAllowed = 84; 
  } 
  else if (loanType === "ETUDES") {
    MARGIN = 0.07;
    maxAmountAllowed = 30000;
    maxDurationAllowed = 60;
  } 
  // Automobile
  else if (loanType.startsWith("AUTO")) {
    MARGIN = 0.06; // TMM + 6.0% (Defaults to 6% as requested)
    maxDurationAllowed = loanType === "AUTO_NEUF" ? 84 : 60;
    maxAmountAllowed = loanType === "AUTO_NEUF" ? 150000 : 100000;
    
    // Auto rules based on fiscal power (CV)
    if (showVehicle && vehiclePower && vehicleValue) {
      if (vehiclePower <= 4) {
        maxAmountAllowed = Math.min(maxAmountAllowed, 50000, vehicleValue * 0.8);
      } else if (vehiclePower <= 8) {
        maxAmountAllowed = Math.min(maxAmountAllowed, 50000, vehicleValue * 0.6);
      } else {
        maxAmountAllowed = Math.min(maxAmountAllowed, 50000, vehicleValue * 0.3);
      }
    }
  } 
  else {
    MARGIN = 0.07; // Overdraft / Default
  }

  const ANNUAL_RATE = CURRENT_TMM + MARGIN;

  useEffect(() => {
    if (amount && duration && amount > 0 && duration > 0) {
      const monthlyRate = ANNUAL_RATE / 12;
      const payment =
        (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -duration));
      setMonthlyPayment(payment.toFixed(2));
    } else {
      setMonthlyPayment("0");
    }
  }, [amount, duration, ANNUAL_RATE]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !duration || !income) return;
    
    if (Number(amount) > maxAmountAllowed) {
      alert(`Amount cannot exceed ${maxAmountAllowed} TND based on selected conditions.`);
      return;
    }
    if (Number(duration) > maxDurationAllowed) {
      alert(`Duration cannot exceed ${maxDurationAllowed} months for this loan type.`);
      return;
    }

    onNext({
      loanType,
      amountRequested: Number(amount),
      durationMonths: Number(duration),
      purpose,
      employmentType,
      monthlyIncome: Number(income),
      vehicleFiscalPower: showVehicle && vehiclePower ? Number(vehiclePower) : undefined,
      vehicleValue: showVehicle && vehicleValue ? Number(vehicleValue) : undefined,
      propertyValue: showProperty && propertyValue ? Number(propertyValue) : undefined,
    });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 bg-card border border-border-card rounded-[24px] p-8">
        <h2 className="text-2xl font-semibold text-foreground mb-6">{t.step2}</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted">{t.amountRequested}</label>
              <input
                type="number"
                required
                min="1000"
                max={maxAmountAllowed === Infinity ? undefined : maxAmountAllowed}
                className="w-full bg-[#121212] border border-[#333333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || "")}
                placeholder={maxAmountAllowed !== Infinity ? `Max: ${maxAmountAllowed}` : "Ex: 20000"}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted">{t.durationMonths}</label>
              <input
                type="number"
                required
                min="12"
                max={maxDurationAllowed === Infinity ? undefined : maxDurationAllowed}
                className="w-full bg-[#121212] border border-[#333333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value) || "")}
                placeholder={maxDurationAllowed !== Infinity ? `Max: ${maxDurationAllowed}` : "Ex: 36"}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted">{t.employmentType}</label>
              <select
                required
                className="w-full bg-[#121212] border border-[#333333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary"
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
              >
                <option value="PRIVATE">Private Sector</option>
                <option value="PUBLIC">Public Sector</option>
                <option value="LIBERAL">Liberal Profession</option>
                <option value="RETIREE">Retiree</option>
                <option value="TRE">Diaspora (TRE)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted">{t.monthlyIncome}</label>
              <input
                type="number"
                required
                min="1"
                className="w-full bg-[#121212] border border-[#333333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary"
                value={income}
                onChange={(e) => setIncome(Number(e.target.value) || "")}
                placeholder="Ex: 1500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted">{t.purpose}</label>
            <input
              type="text"
              className="w-full bg-[#121212] border border-[#333333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="..."
            />
          </div>

          {showVehicle && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 mt-4">
               <div className="space-y-2">
                 <label className="text-sm font-medium text-muted">{t.vehicleValue}</label>
                 <input type="number" className="w-full bg-[#121212] border border-[#333333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary" value={vehicleValue} onChange={e=>setVehicleValue(Number(e.target.value)||"")} />
               </div>
               <div className="space-y-2">
                 <label className="text-sm font-medium text-muted">{t.vehicleFiscalPower}</label>
                 <input type="number" className="w-full bg-[#121212] border border-[#333333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary" value={vehiclePower} onChange={e=>setVehiclePower(Number(e.target.value)||"")} />
               </div>
             </div>
          )}

          {showProperty && (
             <div className="p-4 rounded-xl border border-violet-500/20 bg-violet-500/5 mt-4">
               <div className="space-y-2">
                 <label className="text-sm font-medium text-muted">{t.propertyValue}</label>
                 <input type="number" className="w-full bg-[#121212] border border-[#333333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary" value={propertyValue} onChange={e=>setPropertyValue(Number(e.target.value)||"")} />
               </div>
             </div>
          )}

          <div className="flex justify-between items-center pt-6">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-3 rounded-full border border-[#333333] hover:bg-[#333333] text-white font-medium transition-colors"
            >
              {t.back}
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-primary hover:bg-primary/90 text-white font-medium transition-colors shadow-lg shadow-primary/25"
            >
              {t.next}
            </button>
          </div>
        </form>
      </div>

      <div className="w-full lg:w-80">
        <div className="bg-card border border-border-card rounded-[24px] p-6 sticky top-6">
          <h3 className="text-xl font-bold text-foreground mb-6">{t.simulator.title}</h3>
          
          <div className="space-y-6">
            <div className="bg-[#121212] rounded-2xl p-5 border border-primary/20 relative overflow-hidden group">
              <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors" />
              <div className="relative">
                <p className="text-sm text-primary mb-1">{t.simulator.monthlyPayment}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-white tracking-tight">{monthlyPayment}</span>
                  <span className="text-sm text-muted font-medium">TND</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Amount</span>
                <span className="font-medium text-white">{amount || 0} TND</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Duration</span>
                <span className="font-medium text-white">{duration || 0} Months</span>
              </div>
              <div className="flex justify-between items-center py-2 border-t border-[#333333]">
                <span className="text-sm text-muted">{t.simulator.interestRate}</span>
                <span className="font-medium text-amber-500">{(ANNUAL_RATE * 100).toFixed(2)}%</span>
              </div>
            </div>

            <p className="text-xs text-muted/60 text-center italic mt-4">{t.simulator.note}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
