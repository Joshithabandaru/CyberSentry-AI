# CyberSentry AI

**A browser-based cybersecurity awareness tool that reviews suspicious messages, emails and links using transparent text-pattern checks.**

Paste in text you received, get a risk score from 0 to 100, review the indicators that were matched, and see practical next steps. The standalone repository version runs in your browser and stores investigation history in browser `localStorage`.

**Live demo:** https://cybersentry-ai-o09fnv.v2.appdeploy.ai/

> **Important:** This is a preliminary awareness aid, not a malware scanner or a definitive security verdict. It uses fixed pattern-matching rules; it does not use an AI model in this standalone repository version.

---

## Contents

- [Features](#features)
- [How the risk score works](#how-the-risk-score-works)
- [Sample inputs and results](#sample-inputs-and-results)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Limitations](#limitations)
- [Roadmap](#roadmap)
- [Author](#author)

## Features

| Feature | What it does |
|---|---|
| Message review | Checks pasted message text for common warning signs. |
| Email review | Checks pasted email text, including sender and subject text if provided. |
| URL review | Checks a URL as text. It does **not** open or visit the URL. |
| Risk assessment | Displays a Low, Medium or High level, a score out of 100 and an assessment category. |
| Indicators | Shows the matched warning signs, their severity and an explanation. |
| Recommendations | Provides practical safety suggestions based on common cybersecurity practices. |
| Sample inputs | Loads sample message, email and URL text for trying the tool. |
| Report export | Downloads the current assessment as `cybersentry-report.txt`. |
| Investigation history | Saves assessments in browser `localStorage`; users can search, reopen and delete entries. |
| Overview dashboard | Displays investigation count, high-risk count and latest review date. |
| Learn | Provides short awareness guides on phishing, social engineering, suspicious links and credential theft. |

## How the risk score works

The app uses the following fixed pattern checks in `frontend/src/App.jsx`. It does not call an AI service or threat-intelligence API.

| Check | Severity | Points | Example triggers |
|---|---:|---:|---|
| Urgency or pressure language | High | +25 | `urgent`, `immediately`, `suspended`, `blocked`, `expire`, `act now`, `within N minutes` |
| Sensitive information reference | High | +25 | `password`, `passcode`, `OTP`, `verification code`, `card details`, `bank details`, `login`, `sign in` |
| Trusted organization reference | Medium | +13 | `bank`, `PayPal`, `Microsoft`, `Google`, `Amazon`, `delivery`, `tax`, `government`, `support`, `security team` |
| Link included | Medium | +13 | Any text matching an `http://` or `https://` URL |
| Shortened URL pattern | Medium | +13 | `bit.ly`, `tinyurl.com`, `t.co`, `goo.gl`, `cutt.ly` |
| No other pattern matched | Low | +3 | Displayed when none of the checks above matched |

The score starts at **12**, adds the points for every matching check, and is capped at **98**.

| Score | Displayed risk |
|---:|---|
| 0–34 | Low |
| 35–64 | Medium |
| 65–98 | High |

The app's category label is selected from the input text: it shows **Possible credential phishing** when the credential/OTP pattern matches, **Suspicious link review** when a URL is detected, and **Social-engineering review** otherwise.

These are simple keyword and pattern rules. A match is not proof of an attack, and no match is not proof of safety.

## Sample inputs and results

The following results follow the current rules in the source code:

| Sample | Expected result | Matched patterns |
|---|---:|---|
| `URGENT: Your bank account will be suspended today. Verify your details immediately at http://secure-bank-verify.example.com/login to avoid permanent blocking.` | **High — 88/100** | Urgency (+25), sensitive information (`verify` is not itself a trigger; `login` is) (+25), organization (`bank`) (+13), link (+13) |
| `http://secure-bank-verify.example.com/login?verify=account` | **Medium — 63/100** | Sensitive information (`login`) (+25), organization (`bank`) (+13), link (+13) |
| `From: Bank Security ... Your account will be locked in 30 minutes. Confirm your password and card details...` | **Medium — 50/100** | Sensitive information (+25), organization (`Bank`) (+13). The phrase `30 minutes` alone does not match the urgency rule. |
| `Lunch at 1pm tomorrow? See you at the canteen.` | **Low — 15/100** | No other pattern matched; the low-severity fallback adds +3 to the base score. |

Use **Load sample** on the Investigate page to populate the built-in examples.

## Tech stack

- **React 19** — user interface
- **Vite 6** — development server and production build
- **lucide-react** — interface icons
- **CSS** — styling
- **Browser localStorage** — local investigation history (`cs-history`)

There is no backend or database in this standalone repository version.

## Getting started

### Requirements

- Node.js 18 or newer
- npm

### Install and run

```bash
git clone https://github.com/Joshithabandaru/CyberSentry-AI.git
cd CyberSentry-AI/frontend
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### Available commands

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server. |
| `npm run build` | Creates the production build in `frontend/dist/`. |
| `npm run preview` | Locally previews the production build. |

## Project structure

```text
CyberSentry-AI/
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Pages, pattern checks, scoring and report export
│   │   ├── main.jsx       # React entry point
│   │   └── style.css      # Application styles
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Limitations

This repository contains the **standalone frontend demo**. It does not include the hosted AppDeploy version's backend, cloud database or server-side AI features.

CyberSentry AI in this repository:

- checks text against a small set of fixed patterns
- does not open or visit submitted URLs
- does not scan files or email attachments
- does not query live threat-intelligence or domain-reputation services
- cannot verify the identity of a sender
- cannot prove that content is safe or malicious

A **Low** result only means that these particular patterns were not found. It does not mean the message or URL is safe. Verify unusual requests through a separate trusted channel and use your email or messaging provider's reporting tools when appropriate.

Investigation history is stored in the current browser's local storage. Clearing browser site data or using another browser/device will not carry that history over.

## Roadmap

Possible future improvements:

- add tests for the scoring rules and sample cases
- detect lookalike domains and suspicious URL structures
- check sender-name and sender-address mismatches in pasted email headers
- support extracting text from QR codes and attachments
- optionally integrate a backend and reputable threat-intelligence services
- add clearer explanations of why each pattern matched

## Author

Built by **Joshitha** ([@Joshithabandaru](https://github.com/Joshithabandaru)) as a student startup MVP.
