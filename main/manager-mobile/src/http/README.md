# Request Library

This project uses Alova as its sole HTTP request library:

## Usage

- **Alova HTTP**: `src/http/request/alova.ts`
- **Examples**: `src/api/foo-alova.ts` and `src/api/foo.ts`
- **API documentation**: https://alova.js.org/

## Configuration

The Alova instance is configured with:
- Automatic token authentication and refresh
- Centralized error handling and notifications
- Dynamic domain switching
- Built-in request and response interceptors

## Example

```typescript
import { http } from '@/http/request/alova'

// GET request
http.Get<ResponseType>('/api/path', {
  params: { id: 1 },
  headers: { 'Custom-Header': 'value' },
  meta: { toast: false } // Disable error notifications
})

// POST request
http.Post<ResponseType>('/api/path', data, {
  params: { query: 'param' },
  headers: { 'Content-Type': 'application/json' }
})
```