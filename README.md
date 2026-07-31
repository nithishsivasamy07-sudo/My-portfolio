# 🚀 Nithish Sivasamy — 3D Interactive Portfolio

An immersive, recruiter-ready 3D interactive portfolio featuring high-performance physics-based simulations, dynamic content moderation, and modern visual design principles. Built using Next.js 16, React 19, Tailwind CSS, and Three.js.

---

## Overview
This project is an advanced, interactive developer portfolio designed to showcase projects, skills, certificates, and facilitate direct recruiter contact. 

- **Problem Solved:** Traditional portfolio websites are static and fail to capture attention. This portfolio stands out by providing an immersive 3D experience that highlights technical depth in frontend development, 3D physics integrations, and full-stack API architecture.
- **Purpose:** Created as a premium professional showcase for engineering recruiters, tech companies, and open-source collaborators to explore projects and interact directly via a moderated community board.
- **Target Audience:** Recruiters, hiring managers, potential clients, and developers interested in interactive web development.

---

## 🛠️ Features

- **🎓 Immersive Welcome Sequence:** A sleek, animated intro screen featuring staggered SVG icon animations before revealing the main app layout.
- **🕶️ Dynamic 3D Lanyard/Card:** Interactive 3D identification card built using React Three Fiber (`R3F`) and `Rapier Physics`. Users can click, grab, drag, and fling the card which responds dynamically with realistic physics damping.
- **🎨 Dynamic Canvas Text Texture:** Generates live-rendering HTML5 canvas text (animating roles like "AI/ML Engineer" & "Full-Stack Developer") mapped onto a 3D GLTF model (`kartu.glb`) without frame lag.
- **📈 Portfolio & Credentials Showcase:** Displays selected software engineering projects and official certificates. Clicking a project navigates to a rich details sub-page with a screenshot carousel, feature checklists, and repository links.
- **✉️ Spam-Resistant Contact Form:** Features client-side validation, honeypot bot trap, and in-memory server-side rate limiting (5 requests per 10 minutes) connected to flexible dispatch adapters (SMTP, Resend API, or Formspree).
- **💬 Moderated Guestbook & Comments:** A public message board allowing visitors to post comments, upload images, like items, and view admin-pinned threads.
- **🛡️ Hybrid Storage Architecture:** The comments system is built with a resilient dual-layer architecture. It leverages Supabase PostgreSQL database tables when online, and falls back to local storage if a connection is unavailable.
- **🔐 Admin Moderation Suite:** A full-featured, protected administrative portal (`/admin`) for editing projects, uploading certificates, updating tech stacks, and pinning or deleting comments.

---

## 📸 Screenshots

Below are mockup placeholders representing the key areas of the application:

* **Home Page & 3D Interactive Lanyard:**
  `images/home.png`
* **Secure Admin Login Portal:**
  `images/login.png`
* **Interactive Admin Moderation Dashboard:**
  `images/dashboard.png`

---

## 💻 Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Core Framework** | Next.js 16 (App Router) | Server-side rendering, routing, API routes, and optimization |
| **Frontend UI** | React 19 | Declarative UI structure and component state management |
| **Styling** | Tailwind CSS / Vanilla CSS | Premium dark-themed user interface styling |
| **3D Rendering** | Three.js / React Three Fiber | Core WebGL canvas and scene manager |
| **3D Physics Engine** | React Three Rapier | Rigid-body simulation and joint mechanics for the interactive lanyard |
| **Animations** | Framer Motion / GSAP | Scroll-triggered transitions and timelines |
| **Database & Auth** | Supabase (PostgreSQL / GoTrue) | Dynamic content storage and secure administrator authentication |
| **Email Delivery** | Nodemailer / Resend API / Formspree | Server-side mail dispatching for contact form inquiries |

---

## 🏗️ Project Architecture

```
src/
├── app/                  # Next.js App Router (pages and API endpoints)
│   ├── admin/            # Administrative portal pages (login, dashboard, project management)
│   ├── api/              # Backend endpoint handlers (contact form, system logger)
│   ├── portfolio/        # Dynamic dynamic-id subpages for project details
│   ├── globals.css       # Core typography, themes, and global design tokens
│   ├── layout.tsx        # Base template housing html structure and page wrappers
│   └── page.tsx          # Homepage controller rendering sections
├── components/           # React component assets
│   ├── band/             # Three.js 3D physics lanyard rendering engine (App.js)
│   ├── sections/         # Visual sections (Hero, About, Portfolio, Contact)
│   └── ui/               # Global components like Navigation Bar
├── hooks/                # Custom React hook utilities (useComments, usePortfolio)
└── lib/                  # Service files and SDK connection scripts (Supabase client)
```

