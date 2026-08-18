# Deutsch im Blick — AI-Enhanced Complete 4-Chapter Suite

A modern, AI-native German vocabulary and sentence audio learning application inspired by the BridgeMind.ai design system. Built with Vanilla HTML/CSS/JavaScript and static assets, ready for 1-click hosting anywhere.

---

## 🚀 How to Host in 1 Minute (Free Hosting Options)

### Option 1: Drag & Drop to Netlify / Cloudflare Pages (Easiest)
1. Log in to [Netlify Drop](https://app.netlify.com/drop) or [Cloudflare Pages](https://pages.cloudflare.com/).
2. Drag and drop the `deutsch-im-blick-app` folder directly into the browser.
3. Your site will be live instantly with a free global HTTPS URL!

### Option 2: Vercel CLI
```bash
cd deutsch-im-blick-app
npx vercel
```

### Option 3: GitHub Pages
1. Create a new GitHub repository.
2. Push the files from `deutsch-im-blick-app/`:
   ```bash
   cd deutsch-im-blick-app
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```
3. In GitHub repo settings -> **Pages** -> Source: **Deploy from branch `main` / `root`**.

### Option 4: Self-Hosted VPS (Nginx / Caddy / Python)
- **Caddy**:
  ```bash
  caddy file-server --listen :80 --root /path/to/deutsch-im-blick-app
  ```
- **Nginx**:
  Point your `root` directive to the `deutsch-im-blick-app` directory.
- **Python**:
  ```bash
  python3 -m http.server 8080 --directory /path/to/deutsch-im-blick-app
  ```

---

## 📦 What's Included

- `index.html`: BridgeMind.ai design layout, frosted glass navbar, responsive cards.
- `style.css`: High-contrast dark theme, ambient radial glows, responsive tables.
- `app.js`: Dynamic 4-chapter router, audio engine, flashcard engine, search filter.
- `data.json`: Complete 47 sections, 793 German vocabulary entries with example sentences and English translations.
- `audio/`: 1,643 local MP3 files (all 4 chapter master tracks, section tracks, and individual word/sentence neural pronunciations).
