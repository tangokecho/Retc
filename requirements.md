# TC Sentinel - AI-Powered Transaction Coordination System

## Original Problem Statement
Build TC Sentinel - an AI-Powered Transaction Coordination System for real estate brokerages with:
- Intelligent Document Engine (AI doc review, compliance reports)
- Predictive Deadline Matrix (auto-reminders, escalation alerts)
- Stakeholder Sync Hub (multi-channel communications)
- Risk Radar System (real-time monitoring, fraud detection)
- Full analytics dashboard with transaction health scores, agent rankings
- Both JWT and Google OAuth authentication

## User Choices
- AI Integration: OpenAI GPT-5.1 with Emergent LLM Key
- Features: All core modules
- Analytics: Full analytics with charts and rankings
- Auth: Both JWT and Emergent Google OAuth
- Design: Actionuity Brand Bible (Dark theme, Ingenuity Green #00FF44, Legacy Gold #F2C84B)

## Architecture

### Backend (FastAPI)
- **Authentication**: JWT + Google OAuth via Emergent Auth
- **Database**: MongoDB with collections for users, transactions, documents, deadlines, stakeholders, alerts
- **AI Integration**: OpenAI GPT-5.1 via emergentintegrations for document analysis
- **Key Endpoints**:
  - `/api/auth/*` - Authentication (register, login, session, logout)
  - `/api/transactions/*` - CRUD for transactions
  - `/api/documents/*` - Document management + AI analysis
  - `/api/deadlines/*` - Deadline tracking
  - `/api/stakeholders/*` - Stakeholder management
  - `/api/risks/*` - Risk alerts and scanning
  - `/api/analytics/*` - Overview, agents, timeline data

### Frontend (React + Shadcn UI)
- **Pages**: Landing, Login, Register, Dashboard, Transactions, TransactionDetail, Documents, Deadlines, RiskRadar, Analytics, Stakeholders, Settings
- **Components**: Sidebar, DashboardLayout
- **Charts**: Recharts for pie charts, bar charts, line charts
- **Styling**: Tailwind CSS with Actionuity brand colors

## Completed Tasks
1. ✅ Full backend API with all endpoints
2. ✅ JWT authentication with session management
3. ✅ Google OAuth integration via Emergent Auth
4. ✅ Transaction management with health scores
5. ✅ Document upload and AI-powered analysis
6. ✅ Deadline matrix with calendar view
7. ✅ Risk radar with automated scanning
8. ✅ Analytics dashboard with charts and agent rankings
9. ✅ Stakeholder directory
10. ✅ Settings page with preferences
11. ✅ Actionuity dark theme implementation

## Next Phase Tasks
1. Real document file upload (PDF/images) with OCR
2. Blockchain-backed audit trail for documents
3. SMS/Email notification delivery (Twilio/SendGrid)
4. Slack/Teams integration for stakeholder communication
5. AI closing date predictor with 50+ variable analysis
6. Smart contract-based escrow integration
7. Mobile app (React Native)
8. NAR 2025 compliance auto-updater
9. Advanced fraud detection with signature analysis
10. Multi-brokerage support with MLS sync

## Environment Variables
- `MONGO_URL` - MongoDB connection string
- `DB_NAME` - Database name
- `JWT_SECRET` - JWT signing secret
- `EMERGENT_LLM_KEY` - OpenAI API key via Emergent
- `REACT_APP_BACKEND_URL` - Backend API URL
