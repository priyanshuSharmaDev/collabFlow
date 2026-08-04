# CollabFlow Architecture

## Edit Flow

```mermaid
sequenceDiagram
  participant Web
  participant Socket
  participant Redis
  participant Postgres
  Web->>Socket: document:join
  Socket->>Postgres: authorize document role
  Socket->>Redis: update presence
  Web->>Socket: document:operation
  Socket->>Postgres: persist incremental update
  Socket->>Web: document:ack
  Socket-->>Web: broadcast operation
```

## Snapshot Flow

```mermaid
flowchart LR
  Updates[Incremental updates] --> Threshold{Count or time threshold}
  Threshold --> Snapshot[Create consolidated snapshot]
  Snapshot --> Version[Optional named version]
  Version --> Restore[Restore previous snapshot]
```

## File Upload Flow

```mermaid
sequenceDiagram
  participant Browser
  participant API
  participant S3
  participant DB
  Browser->>API: request pre-signed URL
  API->>API: validate role, MIME, size
  API->>S3: create signed PUT URL
  Browser->>S3: upload directly
  Browser->>API: complete upload
  API->>DB: store metadata
```
