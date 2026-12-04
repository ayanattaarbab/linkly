"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { signOut } from "next-auth/react";
import { User, Mail, ShieldAlert, AlertTriangle, LogOut, Github, KeyRound, ShieldCheck, Eye, EyeOff } from "lucide-react";

interface SettingsClientProps {
  user: {
    id: string;
    name?: string | null;
    email: string;
    createdAt?: string;
    authProvider?: "credentials" | "google" | "github";
  };
}

export function SettingsClient({ user }: SettingsClientProps) {
  const [name, setName] = useState(user.name || "");
  const [saving, setSaving] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 250);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse max-w-4xl">
        <div className="h-8 w-56 rounded-md bg-slate-200/80" />
        <div className="h-4 w-80 rounded-md bg-slate-200/70" />
        <div className="rounded-2xl border border-border bg-white p-6">
          <div className="h-6 w-40 rounded-md bg-slate-200/80" />
          <div className="mt-6 space-y-4">
            <div className="h-11 w-full rounded-xl bg-slate-200/80" />
            <div className="h-11 w-full rounded-xl bg-slate-200/80" />
            <div className="h-10 w-32 rounded-xl bg-slate-200/80" />
          </div>
        </div>
      </div>
    );
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await fetch("/api/user/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (res.ok) {
        toast.success("Profile updated successfully!");
      } else {
        toast.error("Failed to update profile");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation.trim().toLowerCase() !== "delete my account") {
      toast.error('Please type "delete my account" to confirm');
      return;
    }

    try {
      setDeleting(true);
      const res = await fetch("/api/user/settings", { method: "DELETE" });
      if (res.ok) {
        toast.success("Account permanently deleted");
        signOut({ callbackUrl: "/" });
      } else {
        toast.error("Failed to delete account");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setDeleting(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword) {
      toast.error("Enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }

    try {
      setChangingPassword(true);
      const res = await fetch("/api/user/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to change password.");
        return;
      }
      toast.success("Password changed successfully.");
      setPasswordModalOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl animate-in fade-in duration-200">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-black text-ink tracking-tight">
          Account Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your personal profile, authentication, and security preferences.
        </p>
      </div>

      {/* Profile Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Profile Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                Display Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                  <User className="w-4 h-4" />
                </div>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                  <Mail className="w-4 h-4" />
                </div>
                <Input
                  value={user.email}
                  disabled
                  className="pl-10 bg-canvas text-muted-foreground cursor-not-allowed"
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                Your email is used to sign in to your Linkly account.
              </p>
            </div>

            <div className="pt-2">
              <Button type="submit" variant="primary" isLoading={saving} className="font-bold">
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Security & Session Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Security & Session</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl border border-border bg-canvas flex items-center justify-center shrink-0">
                {user.authProvider === "google" ? (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" aria-label="Google">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
                    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                  </svg>
                ) : user.authProvider === "github" ? (
                  <Github className="w-5 h-5 text-ink" />
                ) : (
                  <Mail className="w-5 h-5 text-ink" />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">
                  {user.authProvider === "google"
                    ? "Signed in with Google"
                    : user.authProvider === "github"
                      ? "Signed in with GitHub"
                      : "Signed in with email and password"}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {user.email}
                </p>
              </div>
            </div>
            {user.authProvider === "credentials" && (
              <Button
                variant="outline"
                onClick={() => setPasswordModalOpen(true)}
                className="gap-2 font-bold text-xs shrink-0 self-start sm:self-auto"
              >
                <KeyRound className="w-4 h-4" /> Change Password
              </Button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <p className="text-sm font-semibold text-ink">End your session on this device</p>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-md">
                You'll be signed out of Linkly here and returned to the homepage. Your links
                and analytics stay exactly as they are, so you can sign back in any time.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="gap-2 font-bold text-xs shrink-0 self-start sm:self-auto"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone: Account Deletion */}
      <Card className="border-red-200 bg-red-50/20">
        <CardHeader>
          <CardTitle className="text-lg text-red-600 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" /> Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-muted-foreground max-w-lg">
            Permanently delete your account and all associated short links and analytical click history. This action is irreversible.
          </p>
          <Button
            variant="destructive"
            onClick={() => setDeleteModalOpen(true)}
            className="font-bold text-xs"
          >
            Delete Account Permanently
          </Button>
        </CardContent>
      </Card>

      {/* Password Change Dialog */}
      {user.authProvider === "credentials" && (
        <Dialog
          open={passwordModalOpen}
          onOpenChange={(next) => {
            if (changingPassword && !next) return;
            setPasswordModalOpen(next);
            if (!next) {
              setCurrentPassword("");
              setNewPassword("");
              setConfirmPassword("");
            }
          }}
        >
          <DialogContent className="max-w-md w-[calc(100vw-1.5rem)] sm:w-full">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" /> Change Password
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">Current password</label>
                <Input type={showPasswords ? "text" : "password"} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Enter current password" disabled={changingPassword} autoComplete="current-password" />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">New password</label>
                <Input type={showPasswords ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 8 characters" disabled={changingPassword} autoComplete="new-password" />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">Confirm new password</label>
                <Input type={showPasswords ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat new password" disabled={changingPassword} autoComplete="new-password" />
              </div>
              <button type="button" onClick={() => setShowPasswords((s) => !s)} className="text-xs font-semibold text-muted-foreground hover:text-ink flex items-center gap-1.5">
                {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showPasswords ? "Hide passwords" : "Show passwords"}
              </button>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setPasswordModalOpen(false)} disabled={changingPassword}>Cancel</Button>
              <Button variant="primary" onClick={handleChangePassword} isLoading={changingPassword}>Update Password</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Account Deletion Dialog */}
      <Dialog
        open={deleteModalOpen}
        onOpenChange={(next) => {
          if (deleting && !next) return;
          setDeleteModalOpen(next);
        }}
      >
        <DialogContent className="max-w-md w-[calc(100vw-1.5rem)] sm:w-full">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Delete Account Confirmation
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-xs text-muted-foreground">
            <p>
              To confirm deletion of your account and all active short links, please type{" "}
              <strong className="text-ink font-mono">&quot;delete my account&quot;</strong> below:
            </p>
            <Input
              value={deleteConfirmation}
              onChange={(e) => setDeleteConfirmation(e.target.value)}
              placeholder="delete my account"
              disabled={deleting}
              className="font-mono text-sm"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              isLoading={deleting}
              className="font-bold"
            >
              Confirm Deletion
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
