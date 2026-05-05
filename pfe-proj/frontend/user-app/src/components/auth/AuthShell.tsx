"use client";

import React from "react";
import { usePathname } from "next/navigation";
import AuthGuard from "./AuthGuard";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import ChatBubble from "@/components/chat/ChatBubble";

export default function AuthShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublicPage = pathname === "/login" || pathname === "/welcome";

  return (
    <AuthGuard>
      {isPublicPage ? (
        children
      ) : (
        <>
          {/* Ambient animated background */}
          <div className="ambient-bg">
            <div className="ambient-orb ambient-orb-1" />
            <div className="ambient-orb ambient-orb-2" />
            <div className="ambient-orb ambient-orb-3" />
          </div>

          <div className="flex flex-col md:flex-row min-h-screen relative z-10">
            <Sidebar />
            <main className="flex-1 flex flex-col p-4 md:p-8 h-screen overflow-y-auto">
              <Header />
              <div className="page-transition" key={pathname}>
                {children}
              </div>
            </main>
          </div>
          <ChatBubble />
        </>
      )}
    </AuthGuard>
  );
}
