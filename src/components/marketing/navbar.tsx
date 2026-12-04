"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LinklyLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { siteConfig } from "@/config/site";

export function MarketingNavbar() {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	return (
		<header className="sticky top-0 z-40 w-full border-b border-border/80 bg-[rgba(244,245,239,0.82)] backdrop-blur-md supports-[backdrop-filter]:bg-[rgba(244,245,239,0.8)]">
			<div className="page-shell flex h-20 items-center justify-between gap-3 md:h-24">
				<div className="flex shrink-0 items-center">
					<LinklyLogo size="md" href="/" />
				</div>

				<nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
					{siteConfig.nav.map((item) => (
						<Link
							key={item.href}
							href={item.href}
							className="text-sm font-medium text-ink/70 hover:text-ink"
						>
							{item.label}
						</Link>
					))}
				</nav>

				<div className="hidden items-center gap-3 md:flex">
					<Button variant="ghost" asChild className="h-11 px-4 text-sm font-medium">
						<Link href="/login">Log in</Link>
					</Button>
					<Button variant="primary" asChild className="h-11 px-5 text-sm font-bold shadow-[0_8px_18px_rgba(200,241,105,0.28)]">
						<Link href="/register">Create account</Link>
					</Button>
				</div>

				<div className="flex md:hidden">
					<Button
						variant="ghost"
						size="icon"
						onClick={() => setMobileMenuOpen((value) => !value)}
						aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
						className="h-11 w-11"
					>
						{mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
					</Button>
				</div>
			</div>

			{mobileMenuOpen && (
				<div className="border-t border-border bg-white/90 md:hidden">
					<div className="page-shell py-5">
						<nav className="flex flex-col gap-3">
							{siteConfig.nav.map((item) => (
								<Link
									key={item.href}
									href={item.href}
									onClick={() => setMobileMenuOpen(false)}
									className="rounded-xl px-2 py-2 text-base font-medium text-ink/80 hover:bg-canvas-subtle hover:text-ink"
								>
									{item.label}
								</Link>
							))}
						</nav>
						<div className="mt-5 flex flex-col gap-2.5 border-t border-border pt-4">
							<Button variant="outline" asChild className="h-11 w-full justify-center">
								<Link href="/login" onClick={() => setMobileMenuOpen(false)}>
									Log in
								</Link>
							</Button>
							<Button variant="primary" asChild className="h-11 w-full justify-center font-bold">
								<Link href="/register" onClick={() => setMobileMenuOpen(false)}>
									Create account
								</Link>
							</Button>
						</div>
					</div>
				</div>
			)}
		</header>
	);
}
