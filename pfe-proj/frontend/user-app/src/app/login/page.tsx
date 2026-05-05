"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { NumericKeypadPassword } from "@/components/auth/NumericKeypadPassword";

export default function LoginPage() {
  const [authenticator, setAuthenticator] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(authenticator, password);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-wrapper">
      {/* Animated background */}
      <div className="login-bg-animation">
        <div className="login-orb login-orb-1" />
        <div className="login-orb login-orb-2" />
        <div className="login-orb login-orb-3" />
        <div className="login-particles" />
        <div className="login-grid-overlay" />
      </div>

      {/* Login card */}
      <div className="login-card">
        {/* Decorative top accent */}
        <div className="login-card-accent" />

        <div className="flex justify-center mb-5 relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="login-logo-glow" />
          <img src="/attijari-logo.png" alt="Attijari Bank" className="h-14 w-auto object-contain relative z-10" />
        </div>

        <h1 className="text-2xl font-bold text-foreground mb-1 text-center tracking-tight">
          Attijari Bank
        </h1>
        <p className="text-muted text-sm mb-6 text-center">
          Sign in to your account
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-muted mb-1.5">
              Authenticator (number)
            </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={authenticator}
              onChange={(e) => setAuthenticator(e.target.value)}
              required
              className="login-input"
              placeholder="e.g. 1001"
            />
          </div>
          <div>
            <NumericKeypadPassword
              value={password}
              onChange={setPassword}
              label="Mot de passe :"
              required
            />
          </div>
          {error ? (
            <div className="login-error">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <span>{error}</span>
            </div>
          ) : null}
          <button
            type="submit"
            disabled={loading}
            className="login-submit-btn"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="login-spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                Signing in...
              </span>
            ) : "Sign in"}
          </button>
        </form>

        <p className="text-center text-muted text-xs mt-6 opacity-60">
          Secured by Attijari Bank &bull; Client Portal
        </p>
      </div>

      <style jsx>{`
        .login-page-wrapper {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          position: relative;
          overflow: hidden;
          background: #050507;
        }

        .login-bg-animation {
          position: fixed;
          inset: 0;
          z-index: 0;
          overflow: hidden;
        }

        .login-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.4;
          animation: orbFloat 12s ease-in-out infinite;
        }

        .login-orb-1 {
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, #F09831 0%, transparent 70%);
          top: -10%;
          right: -5%;
          animation-duration: 16s;
        }

        .login-orb-2 {
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, #D97706 0%, transparent 70%);
          bottom: -15%;
          left: -5%;
          animation-duration: 20s;
          animation-delay: -7s;
        }

        .login-orb-3 {
          width: 250px;
          height: 250px;
          background: radial-gradient(circle, #F59E0B 0%, transparent 70%);
          top: 40%;
          left: 60%;
          transform: translate(-50%, -50%);
          animation-duration: 12s;
          animation-delay: -4s;
          opacity: 0.12;
        }

        .login-particles {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(circle, rgba(240, 152, 49, 0.15) 1px, transparent 1px);
          background-size: 40px 40px;
          animation: particleDrift 30s linear infinite;
          opacity: 0.4;
        }

        @keyframes particleDrift {
          from { transform: translate(0, 0); }
          to { transform: translate(-40px, -40px); }
        }

        .login-grid-overlay {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(240, 152, 49, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(240, 152, 49, 0.03) 1px, transparent 1px);
          background-size: 60px 60px;
          mask-image: radial-gradient(ellipse at center, black 30%, transparent 75%);
        }

        @keyframes orbFloat {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(30px, -40px) scale(1.05); }
          50% { transform: translate(-20px, 20px) scale(0.95); }
          75% { transform: translate(15px, 35px) scale(1.02); }
        }

        .login-card {
          width: 100%;
          max-width: 420px;
          background: rgba(20, 20, 25, 0.85);
          backdrop-filter: blur(40px) saturate(1.5);
          -webkit-backdrop-filter: blur(40px) saturate(1.5);
          border: 1px solid rgba(240, 152, 49, 0.15);
          border-radius: 24px;
          padding: 2.5rem 2rem 2rem;
          position: relative;
          z-index: 10;
          box-shadow:
            0 0 0 1px rgba(255, 255, 255, 0.03),
            0 25px 50px -12px rgba(0, 0, 0, 0.6),
            0 0 80px -20px rgba(240, 152, 49, 0.12);
          animation: cardEntry 0.7s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes cardEntry {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .login-card-accent {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 60%;
          height: 3px;
          background: linear-gradient(90deg, transparent, #F09831, transparent);
          border-radius: 0 0 4px 4px;
        }

        .login-logo-glow {
          position: absolute;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(240, 152, 49, 0.25) 0%, transparent 70%);
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation: logoGlowPulse 3s ease-in-out infinite;
        }

        @keyframes logoGlowPulse {
          0%, 100% { opacity: 0.5; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 0.8; transform: translate(-50%, -50%) scale(1.2); }
        }

        .login-input {
          width: 100%;
          background: rgba(11, 11, 14, 0.6);
          border: 1px solid rgba(240, 152, 49, 0.12);
          border-radius: 12px;
          padding: 12px 16px;
          color: #fff;
          font-size: 0.875rem;
          outline: none;
          transition: border-color 0.3s, box-shadow 0.3s;
        }

        .login-input:focus {
          border-color: rgba(240, 152, 49, 0.5);
          box-shadow: 0 0 0 3px rgba(240, 152, 49, 0.08);
        }

        .login-input::placeholder {
          color: #555;
        }

        .login-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 12px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          color: #EF4444;
          font-size: 0.8125rem;
          animation: shakeError 0.4s ease-in-out;
        }

        @keyframes shakeError {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          50% { transform: translateX(6px); }
          75% { transform: translateX(-3px); }
        }

        .login-submit-btn {
          width: 100%;
          background: linear-gradient(135deg, #F09831, #D97706);
          color: #0B0B0E;
          border: none;
          border-radius: 12px;
          padding: 13px 16px;
          font-weight: 700;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.3s;
          position: relative;
          overflow: hidden;
        }

        .login-submit-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, #F3B05F, #F09831);
          box-shadow: 0 4px 20px rgba(240, 152, 49, 0.35);
          transform: translateY(-1px);
        }

        .login-submit-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .login-submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .login-spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
