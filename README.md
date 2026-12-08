# PineGrow - Integrated Supply Chain Information System

## Project Overview
PineGrow is an integrated collaborative web application designed to modernize the supply chain and procurement governance at Barkath Pineapple Farm, Kedah, Malaysia. This system addresses the lack of quality standardization and traceability by implementing a digital Quality Gate and QR-based tracking.

## Key Features
- **Digital Quality Gate:** Automated validation of harvest quality based on Brix (≥ 12°) and Weight (1.8–2.5 kg) parameters.
- **Traceability:** Dynamic QR code generation for every approved harvest batch, enabling backward traceability from the buyer back to the origin plot.
- **Transparent Pricing:** A read-only Buyer Portal that displays verified batches with fixed, transparent pricing.

## Technology Stack
- **Frontend:** React.js (Vite)
- **Styling:** Tailwind CSS
- **Backend & Database:** Cloud BaaS (PostgreSQL) via Vercel Proxy
- **Deployment:** Vercel

## Installation & Local Development
1. Clone this repository.
2. Run `npm install` to install dependencies.
3. Configure the environment variables in a `.env.local` file.
4. Run `npm run dev` to start the development server.

---
*Developed as a Capstone Design Project for the Bachelor of Information Systems Program, Telkom University.*
