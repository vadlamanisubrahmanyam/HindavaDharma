# HindavaDharma ॐ

Read and listen to sacred texts: choose a religion, open its books as PDF, have them read aloud, and translate any verse into Telugu, Hindi, English, Tamil, Kannada and more.

**Developed by Subrahmanyam**

- Website: https://vadlamanisubrahmanyam.github.io/HindavaDharma/
- Android app: [latest release](https://github.com/vadlamanisubrahmanyam/HindavaDharma/releases/latest) → download `HindavaDharma.apk`

## What it does

| Religion | Books | How they work |
|---|---|---|
| Hinduism (20 books, chosen from a drop-down) | Bhagavad Gita | Verse player: Sanskrit, transliteration, translation; play verse / translation / both, auto-play next verse, PDF of any chapter |
| | Ramayana, Ramcharitmanas, Mahabharata, Harivamsa (PDF only); Rig, Sama, Yajur, Atharva Veda; Upanishads; Srimad Bhagavatam, Vishnu, Devi Bhagavatam, Markandeya, Garuda, Agni, Matsya Puranas; Yoga Sutras, Brahma Sutras, Manusmriti | Scanned public-domain PDF + read aloud page by page (first, previous, next, last page, jump to %), optionally translated as it reads |
| Buddhism | Dhammapada | PDF + read aloud |
| Jainism | Jaina Sutras | PDF + read aloud |
| Sikhism | The Sikh Religion (Macauliffe, incl. Japji) | PDF + read aloud |
| Christianity | Holy Bible (KJV, selected books) | Verse player + chapter PDF |
| Islam | Holy Quran | Verse player (Arabic, transliteration, Pickthall) + scanned PDF |

**Edition drop-down (every Hindu book):** *Original* reads the Sanskrit text (Awadhi for Ramcharitmanas) chapter by chapter from Wikisource: listen verse by verse, show a translation under each verse in the language you pick, first / previous / next / last chapter, carry on to the next chapter automatically, save a chapter as PDF. *English translation* is the scanned book above. The Gita also offers Edwin Arnold's English *Song Celestial*.

Saffron theme with an Om and Swastika watermark. Reading and listening positions are remembered.

## Getting the APK

1. Open the repository's **Releases** (right side of the GitHub page) and pick the newest one.
2. Download **HindavaDharma.apk** on the phone and open it. Allow "install unknown apps" for your browser if asked.
3. Updates: install the newer APK over the old one; positions and settings stay.

Every push to `main` builds a new APK (GitHub Actions → *Build HindavaDharma*), publishes it as a release, and deploys the website.

## Project layout

- `web/index.html` — the whole app (vanilla JS, one file). Same page is the website and the Android UI.
- `web/build.mjs` — copies it to `web/dist/` (website) and `app/webHtml.js` (Android).
- `web/serve.mjs` — local test server: `node web/serve.mjs` → http://localhost:5200
- `app/` — Expo 53 WebView shell (`com.subbu.hindavadharma`): phone voices (expo-speech) and real PDF files (expo-print + share).
- `app/keystore/release.keystore` — self-signed release key (alias `hindavadharma`), password is in the workflow.

## Sources

Bhagavad Gita verses: vedicscriptures.github.io · Bible (KJV): bible-api.com · Quran: alquran.cloud · Scanned books: Internet Archive (public domain) · Original Sanskrit/Awadhi texts: sa.wikisource.org and hi.wikisource.org (CC BY-SA 4.0) · Verse translations into other languages are automatic (Google Translate) and may not be exact.