### Folder Contents
- **`src/app/admin/`**: Contains modules for dashboard controls, certificate creation, tech stack management, and moderation interfaces.
- **`src/app/api/`**: Serves serverless functions. `api/contact` handles validation and email dispatching, while `api/log` registers local browser errors to the server.
- **`src/components/band/`**: Houses the math, materials, and physics solvers for the interactive, cursor-draggable lanyard lanyard card.
- **`src/components/sections/`**: Modular page panels for the user interface, separating layout concerns from page controllers.
- **`src/hooks/`**: Abstracts API queries and local storage fallback state mechanisms.
- **`src/lib/`**: Manages direct client/server integrations, hosting configurations, and API fetch functions.

---

## 🔄 How It Works

```
User visits website
  ↓
Welcome splash screen plays (Framer Motion sequence)
  ↓
Next.js page loads components (Hero, About, Showcase)
  ↓
Three.js Canvas initializes the 3D physics-enabled ID card
  ↓
Dynamic details are retrieved via next-service adapters (from Supabase/mock storage)
  ↓
Guest leaves comments or sends direct contact form message
  ↓
[API Verification Stage]
   ├─ Contact form: Evaluated by server rate-limiter, honeypot check, and sent to Recipient Email.
   └─ Comment creation: Saved securely to Supabase Database (or local storage if disconnected).
```

---

## 🛠️ Installation

Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/nithishsivasamy07-sudo/My-portfolio.git
   cd My-portfolio
   ```

2. **Install Project Dependencies:**
   ```bash
   npm install
   ```

3. **Establish Environment Credentials:**
   Create a `.env.local` file in the root directory by duplicating the example template:
   ```bash
   cp .env.example .env.local
   ```

4. **Boot Development Environment:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` inside your browser to view the application.

---

## 🔑 Environment Variables

| Variable | Description | Required / Optional |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project public URL endpoint | Required for database & auth features |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase project anonymous API key | Required for database & auth features |
| `CONTACT_RECEIVER_EMAIL` | The target email address to receive portfolio contact inquiries | Required for Contact API |
| `SMTP_HOST` | Custom SMTP hostname server (Option A) | Optional (Nodemailer setup) |
| `SMTP_PORT` | Custom SMTP server port (Option A) | Optional (Defaults to 587) |
| `SMTP_USER` | Custom SMTP server username (Option A) | Optional (Nodemailer setup) |
| `SMTP_PASS` | Custom SMTP server password (Option A) | Optional (Nodemailer setup) |
| `RESEND_API_KEY` | API Authorization token key for Resend integration (Option B) | Optional |
| `FORMSPREE_KEY` | Project integration key for Formspree endpoint (Option C) | Optional |

---

## 📡 API Endpoints

### 📬 Contact Submission
- **Method:** `POST`
- **Endpoint:** `/api/contact`
- **Description:** Receives client messages, sanitizes inputs to prevent injection attacks, and routes email notifications via SMTP, Resend, or Formspree.

### 📝 Client Event Logging
- **Method:** `POST`
- **Endpoint:** `/api/log`
- **Description:** Log tracking system for client-side events or exceptions. Records details asynchronously into `/public/client_logs.txt`.

---

## 🗄️ Database Schema

The database configuration script is defined in `backup.sql` for PostgreSQL platforms (compatible with Supabase).

### Tables & Columns

#### 1. `public.projects`
Represents the structural project data shown on the showcase board.
- `id` (uuid, Primary Key): Unique row identifier.
- `title` (text): Display title.
- `description` (text): Core summary.
- `live_url` (text): Deployment link.
- `github_url` (text): Repository link.
- `technologies` (text[]): Tech stack tag arrays.
- `key_features` (text[]): Feature lists.
- `image_url` (text): Thumbnail image.
- `image_urls` (jsonb): Multiple slide images.
- `created_at` / `updated_at` (timestamp with time zone): Revision tracking.

#### 2. `public.comments`
Represents public visitor reviews on the community contact board.
- `id` (bigint, Primary Key): Incrementing comment ID.
- `name` (text): Name of the writer.
- `comment` (text): Body content.
- `image_url` (text): Attached thumbnail image link.
- `likes` (integer): Total visitor likes.
- `is_pinned` (boolean): Sticky post ranking.
- `replies` (jsonb): Embedded thread replies.
- `created_at` (timestamp with time zone): Post date.
- `liked_by_admin` (boolean): Flag for admin favorite likes.

#### 3. `public.certificates`
Represents certifications and qualifications.
- `id` (bigint, Primary Key): Incrementing certificate ID.
- `title` (text): Course or certification name.
- `image_url` (text): Preview image location.
- `created_at` (timestamp without time zone): Date entry was added.

