# International-Mobility-Platform

## Getting Started

### Prerequisites
- [Docker](https://www.docker.com/) and Docker Compose
- Node.js 22, as pinned in `.nvmrc` (only needed if you want to run the app outside Docker)

### Run everything with Docker (recommended)

To start the whole application, here's the command :
```
docker compose up -d --build
```

To stop everything (stop Docker, remove volumes and network), here's the command :
```
docker compose down -v
```