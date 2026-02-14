# EventFlow Microservices 🚀

A NestJS Monorepo utilizing Kafka for event-driven architecture, PostgreSQL for persistence, and Redis for caching.

---

## 🏗 Project Architecture

This project operates in **NestJS Monorepo Mode**. All applications and shared libraries are managed from a single workspace.

### Core Commands

**Generate a new Application:**
Use this to create a new microservice (e.g., `auth-service`, `payment-service`).
```bash
nest g app [service-name]

nest g lib [lib-name]

```

# How to run
Run services separately, the last one should be run api-gateway
```bash
docker compose -d up

pnpm run start:dev api-gateway
pnpm run start:dev auth-service
pnpm run start:dev events-service
pnpm run start:dev tickets-service
pnpm run start:dev notifications-service
```
## 📡 Message Broker (Kafka)

This project uses **Apache Kafka** as the central nervous system for event-driven communication between services.

### 🔌 Connectivity & Ports

| Component | Address | Purpose |
| :--- | :--- | :--- |
| **Broker (Local Host)** | `localhost:9093` | Use this in your NestJS `ClientsModule` for local development. |
| **Broker (Docker Internal)** | `kafka:29092` | Used for inter-container communication (e.g., Kafka UI). |
| **Kafka UI** | `http://localhost:8080` | Web dashboard to monitor topics, messages, and consumer groups. |
| **Zookeeper** | `localhost:2181` | Coordinates the Kafka cluster state (Internal use). |



### 🛠 Type-Safe Event Definitions
We use a centralized constants file with a `Const Assertion` (`as const`) to ensure strict typing for all event patterns.

```typescript
// Shared Constants
export const KAFKA_TOPICS = {
  USER_REGISTERED: 'user.registered',
  PAYMENT_COMPLETED: 'payment.completed',
} as const;

// Value Type: 'user.registered' | 'payment.completed'
export type KafkaTopicValues = (typeof KAFKA_TOPICS)[keyof typeof KAFKA_TOPICS];

```
# Drizzle

When we update schema(ex.` create new schema)
run`
``` 
> npx drizzle-kit push
```

# MailHOG 
http://localhost:8025/

When register use this email as test [ "email": "notification@example.com",] to get your email templates
check mails here: http://localhost:8025/



