# Handover to the deploy team — Muslim Plus (11 Nov 2026)

Start here. It says what the code contains, how to build it, and what your team needs to set up.
For full details, see [DEPLOYMENT.md](DEPLOYMENT.md) and [FINAL_RELEASE_ACCEPTANCE_REPORT.md](FINAL_RELEASE_ACCEPTANCE_REPORT.md).

## 1. What is in this code

- iOS and Android app (Capacitor, React). App ID on both stores: `com.muslimplus.app`.
- **No backend and no sign-in.** Zakat calculations and history are worked out and saved **on the user's phone** (removed 23 Nov 2026). Nothing needs to be hosted.
- Versions: Android 1.0.3 (build 4), iOS 1.0 (build 1). Raise these numbers before each store upload.
- Latest QA round (11 Nov 2026): 11 UI bugs found and fixed, all 35 browser checks pass. Details: `QA_DOCUMENTATION/CURRENT_RUN_SUMMARY.md`.
- Zakath Ledger is intentionally **Coming Soon** (hidden in the app).

## 2. Checks done by the developer (11 Nov 2026)

| Check | Result |
|---|---|
| App unit tests (`npm test`) | 156 pass, 0 fail (re-run 23 Nov 2026 after removing the backend) |
| Local security scan (Shannon) | No injection, XSS or SSRF found (scan ran while the backend still existed; the backend has since been removed) |
| Android debug APK build | Pass |
| iOS build (Simulator, unsigned) | Pass |
| Phone testing of this build (test build, iPhone via Xcode + Android APK) | **Pass** — owner reported on 11 Nov 2026 that both phones work properly; no failures reported. Checklist: `PHONE_TEST_CHECKLIST.md` |
| Store-mode build on phones (placeholder settings, Android release APK, iPhone Release) + Adhan stop from notification | **Pass** — owner, 11 Nov 2026 (checks P1–P9) |

## 3. Tools needed

- **Node 22 or newer.** Older Node (20) makes the copy-to-phone step fail without stopping the build.
- Xcode (current), Android Studio with SDK 36 and its Java.

## 4. Build commands

```sh
npm ci
npm test
# Production: create .env.production first (see section 5)
npm run mobile:sync          # builds the web app and copies it into iOS and Android
npm run ios:open             # archive and upload from Xcode
npm run android:open         # build a signed .aab from Android Studio
```

`npm run mobile:sync:device-test` makes the **test build** used for phone testing. Never upload the test build to a store.

**Store build vs test build (important):**
- Git contains **no built app files**. Xcode and Android Studio get the app only when you run a sync command.
- Always run `npm run mobile:sync` (with `.env.production`) right before archiving or building the `.aab`.
- The store build removes all test items automatically: the "DEVICE TEST BUILD — local testing only" note, the test Adhan buttons, the VersionHub test note and the local tester account. This was checked on 11 Nov 2026 with a production build that used placeholder settings.
- **Quick check before upload:** open Settings in the store build. If you see "DEVICE TEST BUILD", it is the wrong build. Run `npm run mobile:sync` again.

## 5. What your team must supply (app can't go live without these)

**App settings (`.env.production`, see `.env.example`)**
- `VITE_VERSIONHUB_URL` — HTTPS address of the update-popup service (the build refuses http or localhost)
- `VITE_VERSIONHUB_APP_KEY`, `VITE_VERSIONHUB_APPLICATION_NAME` — update-popup service
- That's all. There is no backend address, no Google sign-in and no server to set up.

**Signing and stores**
- Android upload keystore (kept outside git) and Play Console app
- Apple team, certificates and App Store profile for `com.muslimplus.app`
- Privacy policy, store listings, screenshots, Data Safety / App Privacy forms. With no accounts and no server, Zakat data never leaves the phone (it isn't collected), and there is no account-deletion requirement. "Delete app data" in Settings clears everything on the phone.

**Update popup (VersionHub), for each release**
- In VersionHub, add the new version for app `muslim_plus`, once for `android` and once for `ios`.
- Mark it **optional** (user can tap "Later") or **mandatory** (user must update before using the app).
- Give the store link. The app only opens these exact forms:
  - Android: `https://play.google.com/store/apps/details?id=com.muslimplus.app`
  - iOS: `https://apps.apple.com/app/id<APP_STORE_ID>`
- If VersionHub is down or offline, the app opens normally (no popup, no crash).

**Ratings (no setup needed)**
- Uses the phone's own rating popup (Google / Apple). No server, key or setting.
- Never asks on the first app open. From the 2nd open on, it asks after: 3rd Prayer Times visit, Qibla found, Tasbih finished, 3 Quran opens, a Zakat calculation, 3 favourite duas, or 3 app opens / 1 day.
- Waits 60 days after asking (30 days if the popup failed). Google and Apple may still skip it (Apple: max 3 times a year).
- "Rate this app" button on the More page: Android opens the Play Store page; iOS shows Apple's popup. **Send us the App Store ID** so the iOS button can open the App Store review page instead.
- Testing: Android shows the real popup only when installed from Play **Internal testing**. iOS **TestFlight never shows it**; only the live App Store version does.

## 6. Open decisions for the owner (not code bugs)

- **Malayalam text:** about 32 new Malayalam labels were added in this round. A native speaker should check them.
- Suggestions from QA (not bugs): bottom bar is hidden on Quran, Tasbih and Qibla; Qibla could show a number when there's no compass.

## 7. Known limits (by design)

- Reminders cover up to 7 days; the user must open the app (online) to refill them.
- Zakat history is kept only on the phone: deleting the app or changing phones loses it (a phone backup may bring it back).
- iOS plays a short (about 25 seconds) Adhan alert. Android plays the full Adhan with a Stop button.
- Android needs the "Alarms & reminders" permission for an on-time Adhan.