#### 4. `public.tech_stack`
Represents core developer skills displayed on the about layout.
- `id` (bigint, Primary Key): Incrementing technology ID.
- `name` (text): Tech stack label.
- `logo_url` (text): Remote svg icon address.

---

## 📦 Dependencies

- **`three` & `@react-three/fiber` & `@react-three/drei`:** Core WebGL wrapper modules allowing declarative assembly of complex 3D scenes within the React render tree.
- **`@react-three/rapier`:** Simulates physics gravity, constraints, linear velocity, and joint parameters on the canvas.
- **`framer-motion` & `gsap`:** Manages page transition animations, entering panels, and visual parallax components.
- **`nodemailer`:** Used on the Next.js API server to construct, format, and securely transmit plain text and HTML formatted email alerts.
- **`@supabase/supabase-js` & `@supabase/ssr`:** Used to interface with Supabase authentication processes, storage buckets, and PostgreSQL databases.
- **`sweetalert2`:** Provides animated feedback notifications for guestbook activity and successful contact form transmissions.

---

## 🔮 Future Improvements

- **🌓 Interactive Theme Controller:** Allow toggling between dark-mode, light-mode, and custom neon ambient grids.
- **🎛️ Dynamic 3D Editor:** Add admin panel settings to edit lanyard styles, cards, and canvas strings in real time.
- **📡 Realtime Websocket Comments:** Implement live, push-based guestbook messages using Supabase Realtime client connections.
- **📊 Visitor Analytics Dashboard:** Log page views, geographic interactions, and 3D card clicks directly on the admin screen.

---

## 💥 Challenges Faced

### 1. 3D WebGL Canvas Text Optimization
Rendering high-resolution typography dynamically on a WebGL object inside React Three Fiber without impacting FPS. 
* **Solution:** Developed an offline, in-memory HTML5 Canvas drawing loop (`drawCanvas`). The loop renders text changes onto a static flat 2D bitmap texture which is then mapped as a `CanvasTexture` on the GLTF material's base channel. This prevents running high-overhead rendering calculations on the WebGL frame thread.

### 2. Dual-Layer Storage Resiliency
Enabling visitors to post comments even when database credentials are not configured (e.g. in local development or demo modes).
* **Solution:** Created wrapper helper models (`commentService.ts`) that attempt to run Supabase database actions, catching exceptions and falling back to browser `localStorage` variables to read and write guestbook activity.

### 3. Server-Side Spam Prevention
Ensuring the API email route is not abused by web crawling automated scripts.
* **Solution:** Implemented client-side validation alongside three layers of server-side safety checks:
  1. An in-memory IP address rate-limiter.
  2. A hidden honeypot field that blocks spam submissions if filled.
  3. Clean text sanitization preventing cross-site scripting (XSS) or email header injection.

---

## 🎓 Learning Outcomes

- **3D Physics Modeling:** Designing interactive rigid bodies, joint mechanics, spherical hinges, and custom collision boundaries using WebGL.
- **Full-Stack API Design:** Structuring secure serverless API endpoints with input validation, sanitization, and rate-limiting.
- **Resilient Frontend Architecture:** Building offline-first components that maintain functionality through local storage fallbacks.
- **Protected Routing Patterns:** Managing authentication state across client, server, and middleware configurations with Next.js App Router and Supabase SSR sessions.

---

## 🚀 Deployment

### Deploying the Frontend (Vercel)
The easiest way to deploy Next.js is via the [Vercel Platform](https://vercel.com/new).

1. Push your code to GitHub.
2. Link your GitHub repository to Vercel.
3. Configure the environment variables listed in the [Environment Variables](#-environment-variables) section.
4. Click **Deploy**.

### Deploying the Database (Supabase)
1. Create a new database project on [Supabase](https://supabase.com/).
2. Open the SQL Editor in your Supabase dashboard.
3. Copy the contents of [`backup.sql`](file:///c:/Users/ts285/Downloads/new/Nithish_portfolio/backup.sql) and execute it to create tables, triggers, indexes, and row-level policies.
4. Navigate to Project Settings > API to retrieve your public API keys and set them in your deployment configuration.

---

## 👤 Author

* **Nithish S** — BE AIML Student at V.S.B. Engineering College
* **LinkedIn:** [@nithish-sivasamy](https://www.linkedin.com/in/nithish-sivasamy/)
* **GitHub:** [@nithishsivasamy07-sudo](https://github.com/nithishsivasamy07-sudo)
* **portfolio:** [@nithish-2fuu.onrender.com/](https://nithish-2fuu.onrender.com/)

---

## 📄 License

This project is licensed under the **MIT License**. You are free to modify and adapt this code for your own professional developer profile.
