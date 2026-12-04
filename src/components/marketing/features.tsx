import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  Link2,
  Sparkles,
  BarChart3,
  QrCode,
  Layers,
  UploadCloud,
  Clock,
  ShieldCheck,
  Zap,
} from "lucide-react";

const features = [
	{
		icon: Link2,
		title: "Instant URL shortening",
		description:
			"Turn long links into clean, memorable URLs in seconds for social posts, email campaigns, and everyday sharing.",
		pro: false,
	},
	{
		icon: Sparkles,
		title: "Custom slugs",
		description:
			"Create a short link that feels branded and easy to remember, without sacrificing clarity or trust.",
		pro: false,
	},
	{
		icon: BarChart3,
		title: "Readable click analytics",
		description:
			"See total clicks, daily trends, and basic performance signals so you know which links are working.",
		pro: false,
	},
	{
		icon: Clock,
		title: "Expiration controls",
		description:
			"Set a time limit for campaigns or temporary links and automatically retire them when the moment is over.",
		pro: false,
	},
	{
		icon: Layers,
		title: "Organized link management",
		description:
			"Keep every short link in one dashboard, search quickly, and update links without losing control of your library.",
		pro: false,
	},
	{
		icon: ShieldCheck,
		title: "Safer redirects",
		description:
			"Linkly screens for risky destinations and helps keep the redirect layer safer for regular use.",
		pro: false,
	},
	{
		icon: UploadCloud,
		title: "Bulk link creation",
		description:
			"Create a batch of short links from a CSV file to move faster on launches, promotions, and campaign rollouts.",
		pro: true,
	},
	{
		icon: Zap,
		title: "Advanced audience insights",
		description:
			"Break down performance by country, device, browser, and referrer so you can spot what drives real engagement.",
		pro: true,
	},
	{
		icon: QrCode,
		title: "Custom QR code styling",
		description:
			"Generate QR codes for each link and brand them with custom colors for print, packaging, and campaign assets.",
		pro: true,
	},
];

export function MarketingFeatures() {
	return (
		<section id="features" className="section-gap bg-[rgba(255,255,255,0.35)]">
			<div className="page-shell">
				<div className="max-w-2xl">
					<span className="eyebrow">What Linkly does</span>
					<h2 className="mt-6 text-3xl tracking-[-0.06em] text-ink sm:text-5xl">
						Everything you need to shorten links, track clicks, and grow your brand.
					</h2>
				</div>

				<div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
					{features.map((feature) => {
						const Icon = feature.icon;

						return (
							<article
								key={feature.title}
								className="group rounded-[1.5rem] border border-border bg-white p-6 shadow-[var(--shadow-card)]"
							>
								<div className="flex items-center justify-between gap-3">
									<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f3f6ea] text-ink">
										<Icon className="h-5 w-5" strokeWidth={1.8} />
									</div>
									{feature.pro && (
										<Badge
											variant="secondary"
											className="text-[10px] font-semibold uppercase tracking-[0.08em]"
										>
											Pro
										</Badge>
									)}
								</div>

								<h3 className="mt-5 text-xl tracking-[-0.04em] text-ink">
									{feature.title}
								</h3>
								<p className="mt-3 text-sm leading-6 text-muted-foreground">
									{feature.description}
								</p>
							</article>
						);
					})}
				</div>
			</div>
		</section>
	);
}
