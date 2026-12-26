- **Owner:** Web Development
- **Source:** `web/static/week6/resources.json`
- **URL:** `/week6/resources.json`
- **Shape:** array of `{ id, code, name, isActive }`
  - `id`: `string` (ห้ามว่างและห้ามซ้ำ)
  - `code`: `string` (ห้ามว่าง)
  - `name`: `string` (ห้ามว่าง)
  - `isActive`: `boolean`
- **Empty result:** `[]`
- **Status:** Web mock for practice, not a Microservice API
- **HTTP error example:** `404` response
- **Network failure:** no HTTP response

ข้อมูลสำหรับ web/static/week6/resources.json:
[
  {"id":"r-001","code":"E-USB-C","name":"USB-C Adapter","isActive":true},
  {"id":"r-002","code":"E-HDMI","name":"HDMI Cable","isActive":true},
  {"id":"r-003","code":"E-OLD","name":"Legacy Charger","isActive":false}
]
