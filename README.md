# 💬 Real-Time LiveChat Web Application

A production-ready real-time messaging platform built using **Next.js (App Router), TypeScript, Convex, and Clerk**.

This project was developed as part of a Full Stack Engineering coding challenge and focuses on scalable architecture, real-time data handling, clean UI implementation, and production-level engineering practices.

---

## 🚀 Tech Stack

**Frontend**
- Next.js 14 (App Router)
- TypeScript (Strict Mode)
- Tailwind CSS
- shadcn/ui

**Backend & Realtime**
- Convex (Database, Queries, Mutations, Subscriptions)

**Authentication**
- Clerk (Email & Social Login)

**Deployment**
- Vercel

---

## 🔐 Authentication

- Secure sign up / login via Clerk
- Protected dashboard routes
- Automatic user synchronization with Convex
- Profile storage (name, email, avatar)
- Session handling with real-time presence tracking

---

## 👥 Core Features

### 1️⃣ User Discovery & Search
- Displays all registered users (excluding self)
- Real-time search with debounced filtering
- Clicking a user creates or opens a 1:1 conversation

### 2️⃣ Real-Time Messaging
- Instant message delivery using Convex subscriptions
- Optimistic UI updates
- Sidebar showing:
  - Latest message preview
  - Timestamp
  - Unread message count badge

### 3️⃣ Smart Timestamps
Message timestamps adapt based on context:
- Today → `2:34 PM`
- Same year → `Feb 15, 2:34 PM`
- Different year → `Feb 15, 2024, 2:34 PM`

### 4️⃣ Online / Offline Presence
- Heartbeat-based `lastSeen` tracking
- Real-time green indicator for active users
- No stale “always online” states

### 5️⃣ Typing Indicator
- Real-time “User is typing...” feedback
- Timestamp-based expiration (~2 seconds)
- Throttled updates to prevent write spam

### 6️⃣ Smart Auto-Scroll
- Automatically scrolls when user is near bottom
- If user scrolls up → shows `↓ New messages` button
- No forced scroll behavior

### 7️⃣ Soft Delete
- Users can delete their own messages
- Message displays as *“This message was deleted”*
- Database record preserved (no hard delete)

### 8️⃣ Responsive Layout
- Desktop → Sidebar + Chat split layout
- Mobile → Full-screen conversation with back navigation
- Clean and consistent spacing using Tailwind breakpoints

---

## 🧠 Architecture Highlights

- Strict TypeScript (no `any`)
- Indexed Convex schema for performance
- Real-time subscriptions (no polling)
- Timestamp-based presence and typing logic
- Modular folder structure
- Minimal client components
- Production-ready structure

---

## 📂 Project Structure
/app
/(auth)
/(dashboard)
/components
/convex
/hooks
/lib
/types


---

## 🛠️ Getting Started

### 1️⃣ Clone the Repository

```bash
git clone <your-repository-url>
cd <project-folder>
```
### 2️⃣ Install Dependencies

npm install

### 3️⃣ Configure Environment Variables

Create a .env.local file in the root directory:

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CONVEX_URL=
CONVEX_DEPLOY_KEY=


### 4️⃣ Run Development Server
npm run dev

Visit:

http://localhost:3000

___

🌍 Production Build

To run a production build:

npm run build
npm start

___

📈 Development Progress

✅ Core Setup (Auth + Schema)

✅ UI & Routing

✅ Real-Time Messaging

✅ Presence System

✅ Typing Indicator

✅ Smart Auto-Scroll

🚧 Future enhancements ongoing

🎯 Engineering Focus

This project demonstrates:

Real-time system design

Scalable database modeling

Efficient unread message computation

State synchronization across clients

Production-grade UI patterns

Clean architectural decisions

🔮 Future Enhancements

Group Conversations

Message Reactions

File Attachments

Push Notifications

Performance optimization for large message history

Pagination & virtualization

👤 Author

Manik Tyagi
Full Stack Developer
Specializing in MERN + Real-Time Systems

The development overlay (Next.js dev indicator) does not appear in production.
