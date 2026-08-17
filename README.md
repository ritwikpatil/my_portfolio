# Ritwik Patil - Full-Stack Personal Portfolio Website

A high-performance, modern, and interactive full-stack personal portfolio website built for **Ritwik Patil** (Computer Science & Engineering student at Tontadarya College of Engineering).

---

## 🌟 Key Highlights & Features

- **Frontend**:
  - Responsive Single-Page Architecture with Glassmorphism UI & Dark/Light mode theme toggle.
  - Interactive Dynamic Typing Effect for developer roles.
  - Interactive Skills Matrix with category filters (Languages, Frontend, Databases, Tools & Tech, Core CS) and percentage level indicators.
  - Projects Showcase with real-time search, category filter chips, and deep-dive modal dialogs.
  - In-App ATS-Compliant Resume viewer with print & PDF download capabilities.
  - Live Contact Form with relational database persistence and instant feedback.
  - Dynamic "Add Project" feature connected to the live SQLite backend database.
- **Backend & REST APIs (Express.js)**:
  - `GET /api/profile` - Fetches developer bio, headline, contact, and college data.
  - `GET /api/projects` - Retrieves projects (supports `?category=...` and `?search=...`).
  - `GET /api/projects/:id` - Deep-dive details for a specific project.
  - `POST /api/projects` - Create a new project dynamically.
  - `GET /api/skills` - Categorized technical skills & proficiencies.
  - `GET /api/education` - Academic history and milestones.
  - `GET /api/certifications` - Certifications & collegiate achievements.
  - `POST /api/contact` - Submits and validates contact form messages.
  - `GET /api/messages` - Admin message inbox query.
  - `GET /api/stats` - Live counts of projects, certifications, and skills.
- **Database (SQLite)**:
  - Relational tables: `profile`, `projects`, `skills`, `education`, `certifications`, `messages`.
  - Automatic seed initialization populated directly from Ritwik Patil's resume upon first launch.

---

## 🚀 Quickstart & Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Server
```bash
npm start
```
Or for development auto-reloading:
```bash
npm run dev
```

### 3. Open in Browser
Visit **[http://localhost:3000](http://localhost:3000)** in your web browser.

---

## 📁 Project Structure

```
portfolio/
├── server.js               # Express REST API & static file server
├── db.js                   # SQLite database initialization & seeding
├── portfolio.db            # SQLite database file (created automatically)
├── package.json            # Node.js dependencies and scripts
├── public/
│   ├── index.html          # Main HTML structure & modals
│   ├── css/
│   │   └── styles.css      # Glassmorphism, animations, responsive design
│   └── js/
│       ├── api.js          # REST API service client
│       ├── main.js         # Theme toggle, typing effect, contact form & modals
│       └── projects.js     # Project filtering, search & dynamic creation
└── README.md
```

---

## 🌐 Deployment Instructions

### Option 1: Deploy on Render (Recommended for Full-Stack)
1. Push this repository to GitHub.
2. Go to [Render.com](https://render.com) and click **New > Web Service**.
3. Connect your GitHub repository.
4. Set Build Command: `npm install`
5. Set Start Command: `node server.js`
6. Click **Deploy Web Service**!

### Option 2: Deploy on Railway / Fly.io / Heroku
- Simply connect your repository; it will auto-detect Node.js `package.json` and start `npm start`.

---

## 👤 Developer Profile
- **Name:** Ritwik Patil
- **Education:** B.E. in Computer Science & Engineering (2023 - 2027), Tontadarya College of Engineering, Gadag (CGPA: 7.8 / 10.0)
- **Email:** rritwikpatil11@gmail.com
- **Phone:** +91 8310254186
- **LinkedIn:** [linkedin.com/in/ritwikpatil](https://linkedin.com/in/ritwikpatil)
- **GitHub:** [github.com/ritwikpatil](https://github.com/ritwikpatil)
