# Nebraska

**Nebraska** is an update manager for [Flatcar Container Linux](https://www.flatcar.org/), built with **React**, **Vite**, and **Ant Design** with an Ant Design Pro-style administration layout.

## Features

- ⚛️ React + Vite
- 🎨 Ant Design / Ant Design Pro-style administration UI
- 🌐 i18n with i18next
- 🧪 Testing with Vitest
- 🧼 Linting & formatting via ESLint + Prettier
- 📖 Storybook for isolated UI development

## Getting Started

Install dependencies:

```bash
npm install
```

Start the backend:

```bash
docker run --rm -d --name nebraska-postgres-dev -p 5432:5432 -e POSTGRES_PASSWORD=nebraska postgres && \
    sleep 10 && \
    psql postgres://postgres:nebraska@localhost:5432/postgres -c 'create database nebraska;' && \
    psql postgres://postgres:nebraska@localhost:5432/nebraska -c 'set timezone = "utc";'
make run-backend
```

Run the development server:

```bash
npm run dev
```

Run tests:

```bash
npm test
```

Run Storybook:

```bash
npm run storybook
```

Build for production:

```bash
npm run build
```

## E2E tests

See [E2E Playwright tests](./e2e/README.md).

## Lint and format

```bash
npm run lint
npm run format
```
