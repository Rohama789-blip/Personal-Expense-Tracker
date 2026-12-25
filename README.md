# 💰 Expense Tracker

A web app for recording daily expenses. Sign in with Google and see only your own records.

**[Open the live app](https://personal-expense-tracker-rk.vercel.app/app)**

## Features
- Google sign-in with Firebase Authentication
- Private data: the backend verifies every request and filters by user
- Add and delete expenses, with category and date
- Running total and expense count
- Works on desktop and mobile

## Tech stack
| Layer | Tools |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| Auth and database | Firebase Authentication, Firestore |
| Hosting | Vercel |

## Run locally
```bash
git clone https://github.com/Rohama789-blip/Personal-Expense-Tracker.git
cd Personal-Expense-Tracker
python -m venv venv
venv\Scripts\activate        # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
Open `http://localhost:8000/app`.

## Configuration
1. In Firebase, enable Google sign-in and add `localhost` to the authorized domains.
2. Put one of these in `backend/.env`:
   - `FIREBASE_CREDENTIALS_JSON`: the service account JSON as one line
   - `FIREBASE_CREDENTIALS`: the path to the service account JSON file
3. If you use your own Firebase project, replace the web config in `frontend/script.js`.
4. Set the Firestore rules to deny direct access (`allow read, write: if false;`).

Never commit the service account file or `.env`.

## Author
**Rohama Kulsoom**: [GitHub](https://github.com/Rohama789-blip) · [LinkedIn](https://www.linkedin.com/in/rohama-k-0b420b3a6/)
