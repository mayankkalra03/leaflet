<div align="center">

# 📖 Leaflet

### *Personal Digital Reading Workspace & PDF Sanctuary*

**"Read. Mark. Remember."**  
*A quiet, editorial digital sanctuary for the books, PDFs, and ideas worth keeping.*

[**🌐 Experience Live Application →**](https://leaflet-beryl.vercel.app/)

<br />

[![Live Demo](public/images/badges/live-demo.svg)](https://leaflet-beryl.vercel.app/)
[![Next.js](public/images/badges/nextjs.svg)](https://nextjs.org/)
[![TypeScript](public/images/badges/typescript.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](public/images/badges/tailwindcss.svg)](https://tailwindcss.com/)
[![Prisma](public/images/badges/prisma.svg)](https://www.prisma.io/)
[![Supabase](public/images/badges/supabase.svg)](https://supabase.com/)
[![License](public/images/badges/license.svg)](LICENSE)

<br />
<br />

<a href="https://leaflet-beryl.vercel.app/">
  <img src="public/images/leaflet-preview.png" alt="Leaflet — Personal Digital Reading Workspace Preview" width="100%" />
</a>

</div>

---

## 🌟 Overview

**Leaflet** is a production-quality full-stack digital book reading application built from scratch. Designed with an editorial paper-inspired aesthetic, Leaflet turns PDF reading into an interactive, delightful workflow with real-time text highlights, inline sticky notes, drag-and-drop page stickers, full-text PDF search, auto-saved reading progress, reading session analytics, and a centralized Notes Workspace with Markdown export.

---

## ✨ Key Features

- 📖 **High-Performance PDF Engine**: Canvas-based PDF rendering with sub-pixel text layer extraction, multi-span text highlight matching, interactive hyperlink navigation, and Fit Width / Fit Page modes.
- ☁️ **Direct Cloud Storage Uploads**: Client-side signed URL uploads directly to Supabase Storage, bypassing API server body limits for large PDF books.
- ✍️ **Contextual Highlighting & Marginalia**: Highlight text in 5 warm colors (Yellow, Green, Blue, Pink, Orange) across single or multi-span text nodes and attach sticky notes.
- 🎨 **Interactive Drag-and-Drop Page Stickers**: Place emoji stickers (⭐ ❤️ 💡 🔥 ❗ 🤔 😂 📌) anywhere on a book page with normalized percentage coordinate persistence.
- 🔍 **Document TOC & Full-Text Search**: Chronologically sorted chapter tree outline with deep content text searching and snippet preview targets.
- 📑 **Bookmarks & Reading Progress**: Resume exact page reading progress with debounced persistence and reading percentage indicators.
- 📝 **Notes Workspace (`/notes`)**: Centralized overview of all quotes, highlights, and thoughts across your library with **Markdown (`.md`)** and **JSON (`.json`)** export tools.
- 📊 **Reading Analytics Workspace (`/stats`)**: Personal statistics tracking finished books, total pages read, focus time, active reading streak (days), and marginalia distribution.
- 🌗 **Adaptive Themes**: Switch seamlessly between Warm Ivory Light, Sepia Paper (`#F4ECD8`), and OLED Dark Mode (`#161514`).

---

## 🏗️ Architecture & Stack Overview

```mermaid
flowchart TD
    Client["Client Browser (Next.js 16 App Router)"] --> Auth["JWT Auth Middleware & Routes"]
    Client --> PDF["PDF.js Canvas & Text Layer Engine"]
    Auth --> API["Next.js Server API Routes"]
    API --> Prisma["Prisma ORM"]
    Prisma --> DB[("Supabase PostgreSQL Cloud DB")]
```

---

## 🗄️ Database Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ BOOK : owns
    USER ||--o{ READING_PROGRESS : tracks
    USER ||--o{ ANNOTATION : creates
    USER ||--o{ STICKER : places
    USER ||--o{ READING_SESSION : logs

    BOOK ||--o{ READING_PROGRESS : has
    BOOK ||--o{ ANNOTATION : contains
    BOOK ||--o{ STICKER : contains
```

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Live App** | [https://leaflet-beryl.vercel.app/](https://leaflet-beryl.vercel.app/) |
| **Framework** | Next.js 16 (App Router, Server Actions, API Route Handlers) |
| **Language** | TypeScript (Strict type checking) |
| **Styling** | Tailwind CSS v4 + Custom CSS Design Tokens |
| **Database & ORM** | PostgreSQL (Supabase) + Prisma ORM + RLS Security Policies |
| **Cloud Storage** | Supabase Storage (`@supabase/supabase-js`) for direct PDF uploads |
| **Authentication** | Server-side JWT HTTP-only Cookies + bcryptjs Password Hashing |
| **PDF Rendering** | `pdfjs-dist` (Canvas & Text Layer) + `pdf-lib` (Metadata) |

---

## 🚀 Quick Start (Local Development)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/mayankkalra03/leaflet.git
cd leaflet
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Set your local `.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/leaflet"
JWT_SECRET="your_secure_jwt_secret_key_here"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Supabase Storage (for PDF uploads)
SUPABASE_URL="https://your-project-id.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-secret"
```

### 3. Initialize Database & Run
```bash
npx prisma db push
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 💡 Engineering Highlights

- **Direct Cloud Storage Presigned Uploads**: Large PDF file uploads bypass API Route body limits by generating short-lived Supabase Storage presigned upload URLs directly from the client.
- **Multi-Span Highlight Matching**: Highlighting engine accurately maps selection ranges across complex nested DOM sub-elements and line breaks without breaking text flow.
- **Normalized Percentage Coordinate System**: Page stickers store relative `xPercent` and `yPercent` positions rather than static pixel offsets, ensuring stickers remain perfectly positioned across all device viewport sizes, tablet screens, and zoom scales.
- **Debounced Progress Persistence**: To prevent database request throttling during rapid page flipping, reading progress updates are debounced on the client (800ms window).
- **Sub-Pixel High DPI Canvas Scaling**: Calculates hardware device pixel ratio (`window.devicePixelRatio`) to render crystal-clear PDF typography without blurriness on Retina displays.
- **Chronological TOC Outline Sorting**: Automatically extracts nested document outline node trees and orders chapter entries chronologically by page number.
- **Interactive PDF Annotations & Render Locking**: Handles PDF hyperlink navigation safely while acquiring and canceling concurrent PDF.js page render tasks cleanly.

---

## 📜 License

Distributed under the **MIT License**. Created with care for readers and developers everywhere.
