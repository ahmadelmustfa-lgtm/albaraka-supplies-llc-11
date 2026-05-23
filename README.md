# Albaraka Supplies LLC — API

Inventory and order management REST API built with Node.js, Express, and Sentry.

## Quick Start

```bash
npm install
cp .env.example .env   # add your SENTRY_DSN
npm run dev
```

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /health | Health check |
| GET | /api/products | List all products |
| GET | /api/products/:id | Get product by id |
| POST | /api/products | Create product |
| GET | /api/orders | List all orders |
| GET | /api/orders/:id | Get order by id |
| POST | /api/orders | Create order |

## Debugging

See [CLAUDE.md](CLAUDE.md) for the Sentry stack trace analysis workflow.

```bash
# Analyze a Sentry stack trace before touching any code
node scripts/analyze-sentry.js sentry-event.json
```

## Tests

```bash
npm test
```
