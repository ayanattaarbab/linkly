"use client";

import React, { useEffect, useState } from "react";
import { DashboardSidebar } from "./sidebar";
import { DashboardHeader } from "./header";
import { CreateLinkDialog } from "./create-link-dialog";
import { X } from "lucide-react";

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
        onCreateLinkClick={() => setCreateDialogOpen(true)}
        className="hidden lg:flex"
      />

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 flex flex-col w-64 bg-white animate-in slide-in-from-left duration-200">
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-muted-foreground hover:text-ink rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
            <DashboardSidebar
              user={currentUser}
              onCreateLinkClick={() => {
                setMobileSidebarOpen(false);
                setCreateDialogOpen(true);
              }}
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
