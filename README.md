# NewspaperPlatform

A Persian-language digital newspaper platform built as an ASP.NET Core minimal API. It manages articles, newspaper editions, edition pages, and CSS-grid broadsheet layouts, while exposing public reader endpoints and editorial CMS operations.

## Overview

The repository currently contains a C#/.NET backend under `backend/`. The API provides:

- Public reader APIs for the latest published edition and article content.
- CRUD APIs for articles, editions, and edition pages.
- Editorial CMS APIs for articles, draft editions, page layouts, and publishing.
- SQL Server persistence through Entity Framework Core.
- Hybrid caching for public-reader and current-edition responses.
- Persian text normalization and Persian SQL Server collation support.
- Automatic seed data for a published Persian newspaper edition.
- OpenAPI documentation and Scalar UI in development.

## Technology Stack

| Area | Technology |
| --- | --- |
| Runtime | .NET 11 |
| API | ASP.NET Core Minimal APIs |
| Data access | Entity Framework Core 11 with SQL Server provider |
| Database | Microsoft SQL Server |
| Caching | Microsoft HybridCache |
| API documentation | ASP.NET Core OpenAPI and Scalar |
| JSON | System.Text.Json with enum string conversion |
| Solution format | `.slnx` |
| Primary language | C# |

NuGet packages:

- `Microsoft.AspNetCore.OpenApi` 11.0.0
- `Microsoft.EntityFrameworkCore.Design` 11.0.0
- `Microsoft.EntityFrameworkCore.SqlServer` 11.0.0
- `Microsoft.Extensions.Caching.Hybrid` 11.0.1
- `Scalar.AspNetCore` 3.2.1

## Repository Structure

```text
NewspaperPlatform/
├── backend/
│   └── Newspaper.Api/
│       ├── Common/                 # Persian text normalization
│       ├── Contracts/              # API request/response DTOs and mappings
│       ├── Data/
│       │   ├── Configurations/     # EF Core entity configurations
│       │   ├── Entities/           # Domain entities
│       │   ├── Extensions/         # Data seeding helpers
│       │   ├── IUnitOfWork.cs
│       │   ├── UnitOfWork.cs
│       │   └── NewspaperDbContext.cs
│       ├── Extensions/             # Persistence and service registration
│       ├── Features/               # Minimal API endpoint modules
│       │   ├── EditorialCms/       # Editorial/CMS endpoints
│       │   └── PublicReader/       # Public reading endpoints
│       ├── Migrations/             # EF Core migrations
│       ├── Properties/             # Launch settings
│       ├── Repositories/           # Repository interfaces and implementations
│       ├── appsettings.json
│       ├── appsettings.Development.json
│       ├── Newspaper.Api.csproj
│       └── Newspaper.Api.http
├── .editorconfig
├── .gitattributes
├── .gitignore
├── NewspaperPlatform.slnx
└── README.md
```

## Architecture

The project follows a small vertical-feature style with separation into entities, contracts, repositories, unit of work, and endpoint modules.

### Request flow

```text
HTTP request
    ↓
Minimal API endpoint / feature module
    ↓
IUnitOfWork → repository interfaces
    ↓
NewspaperDbContext / Entity Framework Core
    ↓
SQL Server
```

Some public reader endpoints query `NewspaperDbContext` directly and use `HybridCache` for frequently requested edition and article data.

### Core components

- **Endpoint modules**: map HTTP routes and orchestrate operations.
- **Contracts**: isolate API request/response shapes from persistence entities.
- **Entities**: define articles, editions, pages, slots, and edition statuses.
- **Repositories**: encapsulate common data-access operations.
- **Unit of work**: exposes repository services and commits changes transactionally through `SaveChangesAsync`.
- **EF Core configurations**: configure database mappings, relationships, and constraints.
- **Persian normalizer/interceptor**: normalizes Persian text and database write values.
- **Database seeder**: creates a default published edition and Persian seed articles.

### Domain model

#### Article

