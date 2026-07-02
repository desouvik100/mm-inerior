# MM Interior — API Reference

All routes are prefixed with `/api/v1`.

**Base URL (local):** `http://localhost:5000/api/v1`

---

## Authentication

The API uses two authentication mechanisms:

| Type | How to pass |
|---|---|
| **JWT** | `Authorization: Bearer <token>` header |
| **API Key** | `x-api-key: <WEBHOOK_API_KEY>` header |

Routes marked **Public** require no credentials.
Routes marked **JWT** require a valid, unexpired JSON Web Token.
Routes marked **API Key** accept the static webhook API key.
Routes marked **JWT or API Key** accept either.

---

## Health

### `GET /health`

Returns server health status. No authentication required.

**Response `200`**

```json
{ "status": "ok" }
```

---

## Auth — `/api/v1/auth`

### `POST /auth/login`

Authenticate as admin and receive a JWT.

**Auth:** Public

**Request body**

```json
{
  "email": "admin@mminterior.com",
  "password": "Admin@1234"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `email` | string | yes | Admin email address |
| `password` | string | yes | Admin password |

**Response `200`**

```json
{
  "token": "<jwt>",
  "admin": {
    "_id": "...",
    "name": "Admin",
    "email": "admin@mminterior.com",
    "profileImage": ""
  }
}
```

**Errors**

| Status | Condition |
|---|---|
| 400 | Missing email or password |
| 401 | Invalid credentials |

---

### `GET /auth/me`

Return the currently authenticated admin's profile.

**Auth:** JWT

**Response `200`**

```json
{
  "_id": "...",
  "name": "Admin",
  "email": "admin@mminterior.com",
  "profileImage": "https://res.cloudinary.com/..."
}
```

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |

---

### `PUT /auth/me`

Update the admin's name, email, or profile image.

**Auth:** JWT

**Request body** (all fields optional)

```json
{
  "name": "MM Admin",
  "email": "admin@mminterior.com",
  "profileImage": "https://res.cloudinary.com/..."
}
```

**Response `200`**

```json
{
  "_id": "...",
  "name": "MM Admin",
  "email": "admin@mminterior.com",
  "profileImage": "https://res.cloudinary.com/..."
}
```

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 422 | Validation failure (e.g. invalid email format) |

---

### `PUT /auth/change-password`

Change the admin's password. Verifies the current password before updating.

**Auth:** JWT

**Request body**

```json
{
  "oldPassword": "Admin@1234",
  "newPassword": "NewSecure@5678"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `oldPassword` | string | yes | Current password for verification |
| `newPassword` | string | yes | New password to set |

**Response `200`**

```json
{ "message": "Password updated successfully" }
```

**Errors**

| Status | Condition |
|---|---|
| 400 | Old password is incorrect |
| 401 | Missing or invalid JWT |
| 422 | `newPassword` fails validation |

---

## Services — `/api/v1/services`

### `GET /services`

Return all active services (`isActive = true`), ordered by `order` ascending.

**Auth:** Public

**Response `200`**

```json
[
  {
    "_id": "...",
    "title": "False Ceiling",
    "slug": "false-ceiling",
    "category": "false-ceiling",
    "shortDescription": "...",
    "fullDescription": "...",
    "pricingRange": "₹150–₹300 per sq ft",
    "benefits": ["Acoustic insulation", "..."],
    "heroBanner": "https://res.cloudinary.com/...",
    "images": ["https://res.cloudinary.com/..."],
    "videoUrl": "",
    "isActive": true,
    "order": 0,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### `GET /services/:slug`

Return a single service by its slug.

**Auth:** Public

**Path params**

| Param | Description |
|---|---|
| `slug` | URL-safe slug (e.g. `false-ceiling`) |

**Response `200`** — full service document (same shape as list item above).

**Errors**

| Status | Condition |
|---|---|
| 404 | No service with that slug |

---

### `GET /services/:slug/media`

Return only the media fields of a service. Intended for n8n / WhatsApp automation.

**Auth:** API Key (`x-api-key` header)

**Response `200`**

```json
{
  "images": ["https://res.cloudinary.com/..."],
  "videoUrl": ""
}
```

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid API key |
| 404 | No service with that slug |

---

### `POST /services`

Create a new service. Accepts `multipart/form-data` for image/video upload.

**Auth:** JWT

**Request body** (`multipart/form-data`)

| Field | Type | Required | Description |
|---|---|---|---|
| `title` | string | yes | Service title |
| `slug` | string | yes | URL-safe slug (must be unique) |
| `category` | string | yes | One of: `false-ceiling`, `modular-kitchen`, `wardrobe-design`, `pvc-panel`, `wallpaper`, `tv-unit`, `bedroom`, `living-room`, `office`, `commercial` |
| `shortDescription` | string | yes | Brief description (used on cards) |
| `fullDescription` | string | yes | Full rich text description |
| `pricingRange` | string | no | Human-readable price range |
| `benefits` | string (JSON array) | no | Array of benefit strings |
| `isActive` | boolean | no | Defaults to `true` |
| `order` | number | no | Sort order, defaults to `0` |
| `heroBanner` | file | no | Single hero image |
| `images` | file[] | no | Additional images |
| `videoUrl` | string | no | External video URL |

**Response `201`** — created service document.

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 422 | Validation failure |
| 502 | Cloudinary upload failed |

---

### `PUT /services/:id`

Update an existing service.

**Auth:** JWT

**Path params**

| Param | Description |
|---|---|
| `id` | MongoDB `_id` of the service |

**Request body** — same fields as `POST /services` (all optional); `multipart/form-data` for file updates.

**Response `200`** — updated service document.

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 404 | Service not found |
| 422 | Validation failure |
| 502 | Cloudinary upload failed |

---

### `PATCH /services/:id/toggle`

Toggle the `isActive` flag on a service.

**Auth:** JWT

**Response `200`**

```json
{ "isActive": false }
```

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 404 | Service not found |

---

### `DELETE /services/:id`

Delete a service and its associated Cloudinary media.

**Auth:** JWT

**Response `200`**

```json
{ "message": "Service deleted" }
```

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 404 | Service not found |

---

## Projects — `/api/v1/projects`

### `GET /projects`

Return all projects, newest first.

**Auth:** Public

**Response `200`**

```json
[
  {
    "_id": "...",
    "title": "Modern Living Room Makeover",
    "description": "...",
    "location": "Bangalore",
    "budgetRange": "₹5–8 lakhs",
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-03-01T00:00:00.000Z",
    "thumbnail": "https://res.cloudinary.com/...",
    "images": ["https://res.cloudinary.com/..."],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-03-01T00:00:00.000Z"
  }
]
```

---

### `GET /projects/:id`

Return a single project by its `_id`.

**Auth:** Public

**Response `200`** — full project document (same shape as list item above).

**Errors**

| Status | Condition |
|---|---|
| 404 | Project not found |

---

### `POST /projects`

Create a new project. Accepts `multipart/form-data`.

**Auth:** JWT

**Request body** (`multipart/form-data`)

| Field | Type | Required | Description |
|---|---|---|---|
| `title` | string | yes | Project title |
| `description` | string | yes | Full project description |
| `location` | string | yes | City / address |
| `budgetRange` | string | no | Human-readable budget range |
| `startDate` | string (ISO date) | no | Project start date |
| `endDate` | string (ISO date) | no | Project completion date |
| `thumbnail` | file | yes | Hero thumbnail image |
| `images` | file[] | no | Additional project images |

**Response `201`** — created project document.

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 422 | Validation failure |
| 502 | Cloudinary upload failed |

---

### `PUT /projects/:id`

Update an existing project.

**Auth:** JWT

**Request body** — same fields as `POST /projects` (all optional).

**Response `200`** — updated project document.

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 404 | Project not found |
| 422 | Validation failure |
| 502 | Cloudinary upload failed |

---

### `DELETE /projects/:id`

Delete a project and its Cloudinary images.

**Auth:** JWT

**Response `200`**

```json
{ "message": "Project deleted" }
```

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 404 | Project not found |

---

## Gallery — `/api/v1/gallery`

### `GET /gallery`

Return all gallery records. Optionally filter by category.

**Auth:** Public

**Query params**

| Param | Type | Description |
|---|---|---|
| `category` | string | Filter results to this category only |

**Response `200`**

```json
[
  {
    "_id": "...",
    "imageUrl": "https://res.cloudinary.com/...",
    "publicId": "mm-interior/gallery/abc123",
    "category": "living-room",
    "alt": "Modern living room",
    "order": 0,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### `POST /gallery`

Upload one or more images to the gallery. Accepts `multipart/form-data`.

**Auth:** JWT

**Request body** (`multipart/form-data`)

| Field | Type | Required | Description |
|---|---|---|---|
| `images` | file[] | yes | One or more image files |
| `category` | string | yes | Gallery category for all uploaded images |
| `alt` | string | no | Alt text applied to all uploaded images |
| `order` | number | no | Starting sort order |

**Response `201`** — array of created gallery records.

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 422 | Missing required fields |
| 502 | Cloudinary upload failed |

---

### `PUT /gallery/:id`

Update a gallery record's category or alt text.

**Auth:** JWT

**Request body** (`application/json`)

```json
{
  "category": "bedroom",
  "alt": "Minimalist bedroom design",
  "order": 2
}
```

**Response `200`** — updated gallery record.

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 404 | Gallery record not found |

---

### `DELETE /gallery/:id`

Delete a gallery record and its Cloudinary image.

**Auth:** JWT

**Response `200`**

```json
{ "message": "Gallery item deleted" }
```

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 404 | Gallery record not found |

---

## Leads — `/api/v1/leads`

### `POST /leads`

Submit a lead (quotation request or contact message).

**Auth:** Public

**Request body** (`application/json`)

```json
{
  "name": "Ravi Kumar",
  "phone": "9876543210",
  "email": "ravi@example.com",
  "location": "Bangalore",
  "serviceType": "false-ceiling",
  "budget": "₹1–3 lakhs",
  "description": "I want a POP false ceiling for my living room.",
  "type": "quotation"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | Customer name |
| `phone` | string | yes | Customer phone number |
| `email` | string | no | Customer email |
| `location` | string | no | Customer location |
| `serviceType` | string | no | Service slug the lead relates to |
| `budget` | string | no | Budget range described by customer |
| `description` | string | no | Additional message |
| `type` | string | yes | `"quotation"` or `"contact"` |

**Response `201`**

```json
{
  "_id": "...",
  "name": "Ravi Kumar",
  "phone": "9876543210",
  "email": "ravi@example.com",
  "location": "Bangalore",
  "serviceType": "false-ceiling",
  "budget": "₹1–3 lakhs",
  "description": "I want a POP false ceiling for my living room.",
  "type": "quotation",
  "status": "new",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Errors**

| Status | Condition |
|---|---|
| 422 | Missing `name`, `phone`, or `type`; or invalid `type` value |

---

### `GET /leads`

Return a paginated list of leads with optional filters.

**Auth:** JWT or API Key

**Query params**

| Param | Type | Default | Description |
|---|---|---|---|
| `page` | number | `1` | Page number (1-based) |
| `limit` | number | `20` | Results per page |
| `status` | string | — | Filter by status: `new`, `in-progress`, `completed`, `cancelled` |
| `search` | string | — | Full-text search across `name`, `phone`, `email` |
| `type` | string | — | Filter by type: `quotation` or `contact` |

**Response `200`**

```json
{
  "leads": [
    {
      "_id": "...",
      "name": "Ravi Kumar",
      "phone": "9876543210",
      "email": "ravi@example.com",
      "location": "Bangalore",
      "serviceType": "false-ceiling",
      "budget": "₹1–3 lakhs",
      "description": "...",
      "type": "quotation",
      "status": "new",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 42,
  "page": 1,
  "totalPages": 3
}
```

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT / API key |

---

### `PATCH /leads/:id`

Update the status of a lead.

**Auth:** JWT

**Request body** (`application/json`)

```json
{ "status": "in-progress" }
```

Valid values: `"new"`, `"in-progress"`, `"completed"`, `"cancelled"`.

**Response `200`** — updated lead document.

**Errors**

| Status | Condition |
|---|---|
| 400 | Invalid status value |
| 401 | Missing or invalid JWT |
| 404 | Lead not found |

---

### `DELETE /leads/:id`

Delete a lead permanently.

**Auth:** JWT

**Response `200`**

```json
{ "message": "Lead deleted" }
```

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 404 | Lead not found |

---

### `GET /leads/webhook`

Return the 10 most recently created leads. Intended for n8n automation.

**Auth:** API Key (`x-api-key` header)

**Response `200`** — array of up to 10 lead documents (newest first).

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid API key |

---

## Testimonials — `/api/v1/testimonials`

### `GET /testimonials`

Return all testimonials sorted by rating descending.

**Auth:** Public

**Response `200`**

```json
[
  {
    "_id": "...",
    "customerName": "Priya Sharma",
    "rating": 5,
    "reviewText": "Excellent work! The false ceiling looks amazing.",
    "customerImage": "https://res.cloudinary.com/...",
    "videoUrl": "",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### `POST /testimonials`

Create a new testimonial. Accepts `multipart/form-data`.

**Auth:** JWT

**Request body** (`multipart/form-data`)

| Field | Type | Required | Description |
|---|---|---|---|
| `customerName` | string | yes | Customer's name |
| `rating` | number | yes | Integer 1–5 |
| `reviewText` | string | yes | The review content |
| `isActive` | boolean | no | Defaults to `true` |
| `customerImage` | file | no | Customer photo |
| `videoUrl` | string | no | External video testimonial URL |

**Response `201`** — created testimonial document.

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 422 | Missing required fields or rating out of range |
| 502 | Cloudinary upload failed |

---

### `PUT /testimonials/:id`

Update an existing testimonial.

**Auth:** JWT

**Request body** — same fields as `POST /testimonials` (all optional).

**Response `200`** — updated testimonial document.

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 404 | Testimonial not found |
| 422 | Validation failure |
| 502 | Cloudinary upload failed |

---

### `DELETE /testimonials/:id`

Delete a testimonial.

**Auth:** JWT

**Response `200`**

```json
{ "message": "Testimonial deleted" }
```

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 404 | Testimonial not found |

---

## Settings — `/api/v1/settings`

### `GET /settings`

Return the single site-wide settings document.

**Auth:** Public

**Response `200`**

```json
{
  "_id": "...",
  "heroSlides": [
    {
      "imageUrl": "https://res.cloudinary.com/...",
      "title": "Transform Your Space",
      "subtitle": "Premium interior design solutions"
    }
  ],
  "aboutText": "We are MM Interior...",
  "missionStatement": "...",
  "aboutImages": ["https://res.cloudinary.com/..."],
  "phone": "+91 98765 43210",
  "whatsapp": "919876543210",
  "email": "info@mminterior.com",
  "address": "123, MG Road, Bangalore – 560001",
  "mapsEmbedUrl": "https://maps.google.com/...",
  "footerTagline": "Designing spaces, enriching lives.",
  "copyrightText": "© 2024 MM Interior. All rights reserved.",
  "socialLinks": {
    "facebook": "https://facebook.com/mminterior",
    "instagram": "https://instagram.com/mminterior",
    "youtube": "",
    "pinterest": ""
  },
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

---

### `PUT /settings`

Update any field(s) of the settings document (partial update supported).

**Auth:** JWT

**Request body** (`multipart/form-data` for image uploads, `application/json` for text-only updates)

Any subset of the settings fields may be sent. For example:

```json
{
  "phone": "+91 98765 43210",
  "socialLinks": {
    "instagram": "https://instagram.com/mminterior_new"
  }
}
```

**Response `200`** — the full updated settings document.

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |
| 502 | Cloudinary upload failed (when image fields are updated) |

---

## Dashboard — `/api/v1/dashboard`

### `GET /dashboard`

Return aggregated KPIs and monthly lead chart data for the current calendar year.

**Auth:** JWT

**Response `200`**

```json
{
  "totalLeads": 128,
  "newLeads": 15,
  "totalServices": 10,
  "totalProjects": 8,
  "monthlyLeads": [
    { "month": 1, "count": 12 },
    { "month": 2, "count": 9 },
    { "month": 3, "count": 14 },
    { "month": 4, "count": 11 },
    { "month": 5, "count": 8 },
    { "month": 6, "count": 7 },
    { "month": 7, "count": 10 },
    { "month": 8, "count": 13 },
    { "month": 9, "count": 15 },
    { "month": 10, "count": 9 },
    { "month": 11, "count": 5 },
    { "month": 12, "count": 15 }
  ]
}
```

| Field | Description |
|---|---|
| `totalLeads` | Total number of lead documents in the collection |
| `newLeads` | Leads with `status = "new"` |
| `totalServices` | Total service documents |
| `totalProjects` | Total project documents |
| `monthlyLeads` | Array of 12 objects (one per month). `count` is the number of leads created in that month of the current year. Missing months have `count: 0`. |

**Errors**

| Status | Condition |
|---|---|
| 401 | Missing or invalid JWT |

---

## Error Response Shape

All error responses follow a consistent JSON shape:

```json
{ "message": "Human-readable error description" }
```

For validation errors (`422`), an `errors` object may be included:

```json
{
  "message": "Validation failed",
  "errors": {
    "name": "Name is required",
    "type": "type must be 'quotation' or 'contact'"
  }
}
```

| Status | Typical cause |
|---|---|
| 400 | Bad request or business logic violation |
| 401 | Missing, expired, or invalid token / API key |
| 404 | Resource not found |
| 422 | Request body fails validation rules |
| 500 | Unhandled server exception |
| 502 | Cloudinary media operation failed |
