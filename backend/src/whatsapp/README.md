# WhatsApp Integration Module

## Overview

This module provides the WhatsApp notification layer for MM Interior. It exposes a webhook endpoint that **n8n** calls after a customer event occurs (e.g. a new lead submission, a service inquiry). The module resolves the appropriate message template, logs it, and returns a structured response that n8n uses to send the actual WhatsApp message.

> **Architecture note:** This module does **not** send WhatsApp messages directly. Actual delivery to customers is handled by n8n using a WhatsApp-connected node (Twilio, 360dialog, or Meta Cloud API). The webhook here acts as a bridge — it validates the payload, selects the correct message template, and returns `{ success: true }` so n8n can proceed with sending.

```
[Customer submits form / Lead created]
          │
          ▼
      [n8n Trigger]
          │
          ▼
   [n8n HTTP Request]  ──POST──▶  POST /api/v1/webhook
                                          │
                                   Validates x-api-key
                                   Resolves message template
                                   Logs payload + template
                                   Returns { success: true }
                                          │
          ◀─────────────────────────────┘
          │
   [n8n WhatsApp Node]  ──▶  Sends message to customer
   (Twilio / 360dialog /
    Meta Cloud API)
```

---

## Webhook Endpoint

### `POST /api/v1/webhook`

Receives event notifications from n8n and resolves the appropriate message template.

#### Request headers

| Header          | Required | Value                               |
|-----------------|----------|-------------------------------------|
| `Content-Type`  | Yes      | `application/json`                  |
| `x-api-key`     | Yes      | Value of `WEBHOOK_API_KEY` env var  |

Requests missing a valid `x-api-key` header are rejected with `HTTP 401`.

#### Request body

```json
{
  "event": "<event_type>",
  "lead": { ... },
  "serviceName": "<string>",
  "customerName": "<string>"
}
```

| Field          | Type   | Required for                                 | Description                         |
|----------------|--------|----------------------------------------------|-------------------------------------|
| `event`        | string | All events                                   | The event type (see table below)    |
| `serviceName`  | string | `service_inquiry`                            | Name of the service being enquired  |
| `customerName` | string | `service_inquiry`, `general_inquiry`         | Customer's display name             |
| `lead`         | object | `quotation_request`                          | Lead object (see shape below)       |

**Lead object shape** (used for `quotation_request`):

```json
{
  "name": "Ahmad Farid",
  "serviceType": "Full Home Renovation",
  "budget": "RM 50,000 – RM 80,000"
}
```

#### Supported event types

| Event type          | Required fields               | Template used              |
|---------------------|-------------------------------|----------------------------|
| `service_inquiry`   | `serviceName`, `customerName` | `serviceInquiryTemplate`   |
| `quotation_request` | `lead`                        | `quotationTemplate`        |
| `general_inquiry`   | `customerName`                | `generalInquiryTemplate`   |

#### Response

```json
{
  "success": true,
  "message": "Webhook received"
}
```

`HTTP 200` is always returned for authenticated requests regardless of whether a template was matched. Unrecognised event types or missing fields result in a warning log — no template is resolved, but the endpoint still responds successfully.

#### Example requests

**Service inquiry**

```json
POST /api/v1/webhook
x-api-key: your-secret-key-here
Content-Type: application/json

{
  "event": "service_inquiry",
  "serviceName": "Living Room Design",
  "customerName": "Nurul Izzah"
}
```

**Quotation request**

```json
POST /api/v1/webhook
x-api-key: your-secret-key-here
Content-Type: application/json

{
  "event": "quotation_request",
  "lead": {
    "name": "Ahmad Farid",
    "serviceType": "Full Home Renovation",
    "budget": "RM 50,000 – RM 80,000"
  }
}
```

**General inquiry**

```json
POST /api/v1/webhook
x-api-key: your-secret-key-here
Content-Type: application/json

{
  "event": "general_inquiry",
  "customerName": "Siti Hajar"
}
```

#### Example curl command

```bash
curl -X POST http://localhost:5000/api/v1/webhook \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-secret-key-here" \
  -d '{
    "event": "service_inquiry",
    "serviceName": "Living Room Design",
    "customerName": "Nurul Izzah"
  }'
```

Expected response:

```json
{
  "success": true,
  "message": "Webhook received"
}
```

---

## Message Template API

Templates are defined in `messageTemplates.js` and exported as plain functions. They return WhatsApp-formatted strings using `*bold*` syntax.

### `serviceInquiryTemplate(serviceName, customerName)`

Returns a greeting message for a customer who enquired about a specific service.

**Signature**

```js
serviceInquiryTemplate(serviceName: string, customerName: string): string
```

**Parameters**

| Parameter      | Type   | Description                          |
|----------------|--------|--------------------------------------|
| `serviceName`  | string | The service the customer asked about |
| `customerName` | string | The customer's display name          |

**Example**

```js
const { serviceInquiryTemplate } = require('./messageTemplates');

serviceInquiryTemplate('Living Room Design', 'Nurul Izzah');
// → "Hi Nurul Izzah! Thanks for your interest in our *Living Room Design* service. Here's some information about what we offer..."
```

---

### `quotationTemplate(lead)`

Returns a confirmation message for a customer who submitted a quotation request.

**Signature**

```js
quotationTemplate(lead: { name: string, serviceType: string, budget: string }): string
```

