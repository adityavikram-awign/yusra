# DiaCare AI

A multilingual (English, Hindi, Marathi) medicine reminder and diabetes education web app for adults with type 2 diabetes. Built as the intervention for the study *"Effectiveness of a Multilingual AI-Based Medication Reminder and Educational Intervention on Medication Adherence Among Patients with Type 2 Diabetes Mellitus"* (Department of PSM, Parbhani Medical College, RP Hospital and Research Institute).

## Features

- **Today:** progress ring, next dose, and a timeline of doses grouped by morning, afternoon, evening and night. Tap ✓ (taken) or ✕ (missed).
- **Reminders:** an in-app alert, sound, spoken message, vibration and phone notification at each dose time while the app is open or in the background.
- **Medicines:** patients add their own medicines, doses and times.
- **Learn:** six lessons with read-aloud, plus general diet and activity guidance.
- **Ask:** an AI assistant (Google Gemini) that answers in the patient's language. It never gives dose advice and refers emergencies to 108 / 112. Without an API key it answers from the lessons.
- **Progress:** 7-day adherence, adherence since enrolment, a 14-day chart, and a "Study day X of 28" counter.
- **Research tools:** study code and enrolment date, app-use counts (days opened, doses answered, lessons opened, questions asked), and two CSV exports: the dose log and the usage log. These give the engagement data for the study's secondary outcomes.
- Installable on the phone home screen (PWA) and works offline after the first visit.

Data is stored only on the patient's own phone (browser localStorage), under the study code. The chat sends only the typed question, recent chat turns and the language to the AI. No name, phone number, study code or medicine list is sent, and the text of questions is not stored in the usage log.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Page layout and styles |
| `app.js` | App logic |
| `content.js` | All patient-facing text in three languages. Edit wording here |
| `api/chat.js` | Vercel serverless function that calls Gemini, keeping the API key secret |
| `sw.js`, `manifest.webmanifest`, `icon.svg` | Offline support, home-screen install, icon |

No build step and no npm packages are needed.

## Deploy on Vercel

1. Create a new GitHub repository and upload all these files (keep the `api` folder).
2. Go to [vercel.com](https://vercel.com), sign in with GitHub, click **Add New → Project**, and import the repository. Leave Framework Preset as **Other**. Click **Deploy**.
3. Turn on the AI assistant:
   - Get a free API key at [Google AI Studio](https://aistudio.google.com/apikey).
   - In Vercel, open the project → **Settings → Environment Variables**, add `GEMINI_API_KEY` with your key.
   - Optional: add `GEMINI_MODEL` to use a different Gemini model (default `gemini-2.5-flash`).
   - Go to **Deployments**, open the menu on the latest one, and click **Redeploy**.
4. Open the site on a phone. In Chrome, use **Add to Home screen** so it works like an app.

Check the green dot under the chat box: "AI assistant is on" means the key works.

## Run locally

Any static server works, for example:

```bash
npx serve .
```

The AI chat needs Vercel (or `npx vercel dev` with the env variable set). Locally it falls back to lesson-based answers.

## Using it in the study

At enrolment (intervention group only): open the site on the participant's phone, choose their language, add their medicines from the prescription, then in **Progress** enter the study code and enrolment date. Turn on dose reminders and allow notifications. At the week-4 visit, open **Progress** and use the two Copy buttons to paste the dose log and usage log into the study sheet.

## AI service and privacy

On Gemini's unpaid tier, Google may use prompts and responses to improve its products and human reviewers may read them. For the study, enable Cloud Billing on the Google project (paid data handling) and get the AI service approved by the IEC. If it is not approved, leave `GEMINI_API_KEY` unset: the assistant then answers only from the approved lessons.

## Limitations

- A website cannot ring when the phone's browser is fully closed. Ask participants to keep notifications on and the app open in the background, and install it to the home screen.
- Medical content must be reviewed by the study guide and a diabetologist, and translations checked by native speakers, before use with patients.
- The AI gives general education only and does not replace the doctor.
