# Hotel Offer Orchestrator

Backend assessment implementation using Node.js 22, TypeScript, Express, Temporal, Redis and Docker Compose.

## Quick start

Install Docker Desktop with Compose, start Docker, then run from this directory:

```sh
docker compose up --build -d
docker compose ps
docker compose logs -f api worker
```

Wait for API and worker startup. API: http://localhost:3000. Stop with `docker compose down` (add `-v` to remove the database volume).

## API

- `GET /supplierA/hotels?city=delhi` and `GET /supplierB/hotels?city=delhi`: mock supplier listings; omit city for all listings.
- `GET /api/hotels?city=delhi`: four unique offers, sorted by price (Royal Palace 4500, Holtin 5340, Radison 5900, Taj 7500).
- `GET /api/hotels?city=delhi&minPrice=5000&maxPrice=6000`: Holtin and Radison. Bounds are inclusive; either bound can be omitted.
- `GET /api/hotels?city=unknown`: empty array.
- `GET /health`: both suppliers' health; HTTP 503 if degraded.

Each offer has `name`, `price`, `supplier`, `commissionPct`. Missing city, invalid price or reversed price bounds return HTTP 400. Both suppliers failing returns HTTP 503. One supplier failing returns available offers.

## Architecture

Express starts a Temporal workflow per search. Two HTTP activities run concurrently with bounded retries. The deterministic workflow deduplicates normalized hotel names, keeping the lowest price (Supplier A wins ties). A separate activity stores all best offers in a Redis sorted set scored by price; Redis ZRANGEBYSCORE performs filtering. Per-run keys prevent concurrent requests from interfering and expire after one hour. Redis does not represent empty sorted sets as keys. Temporal uses PostgreSQL internally for persistence. The API and worker run separately from the same Docker image.

## Testing

Import `postman/HotelAPI.postman_collection.json` into Postman and run the collection. The default base URL is localhost:3000. Unit tests: `npm install` then `npm test`. To simulate supplier failure in PowerShell: `$env:SUPPLIER_A_DOWN='true'; docker compose up -d --force-recreate api`. Check health and search, then set it to `false` and recreate API again.

## Deployment

On a Docker-enabled Linux host, clone the repository and run `docker compose up --build -d`. Expose the API through an HTTPS reverse proxy, keep Redis, PostgreSQL and Temporal private, and configure production credentials, authentication, resource limits and backups before public use. This is an assessment/demo configuration, not a hardened production deployment.

## Verification status

Comparison unit tests can run independently. Full Docker/Temporal/Redis integration requires Docker and npm dependency access; verify the collection locally before submission. No hosted deployment is included.
