"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
	{
		question: "What is Linkly?",
		answer:
			"Linkly is a modern, production-grade link management and URL shortening platform. It enables individuals, content creators, and businesses to turn long unwieldy links into clean, memorable URLs with real-time analytics, QR code generation, and custom branding.",
	},
	{
		question: "How does URL shortening work?",
		answer:
			"When you paste a long URL into Linkly, our engine assigns a collision-resistant unique short key (e.g., linkly.sh/launch). When visitors click this link, our edge server looks up the destination in milliseconds, logs a privacy-safe click event, and redirects the visitor immediately.",
	},
	{
		question: "Can I customize my short links?",
		answer:
			"Yes! Both Free and Pro plans allow you to specify custom back-halves (slugs) such as linkly.sh/my-product, as long as the slug isn't already claimed or reserved.",
	},
	{
		question: "Do shortened links expire?",
		answer:
			"For signed-in users on Free and Pro plans, links stay active indefinitely unless you set an optional expiration date. Guest links created without an account expire automatically after 30 days.",
	},
	{
		question: "Can I track clicks?",
		answer:
			"Yes. Every link automatically tracks total clicks, daily trends, device categories, browsers, and referrers. Pro users get extended 365-day retention and granular geographic distribution.",
	},
	{
		question: "Can I generate QR codes?",
		answer:
			"Every short link comes with an instantly generated QR code that you can preview and download in PNG or SVG format for digital and print marketing.",
	},
	{
		question: "What is included in the Free plan?",
		answer:
			"The Free plan provides up to 50 active short links, 1,000 monthly clicks, 30 days of analytics history, standard black & white QR codes, and basic custom slugs. It is free forever without credit card requirements.",
	},
	{
		question: "What does Linkly Pro provide?",
		answer:
			"Linkly Pro provides up to 2,000 active links, 100,000 monthly clicks, 365-day analytics retention, CSV bulk shortening, custom QR code colors, and priority support.",
	},
	{
		question: "Can I upgrade later?",
		answer:
			"Absolutely. You can start on the Free plan and upgrade to Pro anytime from your dashboard billing settings.",
	},
	{
		question: "How do I contact support?",
		answer:
			"You can reach our team at support@linkly.sh. Pro users enjoy priority email support with expedited response times.",
	},
];

export function MarketingFaq() {
	const [openIndex, setOpenIndex] = useState<number | null>(0);

	const toggle = (index: number) => {
		setOpenIndex(openIndex === index ? null : index);
	};

	return (
		<section id="faq" className="py-24 bg-canvas">
			<div className="container max-w-4xl mx-auto px-4 sm:px-6">
				<div className="text-center mb-16">
					<Badge
						variant="secondary"
						className="mb-3 uppercase tracking-wider text-[11px]"
					>
						Frequently Asked Questions
					</Badge>
					<h2 className="font-display text-3xl sm:text-5xl font-black text-ink tracking-tight mb-4">
						Everything you need to know.
					</h2>
					<p className="text-muted-foreground text-base sm:text-lg">
						Have questions about Linkly? Here are the most common answers.
					</p>
				</div>

				<div className="space-y-3">
					{faqs.map((faq, index) => {
						const isOpen = openIndex === index;
						return (
							<div
								key={faq.question}
								className="bg-white rounded-2xl border border-border overflow-hidden transition-all duration-200"
							>
								<button
									type="button"
									onClick={() => toggle(index)}
									className="w-full py-5 px-6 text-left flex items-center justify-between gap-4 font-display font-bold text-base sm:text-lg text-ink focus:outline-none"
								>
									<span>{faq.question}</span>
									<ChevronDown
										className={cn(
											"w-5 h-5 text-muted-foreground transition-transform duration-200 shrink-0",
											isOpen && "transform rotate-180 text-ink"
										)}
									/>
								</button>
								{isOpen && (
									<div className="px-6 pb-5 pt-0 text-sm text-muted-foreground leading-relaxed animate-in fade-in duration-150">
										{faq.answer}
									</div>
								)}
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
