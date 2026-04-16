# FocusLock 🔒

> **No progress = No access.**  
> A productivity and accountability app that blocks distracting apps until you prove you've completed your tasks.

---

## What is FocusLock?

FocusLock is an Android mobile application designed to help students stay disciplined by enforcing task completion before granting access to distracting apps like Instagram, TikTok, or games.

Unlike other blocker apps that rely on timers or honor systems, FocusLock uses **AI-powered proof verification** — you must submit real evidence (a screenshot or photo) that your task is done. The AI checks it. Only then are your apps unlocked.

---

## Features

### ✅ Task Types

- **Manual Task** — Mark complete via a confirmation modal
- **AI-Verified Task** — Submit a screenshot or in-app photo as proof, verified by GPT-4o Vision

### 🔒 App Blocking

- Blocks selected apps via Android Accessibility Services & Device Admin API
- **Strict Mode** — No bypass. No skip. No exceptions.
- **Soft Mode** — Skip button available per task for flexibility

### 🤖 AI Verification

- Upload a **screenshot** (e.g., completed online test result)
- Capture a **photo in-app** (e.g., handwritten notes, paper exam)
- EXIF metadata checked locally to confirm proof is from today
- Powered by **OpenAI GPT-4o Vision** — bring your own API key

### 🔐 Strict Mode Security

- PIN-protected strict mode
- Recovery via encrypted file export or security questions
- API key stored locally using Android Keystore — never sent to any server

### ⏰ Scheduling

- Define a daily active window (e.g., 10:00–22:00)
- If tasks aren't completed by end of window → full-day block activates
- Block **carries over** to the next day until tasks are done

### 🔔 Notifications

- Reminders for upcoming task deadlines
- Alerts when the active window is about to end

---

## Tech Stack

| Component       | Technology                                        |
| --------------- | ------------------------------------------------- |
| Language        | JavaScript / TypeScript                           |
| Framework       | React Native                                      |
| Database        | expo-sqlite / react-native-mmkv                   |
| App Blocking    | Native Kotlin module (RN bridge)                  |
| Blocking APIs   | Android Accessibility Services + Device Admin API |
| AI Verification | OpenAI GPT-4o Vision API                          |
| Secure Storage  | react-native-keychain / expo-secure-store         |
| Notifications   | expo-notifications                                |
| Camera          | expo-camera / react-native-vision-camera          |
| Metadata        | react-native-exif                                 |

---

## Architecture

```
User → FocusLock App (React Native / Android)
           ├── Task Manager (local SQLite database)
           ├── Blocking Engine (native Kotlin bridge)
           │     ├── Android Accessibility Services
           │     └── Device Admin API
           ├── Verification Module
           │     ├── In-app Camera
           │     ├── Screenshot Upload
           │     ├── EXIF Metadata Checker (local)
           │     └── GPT-4o Vision API (OpenAI)
           ├── Notification Scheduler (WorkManager)
           └── Settings & Security (Android Keystore)
```

---

## Privacy

FocusLock is designed with privacy as a core principle:

- ✅ No backend server
- ✅ No account required
- ✅ All data stored locally on your device
- ✅ API key stored in Android Keystore (encrypted, on-device only)
- ✅ The only external request is to the OpenAI API using **your own key**

---

## Getting Started

### Prerequisites

- Node.js 18+
- React Native CLI or Expo
- Android Studio (for emulator or device testing)
- An OpenAI API key with GPT-4o Vision access

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/focuslock.git
cd focuslock

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Running on Android

```bash
npx expo run:android
```

> **Note:** App blocking features require a physical Android device. The Accessibility Services and Device Admin API do not function correctly on emulators.

### API Key Setup

1. Open FocusLock on your device
2. Go to **Settings → API Key**
3. Enter your OpenAI API key
4. Your key is stored locally and never leaves your device

---

## Known Limitations

| Limitation                        | Details                                                                                                                      |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Android safe mode                 | Rebooting into safe mode disables Accessibility Services, bypassing blocks. This is an accepted Android platform limitation. |
| iOS not supported                 | iOS restrictions (Screen Time API) prevent the same blocking approach. iOS support is planned for a future version.          |
| EXIF metadata                     | Some screenshots may not contain EXIF data. Device timestamp is used as a fallback.                                          |
| AI verification requires internet | The proof verification step requires an active connection to the OpenAI API.                                                 |

---

## Roadmap

- [x] Project specification
- [ ] Phase 1 — UI design and navigation
- [ ] Phase 2 — Task management and local database
- [ ] Phase 3 — Native Kotlin bridge and blocking engine
- [ ] Phase 4 — AI verification module
- [ ] Phase 5 — Strict mode PIN and recovery
- [ ] Phase 6 — Notifications and scheduling
- [ ] Phase 7 — Testing, polish, Play Store release
- [ ] Future — Timer task type
- [ ] Future — One-time (non-recurring) tasks
- [ ] Future — iOS support

---

## Contributing

This is currently a personal project. Contributions, suggestions, and bug reports are welcome once the MVP is released. Feel free to open an issue to start a discussion.

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

_Built by a student, for students. 📚_

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

*Built by a student, for students. 📚*
