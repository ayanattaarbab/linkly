import React from "react";
import { Badge } from "@/components/ui/badge";
import { ClipboardPaste, SlidersHorizontal, Share2 } from "lucide-react";

const steps = [
	{
		//01
		step: "01",
		title: "Paste your destination URL",
		description:
			"Drop in any long link you want to shorten — from a blog post, product page, campaign, or internal resource.",
		icon: ClipboardPaste,
	},
	{
		//02
		step: "02",
		title: "Create your short link",
		description:
			"Choose a custom alias, add a title if needed, and manage the link from your dashboard with simple controls.",
		icon: SlidersHorizontal,
	},
	{
		//03
		step: "03",
		title: "Share and track results",
		description:
			"Send the link anywhere and monitor clicks, trends, and performance from one place as your audience engages.",
		icon: Share2,
	},
];

export function HowItWorks() {
	return (
		<section
			id="how-it-works"
			className="py-24 bg-canvas-subtle border-y border-border"
		>
			<div className="container max-w-6xl mx-auto px-4 sm:px-6">
				<div className="text-center max-w-3xl mx-auto mb-16">
					<Badge
						variant="secondary"
						className="mb-3 uppercase tracking-wider text-[11px]"
					>
						Simple 3-Step Workflow
					</Badge>
					<h2 className="font-display text-3xl sm:text-5xl font-black text-ink tracking-tight mb-4">
						How Linkly works.
					</h2>
					<p className="text-muted-foreground text-base sm:text-lg">
						Turn long URLs into clean, trackable links in minutes — without the
						clutter.
					</p>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
					{steps.map((item) => {
						const Icon = item.icon;
						return (
							<div
								key={item.step}
								className="relative bg-white rounded-3xl border border-border p-8 shadow-sm flex flex-col justify-between"
							>
								<div>
									<div className="flex items-center justify-between mb-8">
										<span className="font-display text-3xl font-black text-lime-dark">
											{item.step}
										</span>
										<div className="w-12 h-12 rounded-2xl bg-canvas flex items-center justify-center text-ink">
											<Icon className="w-6 h-6" />
										</div>
									</div>
									<h3 className="font-display text-xl font-bold text-ink mb-3">
										{item.title}
									</h3>
									<p className="text-sm text-muted-foreground leading-relaxed">
										{item.description}
									</p>
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
