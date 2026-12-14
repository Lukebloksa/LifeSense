# LifeSense
Maturitní projekt: měření a vizualizace dat o prostředí.

## Stack
- Backend: Spring Boot 4, Java 21, Gradle (Kotlin DSL), MySQL 8.4, Flyway, JWT
- Frontend: React + Vite v `client/`

## Spuštění
- DB: `docker compose -f docker/dev/docker-compose.yml up -d` (MySQL 8.4.7, port 3307)
- Backend: `./gradlew bootRun` (Windows: `gradlew.bat bootRun`), potřebuje `JWT_SECRET` (env nebo `.env`)
- Frontend: `cd client && npm run dev` (localhost:5173)

## Konvence
- Controllery nikdy nevrací entity. Vstup = `models/form`, výstup = `models/view` (Java records), mapování přes MapStruct v `mappers/`.
- Přihlášený uživatel se bere z JWT (`Authentication.getName()` = email), nikdy z URL.
- Migrace (Flyway, `src/main/resources/db/migra`): když je dělá AI, nechá si je vygenerovat a před použitím je zkontroluje a schválí uživatel.
- Soubory mají CRLF konce řádků.

## Práce
- Malé kroky, každou změnu krátce vysvětlit.
- Každý commit pushnout, ale před pushem ukázat výsledek uživateli. `client/package-lock.json` necommitovat.
- `jwt.expiration` je teď testovací hodnota, před odevzdáním vrátit na `86400000`.
