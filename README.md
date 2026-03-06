# 🚀 AI-Powered Kanban Task Manager

A modern, full-stack CRUD application built to demonstrate AI-assisted development, architectural migration, and professional debugging workflows.

## 🛠️ The Tech Stack
- **Frontend:** React (Modern UI with Drag-and-Drop)
- **Backend:** Node.js & Express (TypeScript)
- **Database:** PostgreSQL (Cloud-hosted)
- **ORM:** Drizzle ORM (Type-safe database interactions)
- **AI Tools:** Gemini 1.5 Flash & Replit Agent

## 🧠 AI Strategy & Troubleshooting
This project showcases an iterative AI development process. 

### Key Technical Challenges:
1. **The Migration Logic:** I initially architected the app using SQLite for local persistence. During development, I used AI to migrate the data layer to PostgreSQL. I had to manually intervene to ensure the **Drizzle Schema** correctly mapped the task status enums to the frontend Kanban columns.
2. **Static Routing Fix:** Encountered and resolved a `SyntaxError: Unexpected token '<'` by identifying a mismatch in Express's static middleware routing, ensuring proper delivery of the bundled React assets.

## ✨ Features
- **Kanban Board:** Smooth drag-and-drop capability to move tasks between "Pending" and "Done."
- **Persistent Storage:** Full PostgreSQL integration ensures data survives server restarts.
- **Type Safety:** TypeScript implementation throughout the backend and frontend.
- **Responsive Design:** Clean, minimal UI focused on product usability.

## 📦 Local Setup
1. Clone the repo: `git clone [Your-Repo-Link]`
2. Install dependencies: `npm install`
3. Set up your `.env` with a `DATABASE_URL` (Postgres string).
4. Push the schema: `npx drizzle-kit push:pg`
5. Start the app: `npm run dev`

## 🌐 Live Demo
(https://asset-manager--ramonjrtan.replit.app/)