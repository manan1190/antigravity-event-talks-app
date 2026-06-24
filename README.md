# BigQuery Release Notes Tracker & Tweet Composer

A sleek, responsive Flask web application that tracks Google Cloud BigQuery release notes and provides an integrated Tweet Composer to easily format, draft, and share updates on X (formerly Twitter).

## 🚀 Features

- **Live Feed Parsing**: Fetches and parses the official Google Cloud BigQuery release notes XML feed in real-time.
- **Granular Classification**: Dynamically categorizes release notes into specific types:
  - Feature 🟢
  - Breaking Change 🔴
  - Announcement 🔵
  - Issue 🟡
  - Change 🟣
- **Interactive Search & Filter**: Real-time searching of notes by keywords and filtering by update types.
- **Tweet Composer**:
  - Automatically drafts a concise summary when a release note card is selected.
  - Interactive 280-character limit counter.
  - Quick buttons to **Copy Text** or **Post directly to X (Twitter)**.
- **Modern Responsive Design**: Built with custom styling, custom typography (Outfit & Inter), smooth hover animations, and dark glassmorphic panels.

---

## 🛠️ Tech Stack

- **Backend**: Python, Flask
- **Frontend**: HTML5, Vanilla CSS3 (Custom Design System), JavaScript (ES6+)
- **Icons & Fonts**: FontAwesome 6, Google Fonts (Outfit & Inter)
- **Feeds**: Google Cloud BigQuery Atom/XML Feed

---

## 📁 Repository Structure

```text
├── bq-release-notes/
│   ├── static/
│   │   ├── css/
│   │   │   └── style.css      # Custom styling & animations
│   │   └── js/
│   │       └── main.js        # Dynamic filtering, rendering, and tweet composition
│   ├── templates/
│   │   └── index.html         # Main dashboard layout
│   └── app.py                 # Flask server & XML parsing engine
├── .gitignore                 # Excluded directories (e.g. venv, cache)
├── summary.txt                # Sample release summaries
├── news.txt                   # Sample raw news data
└── README.md                  # Project documentation
```

---

## 💻 Getting Started

### Prerequisites
- Python 3.8 or higher installed on your system.

### Running the App Locally

1. **Navigate to the App Directory**:
   ```bash
   cd bq-release-notes
   ```

2. **(Optional) Set up a Virtual Environment**:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install Dependencies**:
   ```bash
   pip install Flask
   ```

4. **Launch the Flask Server**:
   ```bash
   python app.py
   ```

5. **Open the Web Dashboard**:
   Open your browser and navigate to `http://localhost:5000`.

---

## 📝 License
This project is open-source and available under the MIT License.
