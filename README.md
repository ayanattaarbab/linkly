# Linkly

URL-shortening and link intelligence platform with short links, QR codes and click analytics in one dashboard.

## ✨ Features

- **Short links:** 6-character codes or custom aliases, with tags, expiry dates and UTM parameters
- **No login needed:** guests can create links (10 per hour per IP, expiring after 30 days)
- **Link management:** search, filter, edit, disable, restore and delete
- **Analytics:** clicks, trends, countries, devices, browsers, OS and referrers, with bot filtering
- **QR codes:** PNG and SVG export, custom colors on Pro
- **Secure auth:** email OTP verification, Google and GitHub sign-in, one provider per email
- **Plans:** Free and Pro tiers with Safepay billing

## 🛠️ Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router)
- **UI:** [React 19](https://react.dev/), Radix UI, Lucide icons
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 3
- **Database:** [MongoDB](https://www.mongodb.com/) (`mongodb` 6)
- **Auth:** [NextAuth](https://next-auth.js.org/) 4 (credentials, Google, GitHub)
- **Payments:** [Safepay](https://getsafepay.pk/)
- **Email:** [Resend](https://resend.com/)
- **Validation:** [Zod](https://zod.dev/)
- **Charts and QR:** Recharts, `qrcode.react`

## 🚀 Getting Started

### Prerequisites

- Node.js 18.18+
- MongoDB instance (Atlas or local)
- Google and GitHub OAuth apps (for social sign-in)
- Resend account (for production email)
- Safepay sandbox keys (for billing)

### Installation

**1. Clone the repo**

```bash
git clone https://github.com/ayanattaarbab/linkly.git
cd linkly
```

**2. Install dependencies**

```bash
npm install
```

**3. Set up environment variables**

```bash
cp .env.example .env.local
```

Fill in your app URL, short domain, MongoDB URI and database name, and `AUTH_SECRET`. Add OAuth, Resend and Safepay keys for those features. See `.env.example` for the full list.

**4. Run the dev server**

```bash
npm run dev
```

Visit `http://localhost:3000`.

## 💳 Unlock Pro (Safepay Sandbox)

Billing runs in Safepay sandbox mode, so you won't be charged. To try Pro, sign in, open **Billing** (`/app/billing`), start the upgrade and pay with this dummy card:

- **Card Number (16 digits):** 5200 0000 0000 1096
- **Expiry Date:** 03/28
- **CVC:** 111
- **First Name:** Ayan
- **Last Name:** Arbab
- **Country:** Pakistan
- **Street Address:** Building 3, Apartment 5, 10th Commercial Lane, Zamzama
- **City:** Karachi
- **Contact Number (12 characters):** +92300123456

## 🤝 Contributing

1. Fork the repo and create a branch: `git checkout -b feature/your-feature`
2. Make your changes
3. Run `npx tsc --noEmit` and `npm run build`
4. Open a pull request describing what changed and why

🐛 **Found a bug?** Open an [issue](https://github.com/ayanattaarbab/linkly/issues) with steps to reproduce it.