| Field | Type | Description |
| --- | --- | --- |
| `Id` | `Guid` | Unique article identifier |
| `Slug` | `string` | URL/article lookup identifier |
| `Headline` | `string` | Main headline |
| `Subheadline` | `string?` | Optional secondary headline |
| `Byline` | `string` | Author or contributor name |
| `Section` | `string` | News section |
| `Summary` | `string` | Short article summary |
| `BodyHtml` | `string` | Article HTML content |
| `HeroImageUrl` | `string?` | Optional hero image URL |
| `HeroImageCaption` | `string?` | Optional image caption |
| `EstimatedReadMinutes` | `int` | Estimated reading time |
| `IsPublished` | `bool` | Whether the article is publicly published |
| `CreatedAt` | `DateTime` | Creation timestamp |
| `PublishedAt` | `DateTime?` | Publication timestamp |

#### Edition

| Field | Type | Description |
| --- | --- | --- |
| `Id` | `Guid` | Unique edition identifier |
| `EditionCode` | `string` | Human-readable edition code |
| `MastheadTitle` | `string` | Newspaper name/title |
| `IssueDate` | `DateOnly` | Edition issue date |
| `Status` | enum | `Draft` or `Published` |
| `PublishedAt` | `DateTime?` | Publication timestamp |
| `Pages` | collection | Pages assigned to the edition |

#### EditionPage

| Field | Type | Description |
| --- | --- | --- |
| `Id` | `Guid` | Unique page identifier |
| `EditionId` | `Guid` | Parent edition identifier |
| `PageNumber` | `int` | Page position |
| `Slug` | `string` | Page route identifier |
| `Title` | `string` | Display title |
| `Slots` | collection | Broadsheet article slots |

#### BroadsheetSlot

| Field | Type | Description |
| --- | --- | --- |
| `SlotId` | `string` | Layout slot identifier |
| `SlotType` | `string` | `LeadBanner`, `StandardColumn`, or `SidebarBrief` |
| `ColumnStart` | `int` | CSS-grid starting column |
| `ColumnSpan` | `int` | CSS-grid column span |
| `RowOrder` | `int` | Layout row order |
| `ArticleId` | `Guid` | Referenced article |

## Prerequisites

- .NET 11 SDK
- Microsoft SQL Server
- Windows authentication or a valid SQL Server connection string
- Optional: Visual Studio 2022/2026 or VS Code

## Configuration

The default SQL Server connection is defined in `backend/Newspaper.Api/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "NewspaperDb": "Server=.;Database=NewspaperPlatformDb;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True"
  }
}
```

Override the connection string using an environment variable or user secrets:

```bash
cd backend/Newspaper.Api
 dotnet user-secrets init
 dotnet user-secrets set "ConnectionStrings:NewspaperDb" "Server=localhost;Database=NewspaperPlatformDb;User Id=YOUR_USER;Password=YOUR_PASSWORD;TrustServerCertificate=True"
```

No frontend project is currently included. CORS development access is configured for `http://localhost:3000`.

## Run the API

From the repository root:

```bash
dotnet restore NewspaperPlatform.slnx
dotnet run --project backend/Newspaper.Api/Newspaper.Api.csproj
```

HTTP profile:

- `http://localhost:5058`

HTTPS profile:

- `https://localhost:7076`
- `http://localhost:5058`

In Development, OpenAPI and Scalar are available through the running application's endpoints. Scalar is mounted at the application's root by `app.MapScalarApiReference()`; the OpenAPI document is mounted with `app.MapOpenApi()`.

## Database Setup and Seeding

On startup, the API:

1. Creates or updates the EF Core database context using the `NewspaperDb` connection string.
2. Runs EF Core seeding.
3. Ensures a seed edition and seed pages exist.
4. Adds missing seed articles.

The seed edition is a published edition (`روزنامهٔ سپیده`) with Persian articles and four seeded pages:

- صفحهٔ نخست
- ایران و جامعه
- اقتصاد و زندگی
- دانش و فرهنگ

Apply migrations when working with an existing database:

```bash
cd backend/Newspaper.Api
dotnet ef database update
```

Create a new migration after model changes:

```bash
cd backend/Newspaper.Api
dotnet ef migrations add <MigrationName>
dotnet ef database update
```

## API Endpoints

All endpoints return JSON. GUID route values must be valid UUIDs.

### Public Reader APIs

Base route: `/api/public`

| Method | Route | Description | Success | Not found |
| --- | --- | --- | --- | --- |
| `GET` | `/api/public/edition/latest` | Returns the latest published edition with a navigation list of pages. Cached with the `current-edition` tag. | `200` | `404` |
| `GET` | `/api/public/edition/latest/pages/{pageSlug}` | Returns a published edition page and hydrated article previews for its broadsheet slots. Cached per slug. | `200` | `404` |
| `GET` | `/api/public/articles/{slug}` | Returns complete published article content. Cached under `article:{slug}`. | `200` | `404` |

