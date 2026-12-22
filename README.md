# TheoryVerse 3D 🚀

Interactive **3D Science Theory Blog Platform** in **Hindi + English + Dual Mode**, covering **Quantum Physics**, **Human Body & Biology**, and **Technology & AI** — hosted completely free on **GitHub Pages** with **automatic daily theory publishing**.

## Live Features
- **5 Flagship Interactive 3D Theories** ready on Day 1:
  1. **Quantum Entanglement** — Interactive spinning qubit pair with live measurement collapse & shockwave
  2. **Qubit Bloch Sphere** — Apply real quantum gates (`H`, `X`, `Z`, `Measure`) & tweak `θ` / `φ`
  3. **DNA Double Helix** — Unzip to replicate & highlight single-letter genetic mutations
  4. **Brain Neuron & Synapse** — Fire electric action potentials across myelin sheaths & neurotransmitters
  5. **AI Transformer Self-Attention** — Run live forward passes with dynamic attention arcs
- **3 Reading Modes:** `English` | `हिन्दी` | `Dual (Side-by-Side)`
- **Guided 3D Walkthrough Steps:** Clicking article steps animates the matching 3D simulation state
- **Interactive Quizzes** & real-world **"Aasan Udaharan"** analogies on every post
- **Creator Studio (`#/studio`)** with live 3D preview, JSON export, and optional direct GitHub commit
- **Automated Daily Publishing** via GitHub Actions (`.github/workflows/daily-theory.yml`) every day at **11:30 AM IST (06:00 UTC)**

## Optional Connections You Can Add Anytime

### 1. Infinite AI-Generated Daily Theories (`GEMINI_API_KEY`)
Out of the box, the daily bot publishes from the built-in queue (`src/data/upcoming_queue.json`).
To generate **endless brand-new unique theories** automatically every day:
1. Open your GitHub repo → **Settings → Secrets and variables → Actions**
2. Click **New repository secret**
3. Name: `GEMINI_API_KEY`, Value: your Gemini API key

### 2. Payments / Sponsorships (Razorpay / Stripe / UPI)
No fake checkout is included. To enable real payments/support links, edit `src/config/site.js`:
```js
support: {
  enabled: true,
  razorpayLink: 'https://rzp.io/...',
  stripeLink: '',
  upiId: 'yourname@upi',
  buyMeACoffeeUrl: ''
}
```

### 3. Custom Domain
Open GitHub repo → **Settings → Pages → Custom domain** to point your own domain (with automatic free HTTPS).

## Local Development
```bash
npm install
npm run dev
npm run build
```
