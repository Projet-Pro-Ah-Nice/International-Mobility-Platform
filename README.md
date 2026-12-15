# International-Mobility-Platform

[![CI](https://github.com/Projet-Pro-Ah-Nice/International-Mobility-Platform/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/Projet-Pro-Ah-Nice/International-Mobility-Platform/actions/workflows/ci.yml)

## Getting Started

### Prerequisites

- [Docker](https://www.docker.com/) and Docker Compose
- Node.js 22.13+ (only needed if you want to run the app outside Docker)
- [Expo Go](https://expo.dev/go) on your phone (only needed for the mobile app)

### Run everything with Docker (recommended)

To start the whole application, here's the command :

```
docker compose up -d --build
```

To stop everything (stop Docker, remove volumes and network), here's the command :

```
docker compose down -v
```

### Run the mobile app

The mobile app does not run in Docker. Your phone and your computer must be on the same Wi-Fi.

Copy `mobile/.env.example` to `mobile/.env` and set `EXPO_PUBLIC_API_URL` with your computer's local IP (not `localhost`), for example `http://192.168.1.42:3000`.

To start the mobile app, here's the command :

```
cd mobile
npm install
npx expo start
```

Then scan the QR code with Expo Go.

### Build the Android APK

The APK is built in the cloud with [EAS Build](https://docs.expo.dev/build/introduction/), an [Expo account](https://expo.dev/signup) is needed.

The API URL is set at build time from the EAS `preview` environment (`mobile/.env` is not sent to the build). To set it, here's the command :

```
cd mobile
npx eas-cli@latest login
npx eas-cli@latest env:set --environment preview --name EXPO_PUBLIC_API_URL --value "http://<your-ip>:3000" --visibility plaintext
```

The same command is used to change it later.

To build the APK, here's the command :

```
npx eas-cli@latest build -p android --profile preview
```

Once the build is done, download the APK from the link given in the terminal and install it on your phone.

## AI usage

AI tools are allowed in this project. This section lists which tools we use and what for (code, tests, documentation, university descriptions, data research).

| Tool | Used for |
|---|---|
| Claude Code | DevOps: CI/CD workflows, Discord notifications, repository conventions and their documentation |

Rules we follow:
- AI-generated code and content go through the same pull request review, tests and lint as everything else.
- Every team member can explain any part of the code, including the parts written with AI.
- Data produced by an AI (descriptions, cost of living, coordinates…) is checked against a real source, and that source is cited. No invented data is presented as real.
