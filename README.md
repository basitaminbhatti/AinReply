# AinReply ⚡

An AI-powered X (Twitter) reply assistant Chrome Extension that helps you generate high-quality, tone-customized replies directly inside X.com. Built with **Manifest V3**, **React**, **TypeScript**, **Tailwind CSS**, and **Vite**.

Supported by the latest LLMs from **OpenAI** (GPT-4o, GPT-4o Mini) and **Google Gemini** (Gemini 3.5 Flash, 3.1 Flash Lite, 2.5 Pro/Flash, 2.0, and 1.5 Series).

---

## 🚀 Features

- **X.com Integration**: Automatically detects tweets and injects a custom "AinReply" button next to standard engagement actions.
- **SaaS-inspired Popup & Modal**: Premium dark mode UI built inside isolated Shadow DOM to prevent style conflicts with Twitter's stylesheet.
- **9 Reply Tones**: Generate responses tailored to any scenario:
  - *Professional, Funny, Witty, Thoughtful, Founder, Marketing, Technical, Viral, Contrarian*
- **Direct Insertion**: Insert selected replies directly into X's reply box with a single click.
- **Emoji Enhancement**: Instantly enhance generated text with context-appropriate emojis.
- **Interactive Editing**: Modify generated replies inline before copying or inserting.
- **Generation History & Favorites**: Search, filter, delete, and bookmark favorite generated replies (stored locally via Chrome Storage Sync).
- **Settings Page**: Full-featured control panel to configure API keys, customize default reply tones, edit custom instructions, alter system prompts, and toggle appearance preferences.

---

## 🛠️ Tech Stack

- **Core**: React 18, TypeScript, Tailwind CSS, PostCSS
- **Bundler**: Vite 5
- **Extension Spec**: Manifest V3 (MV3)
- **APIs**: OpenAI API, Google Gemini API (v1beta)
- **Chrome APIs**: Storage Sync, Runtime Messaging, Scripting

---

## 📦 Getting Started & Installation

### Prerequisites

Make sure you have Node.js (version 18+ recommended) and npm installed.

### 1. Clone the Repository

```bash
git clone https://github.com/basitaminbhatti/AinReply.git
cd AinReply
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Build the Extension

Run the build script to compile the extension. This compiles the options/popup pages as ES Modules and bundles the content script as an IIFE (required by Chrome's content script sandbox).

```bash
npm run build
```

The output build will be created in the `dist/` directory.

### 4. Load the Extension into Chrome

1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Toggle the **Developer mode** switch in the top-right corner.
3. Click on the **Load unpacked** button in the top-left.
4. Select the `dist/` folder inside your cloned `AinReply` project directory.
5. The **AinReply** icon will now be visible in your extensions bar!

---

## 📖 How to Use

1. Click the **AinReply** extension icon in your toolbar and select **Settings** (or right-click the icon and choose *Options*).
2. Enter your **Google Gemini API Key** (available at [aistudio.google.com](https://aistudio.google.com)) or **OpenAI API Key** (available at [platform.openai.com](https://platform.openai.com)).
3. Select your preferred default AI model (e.g., `gemini-3.5-flash`).
4. Click **Save API Settings**.
5. Navigate to [X.com](https://x.com) and browse your feed.
6. A custom **AinReply** button will appear below every tweet. Click it to open the AI Reply Generator, select a tone, edit/enhance, and insert it directly!

---

## ⚡ Quota & Billing Troubleshooting

If you encounter `Quota Exceeded` or `limit: 0` error messages (even with a Pro Google account):
- Make sure your Google AI Studio API key belongs to a Google Cloud project with an active billing account linked. You can verify this in the [Google Cloud Billing Console](https://console.cloud.google.com/billing).
- Use **`gemini-3.5-flash`** or **`gemini-2.5-flash`** models, which are optimized for billing-enabled keys.
- Free tier keys without a linked billing project may experience strict rate limits or zero allocations on certain model versions.

---

## 📂 Project Structure

```
AinReply/
├── dist/                    # Compiled production output loaded in Chrome
│   ├── manifest.json
│   ├── background.js        # Service worker for API proxying
│   ├── content.js           # Content script (IIFE)
│   ├── content.css          # Injected button styles
│   ├── popup.html           # Mini dropdown popup
│   ├── options.html         # Settings UI page
│   └── icons/               # Extension icons
├── src/                     # Source code files
│   ├── background/          # Extension service worker
│   ├── content/             # DOM parser and modal renderer
│   ├── components/          # Reusable React components
│   ├── hooks/               # Chrome Storage and AI interaction hooks
│   ├── services/            # API Clients (OpenAI & Gemini)
│   ├── utils/               # Prompts and DOM utilities
│   └── types/               # TypeScript definitions
├── package.json
├── vite.config.ts           # Bundler config for popup, options, background
└── vite.content.config.ts   # Bundler config for Content Script (IIFE format)
```

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
