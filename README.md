# NEXFIND

NEXFIND is an Android-first media discovery app for searching images and videos through supported provider APIs. The interface uses an elegant black/charcoal palette with a subtle purple accent.

## Repository layout

- `android/`: Kotlin + Jetpack Compose Android client (package `com.nexfind.app`, minimum Android 8.0 / API 26).
- `backend/`: Node.js 20+, TypeScript, and Fastify search API.
- `.github/workflows/android-backend-ci.yml`: CI build for the backend and Android debug APK.

## Backend setup

1. Install Node.js 20 or newer.
2. Copy `backend/.env.example` to `backend/.env`.
3. Add API keys for Pixabay and/or Pexels. Openverse image search does not require a key.
4. Run:

```sh
cd backend
npm install
npm run dev
```

The API listens on port 3000 by default. Check `GET /health`. Search with `GET /api/search?q=mountains&type=images&safe_search=true`.

## Android build

Open the `android/` directory in Android Studio with JDK 17 and Android SDK 35, then run the Gradle task `:app:assembleDebug`. GitHub Actions also builds the debug APK and uploads it as the `nexfind-debug-apk` artifact when CI succeeds.

In the app, open Settings and set the backend URL to the reachable HTTPS URL of your deployed API. For a local test, use the computer's LAN IP and port 3000; `10.0.2.2` is only the Android emulator's host alias and is not the phone's own Termux address.

## Providers and limitations

- Openverse: image search, no API key.
- Pixabay: image and video search, API key required.
- Pexels: image and video search, API key required.

Search coverage depends on the enabled providers, their APIs, quotas, and terms. This is not a crawler for the entire internet. Safe Search defaults to on. Check provider licenses and terms before reusing or downloading media. The app does not bypass access controls or support private, non-consensual, or illegal media.

## Project status

Initial Android search interface, configurable API URL, provider-backed backend, and CI build workflow are committed. A successful CI run, provider API-key configuration, backend deployment, and real-device end-to-end test are still required before calling the app release-ready.
