# AWS Deployment Notes

Use this as the production reference architecture:

```mermaid
flowchart TD
  Users --> CloudFront
  CloudFront --> S3Web[S3 static frontend]
  CloudFront --> ALB[Application Load Balancer]
  ALB --> ASG[EC2 Auto Scaling Group]
  ASG --> API[Node API instances]
  API --> RDS[(RDS PostgreSQL)]
  API --> Redis[(ElastiCache Redis)]
  API --> S3Files[(S3 private file bucket)]
  API --> Secrets[Secrets Manager]
  API --> Logs[CloudWatch Logs]
```

## Checklist

- Build frontend assets and publish to a private S3 bucket fronted by CloudFront.
- Place API instances in private subnets behind an Application Load Balancer.
- Enable sticky sessions for Socket.io if the transport falls back to polling.
- Use ElastiCache Redis for Socket.io Redis adapter, presence, session cache, and BullMQ queues.
- Use RDS PostgreSQL with backups, connection limits, and parameter tuning.
- Store secrets in Secrets Manager and expose them through EC2 instance roles.
- Use ACM certificates on CloudFront and ALB.
- Use Route 53 alias records for application domains.
- Ship structured logs to CloudWatch.
- Deploy via rolling or blue-green strategy; run Prisma migrations as an explicit release step.

Do not store AWS credentials in `.env` files or GitHub Actions secrets when an IAM role can be used.