Example:

```bash
curl http://localhost:5058/api/public/edition/latest
curl http://localhost:5058/api/public/edition/latest/pages/صفحه-نخست
curl http://localhost:5058/api/public/articles/بارش-پاییزی-و-مدیریت-آب
```

### Article APIs

Base route: `/api/articles`

| Method | Route | Description | Responses |
| --- | --- | --- | --- |
| `GET` | `/api/articles/` | Lists articles; optional query parameters: `search`, `section`, `publishedOnly=true`. | `200` |
| `GET` | `/api/articles/{id:guid}` | Gets an article by GUID. | `200`, `404` |
| `GET` | `/api/articles/by-slug/{slug}` | Gets an article by normalized slug. | `200`, `404` |
| `POST` | `/api/articles/` | Creates an article. Slugs must be unique. | `201`, `409` |
| `PUT` | `/api/articles/{id:guid}` | Updates an article. | `200`, `404`, `409` |
| `DELETE` | `/api/articles/{id:guid}` | Deletes an article. | `204`, `404` |

Examples:

```bash
curl "http://localhost:5058/api/articles/?publishedOnly=true"
curl "http://localhost:5058/api/articles/?search=آب&section=محیط%20زیست"
curl http://localhost:5058/api/articles/by-slug/بارش-پاییزی-و-مدیریت-آب
```

Create an article:

```json
POST /api/articles/
{
  "slug": "new-article",
  "headline": "Article headline",
  "subheadline": "Optional subheadline",
  "byline": "Author name",
  "section": "News",
  "summary": "A short summary",
  "bodyHtml": "<p>Article body</p>",
  "heroImageUrl": null,
  "heroImageCaption": null,
  "estimatedReadMinutes": 3,
  "isPublished": false,
  "publishedAt": null
}
```

### Edition APIs

Base route: `/api/editions`

| Method | Route | Description | Responses |
| --- | --- | --- | --- |
| `GET` | `/api/editions/` | Lists all editions ordered by issue date descending. | `200` |
| `GET` | `/api/editions/latest` | Gets the latest published edition with pages. | `200`, `404` |
| `GET` | `/api/editions/{id:guid}` | Gets an edition and its pages by GUID. | `200`, `404` |
| `GET` | `/api/editions/by-code/{editionCode}` | Gets an edition and its pages by edition code. | `200`, `404` |
| `POST` | `/api/editions/` | Creates an edition. Edition codes must be unique. | `201`, `409` |
| `PUT` | `/api/editions/{id:guid}` | Updates an edition. | `200`, `404` |
| `DELETE` | `/api/editions/{id:guid}` | Deletes an edition. | `204`, `404` |

Edition request shape:

```json
{
  "editionCode": "2026-11-27",
  "mastheadTitle": "The Daily Chronicle",
  "issueDate": "2026-11-27",
  "status": "Draft",
  "publishedAt": null
}
```

`status` is serialized using its enum name (`Draft` or `Published`) by the HTTP JSON configuration.

### Edition Page APIs

Base route: `/api/edition-pages`

| Method | Route | Description | Responses |
| --- | --- | --- | --- |
| `GET` | `/api/edition-pages/by-edition/{editionId:guid}` | Lists pages belonging to an edition. | `200` |
| `GET` | `/api/edition-pages/{id:guid}` | Gets an edition page. | `200`, `404` |
| `POST` | `/api/edition-pages/` | Creates an edition page. Requires an existing edition. | `201`, `404` |
| `PUT` | `/api/edition-pages/{id:guid}` | Updates an edition page. | `200`, `404` |
| `DELETE` | `/api/edition-pages/{id:guid}` | Deletes an edition page. | `204`, `404` |

Create/update page request shape:

```json
{
  "editionId": "00000000-0000-0000-0000-000000000000",
  "pageNumber": 1,
  "slug": "front-page",
  "title": "Front Page",
  "slots": []
}
```

### Editorial CMS APIs

Base route: `/api/cms`

> These endpoints are currently intentionally not protected. The source contains a placeholder for `.RequireAuthorization()` once an authentication provider is connected.

