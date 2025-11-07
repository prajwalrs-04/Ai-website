# Mastersolis Infotech — AI-Powered Company Website Builder (MVP)

This is a minimal MVP: React + Vite frontend and Flask backend. The backend uses an in-memory list persisted to `data.json` for contact submissions. AI responses are simulated by a stub function.

Requirements
- Python 3.8+
- Node.js 16+

Quick start

1) Backend

```bash
python -m pip install -r requirements.txt
python app.py
```

This starts the Flask server on http://127.0.0.1:5000 with endpoints under `/api`.

2) Frontend

```bash
cd frontend
npm install
npm start
```

Open http://127.0.0.1:5173 to view the frontend. The frontend calls the backend at `http://127.0.0.1:5000/api`.

Notes
- Contact submissions are saved to `data.json`.
- Admin page (no auth) displays submissions.
- The AI is simulated by `generate_ai_text(prompt)` in `app.py`.