**Parameters**

| Parameter          | Type   | Description                    |
|--------------------|--------|--------------------------------|
| `lead.name`        | string | Customer's name                |
| `lead.serviceType` | string | Service type requested         |
| `lead.budget`      | string | Budget range provided          |

**Example**

```js
const { quotationTemplate } = require('./messageTemplates');

quotationTemplate({
  name: 'Ahmad Farid',
  serviceType: 'Full Home Renovation',
  budget: 'RM 50,000 – RM 80,000',
});
// → "Hello Ahmad Farid! We received your quotation request for *Full Home Renovation* with budget range RM 50,000 – RM 80,000. Our team will contact you shortly."
```

---

### `generalInquiryTemplate(customerName)`

Returns a generic welcome message for an unspecified inquiry.

**Signature**

```js
generalInquiryTemplate(customerName: string): string
```

**Parameters**

| Parameter      | Type   | Description                 |
|----------------|--------|-----------------------------|
| `customerName` | string | The customer's display name |

**Example**

```js
const { generalInquiryTemplate } = require('./messageTemplates');

generalInquiryTemplate('Siti Hajar');
// → "Hi Siti Hajar! Welcome to *MM Interior*. How can we help you today? Feel free to ask us anything about our interior design services."
```

---

## n8n Workflow Setup

### Prerequisites

- n8n instance running (self-hosted or cloud)
- MM Interior backend deployed and accessible from n8n
- `WEBHOOK_API_KEY` set in the backend `.env` file

---

### Step 1 — Create a trigger node

Add any trigger that provides lead or customer data, for example:

- **Webhook** node — if posting directly from a customer form
- **HTTP Request** node — polling `GET /api/v1/leads/webhook` for new leads
- **Schedule** + **MongoDB** node — querying new leads on a timer

---

### Step 2 — Add an HTTP Request node

1. In your n8n workflow, add an **HTTP Request** node after your trigger.
2. Configure it as follows:

   | Setting            | Value                                         |
   |--------------------|-----------------------------------------------|
   | Method             | `POST`                                        |
   | URL                | `https://your-backend-domain/api/v1/webhook`  |
   | Body Content Type  | `JSON`                                        |

3. Under **Headers**, add:

   | Name           | Value                        |
   |----------------|------------------------------|
   | `Content-Type` | `application/json`           |
   | `x-api-key`    | `{{ $env.WEBHOOK_API_KEY }}` |

---

### Step 3 — Map the request body

In the **Body** section of the HTTP Request node, use **JSON** mode and map fields from the upstream trigger.

**Service inquiry:**

```json
{
  "event": "service_inquiry",
  "serviceName": "{{ $json.serviceName }}",
  "customerName": "{{ $json.customerName }}"
}
```

**Quotation request:**

```json
{
  "event": "quotation_request",
  "lead": {
    "name": "{{ $json.name }}",
    "serviceType": "{{ $json.serviceType }}",
    "budget": "{{ $json.budget }}"
  }
}
```

**General inquiry:**

```json
{
  "event": "general_inquiry",
  "customerName": "{{ $json.customerName }}"
}
```

Adjust the field references (`$json.name`, etc.) to match the actual output field names from your trigger node.

---

### Step 4 — Connect a WhatsApp Business node

After the HTTP Request node succeeds, add your WhatsApp delivery node:

1. Add a **WhatsApp Business** node (or equivalent: Twilio, 360dialog, Meta Cloud API node).
2. Set the **To** field to the customer's phone number from your trigger data.
3. Set the **Message** body — use the template output as a reference for message content, or construct the message directly in n8n using the same template logic.

---

### Step 5 — Test with the MM Interior backend running locally

1. Start the backend: `cd backend && npm run dev`
2. In n8n, use `http://localhost:5000/api/v1/webhook` as the URL (or your network IP if n8n is remote).
3. Execute the workflow manually using the **Test workflow** button.
4. Check the backend terminal — you should see the payload and resolved template logged by `[webhookHandler]`.
5. Confirm n8n receives `{ "success": true, "message": "Webhook received" }` as the response.

> **Tip:** You can also test the endpoint directly with curl (see the [Example curl command](#example-curl-command) above) before wiring up the full n8n workflow.

---

### Error handling

1. After the HTTP Request node, add an **IF** node:
   - Condition: `{{ $json.success }}` equals `true`
2. On the **false** branch, add a notification node (email, Slack, etc.) to alert the team.
3. Enable **Retry on Fail** in the HTTP Request node settings (1–2 retries, short delay) to handle transient network errors.

---

## Environment Variables

| Variable          | Required | Description                                                                                            |
|-------------------|----------|--------------------------------------------------------------------------------------------------------|
| `WEBHOOK_API_KEY` | Yes      | Secret key used to authenticate incoming webhook requests from n8n. Sent as the `x-api-key` header. |

Add to your `backend/.env` file:

```env
WEBHOOK_API_KEY=your-secret-key-here
```

> Requests that do not include a matching `x-api-key` header are rejected. Always set this value in production to prevent unauthorised access.

---

## File Structure

```
backend/src/whatsapp/
├── webhookHandler.js    # Express router — handles POST / and resolves templates
├── messageTemplates.js  # Pure functions returning WhatsApp-formatted message strings
└── README.md            # This file
```
