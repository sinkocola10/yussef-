"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowRightLeft, CreditCard, PiggyBank, ArrowRight } from "lucide-react";

export default function WelcomePage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  // If already logged in, go to dashboard
  React.useEffect(() => {
    if (isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, router]);

  const features = [
    {
      icon: ArrowRightLeft,
      title: "Easy Transfers",
      desc: "Send money instantly to any account with just a few taps.",
    },
    {
      icon: CreditCard,
      title: "Card Management",
      desc: "Control your cards, track spending, and manage limits in real-time.",
    },
    {
      icon: PiggyBank,
      title: "Smart Savings",
      desc: "Set savings goals and watch your money grow automatically.",
    },
  ];

  return (
    <div className="welcome-wrapper">
      {/* Animated background */}
      <div className="welcome-bg">
        <div className="welcome-orb welcome-orb-1" />
        <div className="welcome-orb welcome-orb-2" />
        <div className="welcome-orb welcome-orb-3" />
        <div className="welcome-grid" />
      </div>

      <div className="welcome-content">
        {/* Logo + Hero */}
        <div className="welcome-hero">
          <div className="welcome-logo-wrap">
            <div className="welcome-logo-glow" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/attijari-logo.png" alt="Attijari Bank" className="welcome-logo" />
          </div>
          <h1 className="welcome-title">
            Welcome to<br />
            <span className="welcome-title-highlight">Attijari Bank</span>
          </h1>
          <p className="welcome-subtitle">
            Your finances, simplified. Manage your accounts, transfers, and savings — all in one place.
          </p>
        </div>

        {/* Feature cards */}
        <div className="welcome-features">
          {features.map((f, i) => (
            <div key={i} className="welcome-feature-card" style={{ animationDelay: `${0.15 + i * 0.1}s` }}>
              <div className="welcome-feature-icon">
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="welcome-feature-title">{f.title}</h3>
              <p className="welcome-feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={() => router.push("/login")}
          className="welcome-cta"
        >
          <span>Sign In</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      <style jsx>{`
        .welcome-wrapper {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 1rem;
          position: relative;
          overflow: hidden;
          background: #050507;
        }

        .welcome-bg {
          position: fixed;
          inset: 0;
          z-index: 0;
          overflow: hidden;
        }

        .welcome-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.35;
          animation: wFloat 20s ease-in-out infinite;
        }
        .welcome-orb-1 {
          width: 600px; height: 600px;
          background: radial-gradient(circle, #F09831 0%, transparent 70%);
          top: -15%; left: -10%;
          animation-duration: 24s;
        }
        .welcome-orb-2 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, #D97706 0%, transparent 70%);
          bottom: -20%; right: -10%;
          animation-duration: 28s;
          animation-delay: -8s;
        }
        .welcome-orb-3 {
          width: 300px; height: 300px;
          background: radial-gradient(circle, #F59E0B 0%, transparent 70%);
          top: 40%; left: 60%;
          animation-duration: 14s;
          animation-delay: -4s;
          opacity: 0.12;
        }

        .welcome-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(240, 152, 49, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(240, 152, 49, 0.04) 1px, transparent 1px);
          background-size: 60px 60px;
          mask-image: radial-gradient(ellipse at center, black 20%, transparent 70%);
        }

        @keyframes wFloat {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(40px, -50px) scale(1.05); }
          66% { transform: translate(-30px, 30px) scale(0.95); }
        }

        .welcome-content {
          position: relative;
          z-index: 10;
          max-width: 800px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2.5rem;
          animation: contentEntry 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes contentEntry {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .welcome-hero {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .welcome-logo-wrap {
          position: relative;
          margin-bottom: 0.5rem;
        }

        .welcome-logo-glow {
          position: absolute;
          width: 120px; height: 120px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(240, 152, 49, 0.3) 0%, transparent 70%);
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          animation: glowPulse 3s ease-in-out infinite;
        }

        @keyframes glowPulse {
          0%, 100% { opacity: 0.5; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 0.9; transform: translate(-50%, -50%) scale(1.3); }
        }

        .welcome-logo {
          height: 72px;
          width: auto;
          object-fit: contain;
          position: relative;
          z-index: 1;
        }

        .welcome-title {
          font-size: 2.5rem;
          font-weight: 800;
          color: #fff;
          letter-spacing: -0.03em;
          line-height: 1.15;
        }

        .welcome-title-highlight {
          background: linear-gradient(135deg, #F09831, #F3B05F);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .welcome-subtitle {
          font-size: 1.1rem;
          color: #8A8B95;
          max-width: 440px;
          line-height: 1.6;
        }

        .welcome-features {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          width: 100%;
        }

        @media (max-width: 640px) {
          .welcome-features {
            grid-template-columns: 1fr;
          }
          .welcome-title {
            font-size: 1.75rem;
          }
        }

        .welcome-feature-card {
          background: rgba(20, 20, 25, 0.75);
          backdrop-filter: blur(30px);
          border: 1px solid rgba(240, 152, 49, 0.1);
          border-radius: 20px;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          animation: cardPop 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
          transition: transform 0.25s, box-shadow 0.25s;
        }

        .welcome-feature-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(240, 152, 49, 0.1);
        }

        @keyframes cardPop {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .welcome-feature-icon {
          width: 44px; height: 44px;
          border-radius: 12px;
          background: rgba(240, 152, 49, 0.12);
          color: #F09831;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .welcome-feature-title {
          font-size: 1rem;
          font-weight: 700;
          color: #fff;
        }

        .welcome-feature-desc {
          font-size: 0.8125rem;
          color: #8A8B95;
          line-height: 1.55;
        }

        .welcome-cta {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 14px 40px;
          background: linear-gradient(135deg, #F09831, #D97706);
          color: #0B0B0E;
          border: none;
          border-radius: 14px;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s;
          animation: ctaEntry 0.9s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        @keyframes ctaEntry {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .welcome-cta:hover {
          background: linear-gradient(135deg, #F3B05F, #F09831);
          box-shadow: 0 6px 30px rgba(240, 152, 49, 0.4);
          transform: translateY(-2px);
        }

        .welcome-cta:active {
          transform: translateY(0);
        }
      `}</style>
    </div>
  );
}
