# BigQuery Release Pulse ⚡

A modern, responsive, and aesthetically premium Flask-based web application to track and filter Google BigQuery release notes. Stay up-to-date with BigQuery changes and easily share them directly to X (formerly Twitter).

---

## ✨ Features

- 📊 **Stats Dashboard**: Dynamic tracker that categorizes updates (Features, Changes, Bugfixes, Deprecations) at a single glance.
- 🔍 **Real-time Filtering & Search**: Clean filter tabs and lightning-fast text search to find specific updates instantly.
- 🐦 **Integrated Tweet Composer**: Drafting modal for updates with built-in character limit trackers (280 characters), custom-styled SVG icons, and a copy-to-clipboard functionality or direct tweet options.
- 🎨 **Premium UI/UX**: Styled using modern glassmorphism design principles, smooth animation transitions, beautiful CSS gradient glows, and custom typography (using *Outfit* and *Plus Jakarta Sans* fonts).
- ⏳ **Skeleton Loading & Error States**: Seamless loading indicator skeletons that provide a highly polished user experience.

---

## 🛠️ Tech Stack

- **Backend**: Python 3.14+, Flask (for server routing), Feedparser (for parsing Google's BigQuery RSS/XML feed), BeautifulSoup4 (for data cleaning and processing).
- **Frontend**: HTML5 (Semantic elements), Vanilla CSS3 (Custom styling and animations), Vanilla JavaScript (ES6+).

---

## 🚀 Getting Started

Follow these steps to set up and run BigQuery Release Pulse locally.

### 1. Clone/Download the Repository
```bash
git clone https://github.com/RashmikaMadaela/bigquery-release-pulse.git
cd bigquery-release-pulse
```


### 2. Set Up Virtual Environment
Create a clean Python virtual environment:
```bash
python3 -m venv venv
```

*Note: On some Linux distributions (like Debian/Ubuntu), you may need to install the virtual environment dependencies first: `sudo apt install python3.14-venv`.*

### 3. Install Dependencies
If your virtual environment was created successfully with `pip`, activate it and install the required modules:
```bash
# Activate the environment
source venv/bin/activate

# Install requirements
pip install -r requirements.txt
```

#### Trouble activating or no `pip`?
If you're using a minimal Python environment where `ensurepip` is missing (no `activate` or `pip` binary was generated), you can download `get-pip.py` (included in this repository) and install it manually:
```bash
# Install pip inside your venv interpreter
./venv/bin/python get-pip.py

# Install dependencies using venv pip directly
./venv/bin/pip install -r requirements.txt
```

### 4. Run the Application
Once dependencies are installed, start the Flask local development server:

* **With activated environment:**
  ```bash
  python app.py
  ```

* **Directly via venv interpreter:**
  ```bash
  ./venv/bin/python app.py
  ```

Once running, open your browser and navigate to:
👉 **[http://127.0.0.1:5000](http://127.0.0.1:5000)**

---

## 📂 Project Structure

```text
├── app.py              # Flask server and XML parser logic
├── requirements.txt    # Python package dependencies
├── get-pip.py          # Helper fallback for minimal virtual envs
├── templates/
│   └── index.html      # Main page template
├── static/
│   ├── css/
│   │   └── styles.css  # Premium glassmorphic styling
│   └── js/
│       └── app.js      # App logic, search/filtering, and modal handling
└── .gitignore          # Git exclusion rules
```

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
