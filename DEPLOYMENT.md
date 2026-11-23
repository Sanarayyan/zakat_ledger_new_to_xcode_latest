# Deployment readiness

## Shared frontend and mobile build

The app has no backend and no sign-in. Zakat calculations and history are calculated and stored on the user's phone.

1. Copy `.env.example` to `.env.production`.
2. Configure VersionHub (the only required release settings):
   - `VITE_VERSIONHUB_URL` is the public HTTPS `/api/v1/version-check` endpoint.
   - `VITE_VERSIONHUB_APP_KEY` matches one configured `MOBILE_VERSION_API_KEYS` value.
   - `VITE_VERSIONHUB_APPLICATION_NAME` matches the VersionHub release records (default `muslim-plus`).
3. Run `npm ci`, `npm run test:rating`, and `npm run mobile:sync` to test, build once, and copy the same web application into iOS and Android.

## iOS handoff

1. Install the latest supported Xcode and select it with `xcode-select`.
2. Run `npm run ios:open`.
3. Configure the Apple developer team, bundle signing, capabilities, and App Store distribution profile.
4. Confirm location and notification permission prompts on a real iPhone.
5. Archive in Xcode, validate the archive, and upload it to App Store Connect/TestFlight.

The iOS bundle ID is `com.muslimplus.app`.

## Android handoff

1. Install Android Studio, its bundled JDK, Android SDK 36, and the platform build tools.
2. Run `npm run android:open` and allow Android Studio to complete Gradle sync.
3. Confirm the package ID `com.muslimplus.app` is available in Google Play Console.
4. Create or securely obtain the upload keystore. Do not commit keystore files or passwords.
5. Configure release signing outside source control, then create a signed Android App Bundle (`.aab`).
6. Test location, notification permissions, Qibla sensors, audio, Zakat history (stored on the phone), and process restoration on real Android devices.
7. Upload the `.aab` to an internal testing track before production rollout.

Android supports API 24 and newer and targets API 36. Release builds reject cleartext HTTP traffic, so `VITE_VERSIONHUB_URL` must use HTTPS.

The frontend must be rebuilt after changing any `VITE_*` value. A physical phone cannot use `localhost` to reach VersionHub.

## Release gate

- Confirm all app tests pass (`npm test`).
- Confirm the production frontend build succeeds.
- Test Zakat calculate/history/delete (on the phone), location permission, notifications, audio, and offline/error states on a real iPhone.
- Repeat the same acceptance test on at least one Android phone and one current emulator image.
- Supply App Store privacy details for location, notifications, and network services (no accounts; Zakat data is not collected).
- Complete Google Play Data Safety and content declarations.
- Confirm VersionHub returns `no_action`, `optional`, and `mandatory` correctly for both platforms.
- Confirm optional updates can be dismissed and mandatory updates cannot be dismissed.
- Test native rating prompts from TestFlight/App Store development and Google Play internal testing; sideloaded Android APKs are not reliable for this API.

Rating and application-version behavior use the translated reusable review service and VersionHub API.
