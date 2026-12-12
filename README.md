# MedLocate AI — Medical Shop Shelf Locator & Expiry Notification System

A full-stack **React + Express + MongoDB** web application built for medical shops and pharmacies to:
1. **Locate medicines instantly** across Zones, Aisles, Racks, Shelves, and Bins using an interactive visual **Shop Floor & Rack Map**.
2. **Ask the AI Pharmacy Assistant** natural-language questions (shelf locations, symptoms, cold-chain storage, low-stock checks, substitutes, and expiry alerts) grounded in live MongoDB data.
3. **Receive automated Expiry Notifications** (live header badge, urgent red banner, desktop browser notifications, audio chime, and a dedicated Expiry Center with Quarantine / Return / Dispose actions & CSV export).
4. **Prevent unsafe dispensing** via **FEFO (First Expired, First Out)** counter dispensing that automatically blocks expired batches.

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js, Express
- **Database**: MongoDB with Mongoose (`Medicine`, `ExpiryAlert`, `ShopSettings` collections). Automatically connects to `MONGODB_URI` (local MongoDB or Atlas) and seamlessly falls back to a persistent embedded `mongodb-memory-server` (`server/.mongo-data`) if local `mongod` is not running.

## Quick Start

```bash
# 1. Install all dependencies (root, server, client)
npm install
npm run install:all

# 2. Run both MongoDB/Express API (port 5000) and React Vite app (port 5173)
npm run dev
```

Open `http://localhost:5173` in your browser.

## Configuration (`server/.env`)
- `MONGODB_URI`: Point to your local MongoDB (`mongodb://127.0.0.1:27017/medlocate_pharmacy`) or MongoDB Atlas URI.
- `GEMINI_API_KEY` or `OPENAI_API_KEY` *(optional)*: Enables external LLM phrasing on top of the built-in MongoDB RAG assistant. Works out-of-the-box without any API key!
