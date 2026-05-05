"use client";

import React, { useState } from 'react';
import { Phone, Mail, MessageCircle, MapPin, Clock, ChevronDown, ChevronUp, ExternalLink, Facebook, Linkedin, Youtube, Twitter } from 'lucide-react';

const faqs = [
  {
    category: "Account & Online Access",
    items: [
      { q: "How do I open an account 100% online?", a: "You can open a Webank account (We Start or We Trust) fully online via the Attijari Up app or the Webank portal. You will need your National ID (CIN), a selfie, and proof of address. The process takes under 10 minutes. Specialized advisors are also available on Saturday afternoons." },
      { q: "How do I migrate from Attijari Real Time to Attijari Up?", a: "Use your existing Real Time credentials to log in to Attijari Up. You will receive a one-time password (OTP) via SMS or email to your registered number. You will also be required to create a new password (minimum 10 characters, with uppercase, lowercase, and special symbols). After login, activate biometrics via Administration > Settings." },
      { q: "My account is locked after failed login attempts. What do I do?", a: "After 5 failed attempts your account is blocked. Call the dedicated technical support line at 71 111 345 (Monday–Friday 08:00–18:00, Saturday 08:00–13:00) to unlock your access. Do not attempt further logins." },
      { q: "How does the Webank Technological Card work for online payments?", a: "The Webank Technological Card is a virtual card designed for international online payments (AWS, Google, Netflix, Meta Ads, Google Ads, etc.). It is linked to your Webank account and can be managed directly from the Attijari Up app. The We Trust plan includes additional insurance coverage." },
    ]
  },
  {
    category: "Transfers & Payments",
    items: [
      { q: "How do I send money internationally?", a: "International transfers can be initiated via the Attijari Up app or at any branch. For Tunisians Abroad (TRE), the DIMA TOUNSI team provides specialized cross-border assistance via hotline 71 111 333 or WhatsApp +216 31 399 155." },
      { q: "How do I use Flouci for transfers?", a: "Flouci is a fintech superapp backed by Attijari Bank. You can make wallet-to-wallet transfers using a phone number, and QR code payments. For support, use the Flouci app's built-in help center, which is backed by Attijari's financial infrastructure." },
      { q: "What is the process for online consumer credit (DIGIGO)?", a: "Attijari Bank offers 100% online consumer credit. You scan your CIN and income proof via smartphone, then complete a mandatory video call for identity verification (DIGIGO electronic signature). Track your request via the 'Suivre ma demande' portal. For assistance: contact.creditconso@attijaribank.com.tn" },
    ]
  },
  {
    category: "Appointments & Branches",
    items: [
      { q: "How do I book an appointment online?", a: "Log in and navigate to the Appointment section from the main menu. Select your preferred branch, service, and available time slot. You will receive a confirmation. To reschedule or cancel, visit the same section." },
      { q: "What are Libre-Service Bancaire (LSB) spaces?", a: "LSB spaces are secure 24/7 automated zones offering services beyond cash: real-time cash and check deposits, instant currency exchange, account statement printing, and RIB acquisition. Use the branch locator below to find your nearest LSB." },
      { q: "What are branch opening hours?", a: "During standard (double session) periods: Monday–Friday 08:00–18:00, Saturday 08:00–13:00. During summer and Ramadan (single session): Monday–Friday 08:00–15:00, Saturday 08:00–13:00." },
    ]
  },
];

const branches = [
  { name: "Agence Mutuelleville", address: "Angle 63 Avenue Jugurtha, 1082 Tunis", phone: "70 641 610", type: "Branch" },
  { name: "Agence Montplaisir", address: "Immeuble Aziz, Rue 8368, 1073 Tunis", phone: "70 641 210", type: "Branch" },
  { name: "Agence Ezzouhour", address: "20 Bis Rue 4001, Cité Ezzouhour II", phone: "70 641 280", type: "Branch" },
  { name: "Agence El Mechtel", address: "10 Avenue Ouled Hafouz, 1006 Tunis", phone: "70 640 700", type: "Branch" },
  { name: "LSB El Manar", address: "16 Avenue Abdelaziz Al Saoud, 2092", phone: "24/7 Automated", type: "LSB" },
  { name: "LSB Ennasr", address: "39 Bis Avenue Hédi Nouira, 2037", phone: "24/7 Automated", type: "LSB" },
  { name: "Agence Tataouine", address: "21 Avenue Farhat Hached, 3200", phone: "70 640 170", type: "Branch" },
  { name: "Agence Sousse Menchia", address: "Avenue 14 Janvier, Hammam Sousse", phone: "70 641 930", type: "Branch" },
  { name: "Agence Sfax El Jadida", address: "17, Avenue 14 Janvier 2011, Sfax", phone: "Contact Branch", type: "Branch" },
  { name: "Agence Bardo", address: "131, Boulevard 20 Mars, Le Bardo", phone: "Contact Branch", type: "Branch" },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border-card rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 text-left bg-card hover:bg-card/80 transition-colors gap-4"
      >
        <span className="text-sm font-medium text-foreground">{q}</span>
        {open ? <ChevronUp className="w-4 h-4 text-muted shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted shrink-0" />}
      </button>
      {open && (
        <div className="px-4 pb-4 pt-2 text-sm text-muted leading-relaxed bg-card border-t border-border-card">
          {a}
        </div>
      )}
    </div>
  );
}

