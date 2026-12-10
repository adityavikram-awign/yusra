# DiaCare AI

A multilingual (English, Hindi, Marathi, Urdu) diabetes companion web app for adults with type 2 diabetes. Built as the intervention for the study *"Effectiveness of a Multilingual AI-Based Medication Reminder and Educational Intervention on Medication Adherence Among Patients with Type 2 Diabetes Mellitus"*, Department of Community Medicine (PSM), Parbhani Medical College, RP Hospital and Research Institute.

Researcher: Yusra Tadkal, +91 90284 45247. Guide: Dr. Vivek Kulkarni.

## Features

- **Home:** greeting, study day, progress ring, next dose with countdown, refill / doctor-visit / low-sugar alerts, quick actions, tip of the day.
- **Medicines:** add, edit and remove medicines, before/after food, tablets in stock with "days left" and refill, Google Calendar and .ics export so reminders ring even when the app is closed.
- **Reminders:** in-app alert with "Mark as taken" and "Remind in 10 min", sound, spoken reminder, vibration and phone notification.
- **Health:** blood sugar log with colour bands and chart, healthy-habit checklist, next doctor visit.
- **Learn:** six lessons with read-aloud, healthy plate, sample Indian meal day, weekly activity plan.
- **Ask:** chat by typing or by voice (Chrome), answers read aloud, 27-topic built-in answer library in all four languages, plus Google Gemini when an API key is set.
- **SOS:** one-tap calls to 108, 112 and a saved emergency contact, low-sugar first aid, when to go to hospital.
- **Settings:** language, text size, reminders, notifications, voice speed, install as app, emergency contact.
- **About the study:** study title, purpose, researcher contact and disclaimer. A footer with the researcher's name and number is on every screen.
- **Research:** study code, enrolment date, study day 1 to 28, adherence, usage counts, CSV export of dose log and usage log.

All data stays on the phone (browser storage). The chat sends only the typed question, recent chat turns and language to the AI. No name, phone number, study code or medicine list is sent.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Layout and styles |
| `app.js` | App logic |
| `content.js` | Interface text, lessons and diet guidance in four languages |
| `kb.js` | Chatbot answer library (27 topics, four languages); also used by the server as background facts for the AI |
| `api/chat.js` | Vercel function that calls Gemini and keeps the API key secret |
| `sw.js`, `manifest.webmanifest`, `icon*.png`, `icon.svg`, `apple-touch-icon.png` | Offline support, install as app, icons |

No build step and no npm packages.

## Deploy on Vercel

1. Upload all files to the GitHub repo, keeping the `api` folder.
2. In Vercel: Add New > Project > import the repo > Framework: Other > Deploy.
3. Settings > Environment Variables: add `GEMINI_API_KEY` (free key from Google AI Studio). Optional: `GEMINI_MODEL`.
4. Deployments > Redeploy. The green dot under the chat shows when the AI is on.

## Notes

- Reminders inside the app work while it is open or in the background. For reminders when the app is fully closed, use the calendar buttons on the Medicines screen.
- Voice input needs Chrome. Spoken answers need a voice for that language installed on the phone (Settings > Text-to-speech).
- Urdu is extra to the IEC protocol (English, Hindi, Marathi). Keep it for the demo, or get the IEC to approve it before using it with participants.
- All medical text must be reviewed by the study guide, and translations checked by native speakers, before use with patients.
- On Gemini's free tier, Google may use prompts to improve its products. Turn on billing for the study, or leave the key unset to use the built-in answers only.
