# Tunisair Help Desk & Breakdown Management (Gestion des Pannes)

Internal support and breakdown ticket management system built for Tunisair.

## Structure
- `backend/` — Node.js + Express + MySQL (`bdtunisair`) REST API with 6-digit email OTP verification (Nodemailer).
- `flutter_front_help_desk/` — Cross-platform Flutter app with role-based flows (Employee & Admin), ticket creation/tracking, user management, profile updates, and Gemini AI chat assistant.
- `frontend (1)/` — Earlier Angular 18 web interface.

## Quick Setup
1. **Backend:** Copy `backend/.env.example` to `backend/.env`, configure MySQL & SMTP credentials, then run:
   ```bash
   cd backend
   npm install
   node server.js
   ```
2. **Flutter App:**
   ```bash
   cd flutter_front_help_desk
   flutter pub get
   flutter run --dart-define=GEMINI_API_KEY=your_key_here
   ```
