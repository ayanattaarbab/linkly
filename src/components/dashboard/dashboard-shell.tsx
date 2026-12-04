"use client";

import React, { useEffect, useState } from "react";
import { DashboardSidebar } from "./sidebar";
import { DashboardHeader } from "./header";
import { CreateLinkDialog } from "./create-link-dialog";

interface DashboardShellProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    plan?: string;
  };
  children: React.ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(user);

  useEffect(() => {
    setCurrentUser(user);
  }, [user]);

  useEffect(() => {
    const handlePlanChange = (event: Event) => {
      const detail = (event as CustomEvent<{ plan?: string }>).detail;
      if (!detail?.plan) return;

      setCurrentUser((prev) => ({
        ...prev,
        plan: detail.plan,
      }));
    };

    window.addEventListener("linkly:planChanged", handlePlanChange);
    return () => window.removeEventListener("linkly:planChanged", handlePlanChange);
  }, []);

  const handleLinkCreated = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("linkly:linkCreated"));
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <DashboardSidebar
        user={currentUser}
        className="hidden lg:flex"
      />

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 flex flex-col w-64 h-dvh bg-white animate-in slide-in-from-left duration-200">
            <DashboardSidebar
              user={currentUser}
              onClose={() => setMobileSidebarOpen(false)}
              className="flex border-r-0"
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader
          user={currentUser}
          onMenuToggle={() => setMobileSidebarOpen(true)}
          onCreateLinkClick={() => setCreateDialogOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>

      {/* Global Create Link Modal */}
      <CreateLinkDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={handleLinkCreated}
      />
    </div>
  );
}