export default function GetHelpPage() {
  const [branchFilter, setBranchFilter] = useState<'All' | 'Branch' | 'LSB'>('All');

  const filteredBranches = branchFilter === 'All' ? branches : branches.filter(b => b.type === branchFilter);

  return (
    <div className="flex flex-col gap-10 w-full animate-in fade-in zoom-in-95 duration-500">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight mb-1">Get Help</h2>
        <p className="text-sm text-muted">Find answers, contact our team, or locate your nearest branch.</p>
      </div>

      {/* Primary Contact Dashboard */}
      <section>
        <h3 className="text-base font-semibold mb-4 text-foreground">Contact Us</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Main Hotline */}
          <div className="bg-card border border-border-card rounded-2xl p-5 flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-[rgba(240,152,49,0.15)] flex items-center justify-center">
              <Phone className="w-5 h-5 text-[#F09831]" />
            </div>
            <div>
              <p className="text-xs text-muted mb-1">Customer Relations Center</p>
              <p className="text-lg font-bold text-foreground">71 111 300</p>
              <p className="text-xs text-muted mt-1">Mon–Fri 08:00–18:00 · Sat 08:00–13:00</p>
            </div>
          </div>
          {/* DIMA TOUNSI WhatsApp */}
          <div className="bg-card border border-border-card rounded-2xl p-5 flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-[rgba(37,211,102,0.15)] flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-[#25d366]" />
            </div>
            <div>
              <p className="text-xs text-muted mb-1">DIMA TOUNSI · WhatsApp (TRE)</p>
              <a href="https://wa.me/+21631399155" target="_blank" rel="noopener noreferrer" className="text-lg font-bold text-foreground hover:text-[#25d366] transition-colors flex items-center gap-1">
                +216 31 399 155 <ExternalLink className="w-3 h-3" />
              </a>
              <p className="text-xs text-muted mt-1">Specialized diaspora support</p>
            </div>
          </div>
          {/* Technical Support */}
          <div className="bg-card border border-border-card rounded-2xl p-5 flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-[rgba(139,161,255,0.15)] flex items-center justify-center">
              <Phone className="w-5 h-5 text-[#8BA1FF]" />
            </div>
            <div>
              <p className="text-xs text-muted mb-1">Attijari Up Technical Support</p>
              <p className="text-lg font-bold text-foreground">71 111 345</p>
              <p className="text-xs text-muted mt-1">App login issues &amp; lockouts</p>
            </div>
          </div>
          {/* Email */}
          <div className="bg-card border border-border-card rounded-2xl p-5 flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-[rgba(240,152,49,0.1)] flex items-center justify-center">
              <Mail className="w-5 h-5 text-[#F09831]" />
            </div>
            <div>
              <p className="text-xs text-muted mb-1">General Email Support</p>
              <a href="mailto:relation.client@attijaribank.com.tn" className="text-sm font-semibold text-foreground hover:text-[#F09831] transition-colors break-all">
                relation.client@<br />attijaribank.com.tn
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Hours Table */}
      <section>
        <h3 className="text-base font-semibold mb-4">Support Hours</h3>
        <div className="bg-card border border-border-card rounded-2xl overflow-hidden">
          <div className="grid grid-cols-3 bg-background/50 text-xs font-semibold text-muted uppercase px-6 py-3 border-b border-border-card">
            <span>Period</span><span className="text-center">Mon–Fri</span><span className="text-center">Saturday</span>
          </div>
          {[
            { period: "Standard (Double Session)", weekday: "08:00 – 18:00", saturday: "08:00 – 13:00" },
            { period: "Summer (Single Session)", weekday: "08:00 – 15:00", saturday: "08:00 – 13:00" },
            { period: "Ramadan (Single Session)", weekday: "08:00 – 15:00", saturday: "08:00 – 13:00" },
          ].map((row, i) => (
            <div key={i} className="grid grid-cols-3 px-6 py-4 text-sm border-b border-border-card last:border-0 hover:bg-background/30 transition-colors">
              <span className="font-medium text-foreground">{row.period}</span>
              <span className="text-center text-muted">{row.weekday}</span>
              <span className="text-center text-muted">{row.saturday}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section>
        <h3 className="text-base font-semibold mb-4">Frequently Asked Questions</h3>
        <div className="flex flex-col gap-6">
          {faqs.map((section) => (
            <div key={section.category}>
              <p className="text-xs font-semibold text-[#F09831] uppercase tracking-widest mb-3">{section.category}</p>
              <div className="flex flex-col gap-2">
                {section.items.map((item) => (
                  <FaqItem key={item.q} q={item.q} a={item.a} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Branch & LSB Locator */}
      <section>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h3 className="text-base font-semibold">Branch &amp; LSB Directory</h3>
          <div className="flex gap-2">
            {(['All', 'Branch', 'LSB'] as const).map(f => (
              <button key={f} onClick={() => setBranchFilter(f)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${branchFilter === f ? 'bg-[#F09831] text-[#0B0B0E]' : 'bg-card border border-border-card text-muted hover:text-foreground'}`}>
                {f === 'LSB' ? '24/7 LSB' : f}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredBranches.map((b) => (
            <div key={b.name} className="bg-card border border-border-card rounded-xl p-4 flex items-start gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${b.type === 'LSB' ? 'bg-[rgba(37,211,102,0.15)]' : 'bg-[rgba(240,152,49,0.12)]'}`}>
                <MapPin className={`w-4 h-4 ${b.type === 'LSB' ? 'text-[#25d366]' : 'text-[#F09831]'}`} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-foreground">{b.name}</p>
                  {b.type === 'LSB' && <span className="text-[10px] bg-[rgba(37,211,102,0.15)] text-[#25d366] px-2 py-0.5 rounded-full font-semibold">24/7</span>}
                </div>
                <p className="text-xs text-muted mt-0.5">{b.address}</p>
                <p className="text-xs text-[#8BA1FF] mt-1">{b.phone}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Social Media */}
      <section>
        <h3 className="text-base font-semibold mb-4">Follow Us</h3>
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Facebook', color: '#1877F2', href: 'https://www.facebook.com/AttijariBank.Tunisie', Icon: Facebook },
            { label: 'Twitter / X', color: '#1DA1F2', href: 'https://twitter.com/AttijariBank_TN', Icon: Twitter },
            { label: 'LinkedIn', color: '#0A66C2', href: 'https://www.linkedin.com/company/attijari-bank', Icon: Linkedin },
            { label: 'YouTube', color: '#FF0000', href: 'https://www.youtube.com/@AttijariBank', Icon: Youtube },
          ].map(({ label, color, href, Icon }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 bg-card border border-border-card rounded-xl px-4 py-3 text-sm font-medium text-muted hover:text-foreground transition-colors">
              <Icon className="w-4 h-4" style={{ color }} />
              {label}
            </a>
          ))}
        </div>
      </section>

      {/* Email Directory */}
      <section>
        <h3 className="text-base font-semibold mb-4">Email Directory</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { dept: "Retail Customer Relations", email: "relation.client@attijaribank.com.tn" },
            { dept: "Tunisians Abroad (TRE)", email: "DIMA.TOUNSI@attijaribank.com.tn" },
            { dept: "Technical App Support", email: "contact@attijariup.com.tn" },
            { dept: "Online Consumer Credit", email: "contact.creditconso@attijaribank.com.tn" },
            { dept: "General Corporate / HQ", email: "courrier@attijaribank.com.tn" },
          ].map(({ dept, email }) => (
            <div key={email} className="bg-card border border-border-card rounded-xl px-4 py-3 flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#F09831] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-muted">{dept}</p>
                <a href={`mailto:${email}`} className="text-sm font-medium text-foreground hover:text-[#F09831] transition-colors break-all">{email}</a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HQ Address */}
      <section className="bg-card border border-border-card rounded-2xl p-6 flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-[rgba(240,152,49,0.12)] flex items-center justify-center shrink-0">
          <MapPin className="w-5 h-5 text-[#F09831]" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground mb-1">Headquarters</p>
          <p className="text-sm text-muted leading-relaxed">24, rue Hédi Karray, Centre Urbain Nord – 1080 Tunis, Tunisia</p>
          <p className="text-sm text-[#8BA1FF] mt-1">+216 70 012 000</p>
        </div>
      </section>
    </div>
  );
}
