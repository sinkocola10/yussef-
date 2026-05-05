"use client";

import React, { useState } from 'react';
import { ShieldAlert, CreditCard, BookOpen, Phone, Mail, MessageCircle, ChevronDown, ChevronUp, Smartphone, FileText, AlertTriangle, CheckCircle2, Scale } from 'lucide-react';

function Step({ n, title, desc }: { n: number; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-8 h-8 rounded-full bg-[rgba(240,152,49,0.15)] border border-[rgba(240,152,49,0.3)] flex items-center justify-center shrink-0 text-sm font-bold text-[#F09831]">{n}</div>
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="text-sm text-muted mt-0.5">{desc}</p>
      </div>
    </div>
  );
}

function InfoRow({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 py-3 border-b border-border-card last:border-0">
      <span className="text-xs text-muted w-40 shrink-0">{label}</span>
      {href
        ? <a href={href} className="text-sm font-medium text-[#8BA1FF] hover:underline break-all">{value}</a>
        : <span className="text-sm font-medium text-foreground">{value}</span>}
    </div>
  );
}

const troubleshootItems = [
  {
    icon: Smartphone,
    title: "Migrating to Attijari Up",
    color: "#8BA1FF",
    steps: [
      "Download Attijari Up from the App Store or Google Play.",
      "Log in with your existing Attijari Real Time credentials.",
      "Enter the OTP sent to your registered phone/email.",
      "Create a new secure password (min. 10 chars, uppercase + lowercase + special symbol).",
      "Enable biometrics via Administration > Settings.",
    ],
    note: "Locked out after 5 attempts? Call 71 111 345."
  },
  {
    icon: FileText,
    title: "Online Loan & DIGIGO Signature",
    color: "#F09831",
    steps: [
      "Start your loan application on Attijari Up or attijaribank.com.tn.",
      "Scan and upload your CIN (National ID) and income proof via smartphone.",
      "Complete the mandatory DIGIGO video call for identity verification.",
      "Sign your credit contract electronically once verified.",
      "Track your request at 'Suivre ma demande' on the portal.",
    ],
    note: "Need help? Email contact.creditconso@attijaribank.com.tn"
  },
];

export default function SupportPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggle = (i: number) => setOpenFaq(openFaq === i ? null : i);

  return (
    <div className="flex flex-col gap-10 w-full animate-in fade-in zoom-in-95 duration-500">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight mb-1">Support</h2>
        <p className="text-sm text-muted">Emergency card services, technical troubleshooting, and complaint resolution.</p>
      </div>

      {/* Emergency Red Zone */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <ShieldAlert className="w-5 h-5 text-red-500" />
          <h3 className="text-base font-semibold text-red-500">Emergency Services</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Block Card */}
          <div className="bg-card border border-red-500/30 rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Lost or Stolen Card</p>
                <p className="text-xs text-muted">Immediate opposition procedure</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Step n={1} title="Block via Attijari Up" desc="Open the app → Cards → Block Card instantly." />
              <Step n={2} title="Call the CRC" desc="During hours: 71 111 300. International: Visa/Mastercard global lines." />
              <Step n={3} title="File a Police Report" desc="Required for stolen cards. Bring report to nearest branch to confirm opposition." />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <a href="tel:71111300" className="flex-1 text-center bg-red-500/10 border border-red-500/30 text-red-400 py-2 px-4 rounded-xl text-sm font-semibold hover:bg-red-500/20 transition-colors">
                Call 71 111 300
              </a>
            </div>
          </div>

          {/* Stolen Checkbook */}
          <div className="bg-card border border-[rgba(240,152,49,0.3)] rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[rgba(240,152,49,0.12)] flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-[#F09831]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Stolen Checkbook</p>
                <p className="text-xs text-muted">Immediate opposition required</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Step n={1} title="Contact National Center for Stolen Checks" desc="Report immediately to prevent fraudulent use." />
              <Step n={2} title="Notify your Home Branch" desc="Call or visit your branch to place a formal opposition." />
              <Step n={3} title="Formal Branch Opposition" desc="Complete the opposition form at your branch in person." />
            </div>
            <a href="tel:71111300" className="mt-2 text-center bg-[rgba(240,152,49,0.1)] border border-[rgba(240,152,49,0.3)] text-[#F09831] py-2 px-4 rounded-xl text-sm font-semibold hover:bg-[rgba(240,152,49,0.2)] transition-colors">
              Call CRC 71 111 300
            </a>
          </div>
        </div>

        {/* Unauthorized Transaction */}
        <div className="bg-card border border-border-card rounded-2xl p-5 mt-4 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground mb-1">Unauthorized Transaction</p>
            <p className="text-sm text-muted">Submit a query via the "Monétique" section in the CRC portal, or call <strong className="text-foreground">71 111 300</strong>. A formal written complaint is required for dispute resolution. Email: <a href="mailto:relation.client@attijaribank.com.tn" className="text-[#8BA1FF] hover:underline">relation.client@attijaribank.com.tn</a></p>
          </div>
        </div>
      </section>

      {/* Technical Troubleshooting */}
      <section>
        <h3 className="text-base font-semibold mb-4">Technical Troubleshooting</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {troubleshootItems.map(({ icon: Icon, title, color, steps, note }) => (
            <div key={title} className="bg-card border border-border-card rounded-2xl p-6 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <p className="text-sm font-semibold text-foreground">{title}</p>
              </div>
              <ol className="flex flex-col gap-2">
                {steps.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color }} />
                    {s}
                  </li>
                ))}
              </ol>
              <p className="text-xs text-muted bg-background/50 rounded-lg px-3 py-2 border border-border-card">{note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Complaints & Mediation */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Scale className="w-5 h-5 text-[#8BA1FF]" />
          <h3 className="text-base font-semibold">Complaints & Mediation</h3>
        </div>

        {/* 3-Tier Process */}
        <div className="bg-card border border-border-card rounded-2xl p-6 mb-4">
          <p className="text-xs font-semibold text-[#8BA1FF] uppercase tracking-widest mb-5">Three-Tier Resolution Process</p>
          <div className="flex flex-col md:flex-row gap-0">
            {[
              { n: 1, tier: "Tier 1 · Proximity", title: "Visit your Branch", desc: "Speak to your dedicated account manager. Most issues resolved here." },
              { n: 2, tier: "Tier 2 · CRC Review", title: "Escalate to CRC", desc: "Call 71 111 300 or email relation.client@attijaribank.com.tn. Bank commits to 1-day acknowledgment and 15-day final resolution." },
              { n: 3, tier: "Tier 3 · Mediator", title: "Independent Mediation", desc: "Free, impartial mediation by an independent Banking Mediator. Response within 2 months based on banking law and equity." },
            ].map(({ n, tier, title, desc }, i, arr) => (
              <div key={n} className="flex flex-col md:flex-row items-start md:items-stretch flex-1">
                <div className="flex flex-col flex-1 p-4">
                  <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-2">{tier}</p>
                  <p className="text-sm font-semibold text-foreground mb-1">{title}</p>
                  <p className="text-xs text-muted leading-relaxed">{desc}</p>
                </div>
                {i < arr.length - 1 && (
                  <div className="hidden md:flex items-center justify-center px-2">
                    <div className="w-6 h-6 rounded-full bg-[rgba(139,161,255,0.15)] border border-[rgba(139,161,255,0.3)] flex items-center justify-center text-[#8BA1FF] text-xs font-bold">→</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Mediator Contact */}
        <div className="bg-card border border-[rgba(139,161,255,0.3)] rounded-2xl p-6">
          <p className="text-xs font-semibold text-[#8BA1FF] uppercase tracking-widest mb-4">Independent Banking Mediator</p>
          <div className="flex flex-col gap-0">
            <InfoRow label="Mediator" value="Mr. Zoubeir Ben Jemaa" />
            <InfoRow label="Address" value="9/2 rue Ismail HATTAB – 2080 Ariana Supérieur" />
            <InfoRow label="Telephone" value="+216 98 270 046" href="tel:+21698270046" />
            <InfoRow label="Email" value="zoubeirbenjemaa@gmail.com" href="mailto:zoubeirbenjemaa@gmail.com" />
          </div>
          <p className="text-xs text-muted mt-4 bg-background/50 rounded-lg px-3 py-2 border border-border-card">
            ℹ️ Independent mediation is free of charge. The mediator provides a response within 2 months of receiving the complete file, based on banking law and equity principles.
          </p>
        </div>
      </section>

      {/* Quick Contacts Summary */}
      <section>
        <h3 className="text-base font-semibold mb-4">Quick Contact Reference</h3>
        <div className="bg-card border border-border-card rounded-2xl overflow-hidden">
          {[
            { label: "General CRC Hotline", value: "71 111 300", href: "tel:71111300" },
            { label: "DIMA TOUNSI (Diaspora)", value: "71 111 333", href: "tel:71111333" },
            { label: "DIMA TOUNSI WhatsApp", value: "+216 31 399 155", href: "https://wa.me/+21631399155" },
            { label: "Attijari Up Tech Support", value: "71 111 345", href: "tel:71111345" },
            { label: "HQ Direct Line", value: "+216 70 012 000", href: "tel:+21670012000" },
          ].map(({ label, value, href }) => (
            <div key={label} className="flex items-center justify-between px-6 py-4 border-b border-border-card last:border-0 hover:bg-background/30 transition-colors">
              <span className="text-sm text-muted">{label}</span>
              <a href={href} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#F09831] hover:text-[#F09831]/80 transition-colors">{value}</a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
