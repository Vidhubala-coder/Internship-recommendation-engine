# InternAI - AI-Powered Internship Recommendation Engine

InternAI is a professional, full-stack web application designed to connect students with ideal internship opportunities using advanced text similarity matching. The platform analyzes student profiles (CGPA, skills, interests) and resumes (uploaded as PDFs) using TF-IDF and Cosine Similarity, comparing them against employer job postings to deliver ranked compatibility scores.

---

## 🛠️ Tech Stack

### Frontend (`client/`)
- **Core**: React.js, Vite
- **Styling**: Tailwind CSS (v3 with Custom Glassmorphism Theme)
- **Routing**: React Router DOM (v6 with protected route wrappers)
- **HTTP Client**: Axios (unified API services layer)
- **Charts**: Chart.js, React-Chartjs-2
- **Icons**: Lucide React

### Backend (`server/`)
- **Core**: Node.js, Express.js
- **Database**: MongoDB & Mongoose
- **Security**: JWT authentication, bcrypt.js password hashing
- **Uploads**: Multer (file parser limit & type checking)
- **Resume Text Extractor**: pdf-parse

### AI & NLP Core
- **Primary Matcher**: Python 3, Scikit-learn (`TfidfVectorizer` & `cosine_similarity`)
- **Fallback Matcher**: Pure JavaScript mathematical TF-IDF & Cosine Similarity vectorizer (ensures 100% immediate out-of-the-box compatibility without Python configuration issues)
- **Conversational AI**: Google Gemini API integration (advanced resume parsing & Career Coach chatbot)

---

## 📂 Project Structure

```
clg project/
├── client/
│   ├── public/
│   └── src/
│       ├── components/     # Navbar, Sidebar widgets
│       ├── context/        # Auth & Theme context triggers
│       ├── layouts/        # Main & Dashboard layouts
│       ├── pages/          # 15 required pages
│       ├── routes/         # App routing mapping
│       ├── services/       # Axios endpoints client
│       ├── styles/         # tailwind custom classes
│       ├── App.jsx         # App wrap
│       └── main.jsx        # App render entry
├── server/
│   ├── ai/
│   │   └── recommend.py    # Python text matching
│   ├── config/
│   │   └── db.js           # Mongoose connector
│   ├── controllers/        # Express handlers
│   ├── database/
│   │   └── seed.js         # Mock data script
│   ├── middleware/         # Auth, Upload, Error guards
│   ├── models/             # Mongoose collection schemas
│   ├── routes/             # Router mounts
│   ├── services/           # Chatbot, resume parsing, recommendations
│   ├── uploads/            # Uploaded PDF cache
│   ├── app.js              # Express app configs
│   └── server.js           # App entry launcher
└── README.md
```

---

## ⚡ Setup & Launch Guide

### Prerequisites
- Node.js (v18+)
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI
- Python 3 (Optional: install `scikit-learn` and `numpy` to enable the primary Python matching engine)

### 1. Backend Setup
1. Open a terminal inside the `server/` directory.
2. Install the required Node packages:
   ```bash
   npm install
   ```
3. Set up the environment variables:
   Create a `.env` file in the `server/` folder (a default `.env` has already been generated):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/internship_recommendation
   JWT_SECRET=internship_recommendation_engine_key_2026
   GEMINI_API_KEY=YOUR_GEMINI_API_KEY
   ```
4. **Seed the database** to load initial mock internships, students, and company logins:
   ```bash
   cd database
   node seed.js
   cd ..
   ```
5. Spin up the backend server:
   ```bash
   npm run dev
   ```
   The backend will run on `http://localhost:5000`.

### 2. Frontend Setup
1. Open a terminal inside the `client/` directory.
2. Install the required packages:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   The frontend will run locally (usually on `http://localhost:5173`).

---

## 🧠 AI Recommendation Logic: Dual-Engine Design

To ensure high reliability and easy deployment, InternAI features a **Dual-Engine Recommendation pipeline**:

1. **Python Engine (`recommend.py`)**:
   - Compiles the student's skills and interests into a query document.
   - Compiles all open internship postings (title, description, required skills) into candidate documents.
   - Vectorizes the corpus using Scikit-learn's `TfidfVectorizer`.
   - Computes Cosine Similarity between the student query and job vectors.
   - Factors in location matches and applies a `50%` penalty if the student's CGPA is below the internship cutoff threshold.
2. **JavaScript Fallback Engine (`recommendationService.js`)**:
   - Automatically executes if Python is not installed, or if the python environment is missing packages.
   - Implements a mathematical TF-IDF term analyzer directly in Node.js.
   - Vectorizes text and computes vector dot product cosine similarity manually.
   - Delivers matching compatibility percentages and logs missing skills.

---

## 🔐 Seed User Credentials
Use these accounts to test the application immediately after seeding:

- **Student Account**:
  - Email: `student@recommend.com`
  - Password: `student123`
- **Company Accounts**:
  - Email: `google@recommend.com` / `microsoft@recommend.com`
  - Password: `google123` / `microsoft123`
- **Admin Account**:
  - Email: `admin@recommend.com`
  - Password: `admin123`