| Method | Route | Description | Responses |
| --- | --- | --- | --- |
| `POST` | `/api/cms/articles` | Creates or saves a CMS article and optionally publishes it immediately. Purges article/current-edition cache tags. | `201` |
| `POST` | `/api/cms/editions` | Creates a draft edition using query parameters: `editionCode`, `mastheadTitle`, `issueDate`. | `201` |
| `PUT` | `/api/cms/editions/{editionId:guid}/pages` | Creates or updates a page layout by edition GUID and page number. Purges current-edition cache data. | `200` |
| `POST` | `/api/cms/editions/{editionId:guid}/publish` | Marks an edition as published and purges current-edition cache data. | `200`, `404` |

CMS article request:

```json
POST /api/cms/articles
{
  "slug": "breaking-news",
  "headline": "Breaking news",
  "subheadline": "Optional subheadline",
  "byline": "Editorial desk",
  "section": "News",
  "summary": "Short summary",
  "bodyHtml": "<p>Article HTML</p>",
  "heroImageUrl": null,
  "heroImageCaption": null,
  "estimatedReadMinutes": 4,
  "publishNow": true
}
```

Create a draft edition:

```bash
curl -X POST "http://localhost:5058/api/cms/editions?editionCode=2026-11-27&mastheadTitle=The%20Daily%20Chronicle&issueDate=2026-11-27"
```

Save a broadsheet page layout:

```json
PUT /api/cms/editions/{editionId}/pages
{
  "pageNumber": 1,
  "slug": "front-page",
  "title": "Front Page",
  "slots": [
    {
      "slotId": "lead-banner",
      "slotType": "LeadBanner",
      "columnStart": 1,
      "columnSpan": 6,
      "rowOrder": 1,
      "articleId": "00000000-0000-0000-0000-000000000000"
    }
  ]
}
```

Publish:

```bash
curl -X POST http://localhost:5058/api/cms/editions/{editionId}/publish
```

## Caching

The API registers `Microsoft.Extensions.Caching.Hybrid` through `AddHybridCache()`.

Public cache entries:

- `edition:latest:summary` — tagged `current-edition`
- `edition:latest:page:{pageSlug}` — tagged `current-edition`
- `article:{slug}` — tagged `articles` and `article:{slug}`

Editorial mutations purge cache entries by tag:

- Article creation removes `articles` and `current-edition`.
- Page layout updates remove `current-edition`.
- Edition publishing removes `current-edition`.

## Persian Text Support

The platform includes Persian normalization helpers and a database-wide Persian collation:

- `PersianTextNormalizer.Normalize(...)`
- `PersianNormalizationInterceptor`
- SQL Server collation `Persian_100_CI_AI`

Normalization is applied to article/section search values and CMS or CRUD slugs where implemented. The database configuration applies Persian collation at model creation level.

## JSON Behavior

HTTP JSON is configured with:

- Cycle references ignored.
- Enum values serialized as strings.

JSON cache/public API responses are not wrapped in application-specific envelope objects unless explicitly constructed by an endpoint.

## HTTP Testing

The repository includes `backend/Newspaper.Api/Newspaper.Api.http` for IDE-based HTTP requests. It can be used from editors that support `.http` files.

## Development Notes

- The API uses SQL Server local/Windows authentication by default.
- No authentication or authorization middleware is currently enabled; CMS endpoints require protection before deployment.
- CORS is restricted to `http://localhost:3000` only when the environment is Development.
- HTTPS redirection is always enabled.
- HTTPS may require a trusted local development certificate:

```bash
dotnet dev-certs https --trust
```

- Frontend, container, CI/CD, and test project files are not currently present.
- The repository has no license file.

## Contributing

1. Create a branch from `master`.
2. Keep endpoint, contract, entity, and repository responsibilities separated.
3. Run formatting and build checks before submitting changes.
4. Add migrations whenever entity mappings change.
5. Add authorization and validation before exposing CMS endpoints publicly.

## Build and Verification

```bash
dotnet restore NewspaperPlatform.slnx
dotnet build NewspaperPlatform.slnx
dotnet run --project backend/Newspaper.Api/Newspaper.Api.csproj
```

The solution currently contains only `backend/Newspaper.Api/Newspaper.Api.csproj`, as declared in `NewspaperPlatform.slnx`.
