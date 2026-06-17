# EventFlow Microservices 🚀

A robust, highly scalable NestJS Monorepo architecture designed for event-driven systems. Powered by **Apache Kafka** for seamless inter-service communication, **PostgreSQL** (via Drizzle ORM) for reliable data persistence, and **Redis** for lightning-fast caching.



---

## 🏗 Project Architecture

This project operates in **NestJS Monorepo Mode**. All applications and shared libraries are centralized in a single cohesive workspace.

```mermaid
flowchart TB
    Client([Client Apps / Web]) -->|HTTP REST| Gateway(API Gateway :3000)
    
    subgraph Event Bus Architecture
        Gateway <--> Kafka{{Apache Kafka}}
        Auth(Auth Service) <--> Kafka
        Events(Events Service) <--> Kafka
        Tickets(Tickets Service) <--> Kafka
        Notif(Notifications Service) <--> Kafka
    end
    
    subgraph Persistence & External
        Auth --> DB[(PostgreSQL)]
        Events --> DB
        Tickets --> DB
        
        Gateway -.-> Cache[(Redis)]
        Auth -.-> Cache
        
        Notif -.-> Mail[MailHog SMTP]
    end
```

---

## 🔄 Data Flow Concept

To understand how data actually moves through this event-driven system, here are two sequence diagrams illustrating typical workflows:

### 1. User Registration Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant API as API Gateway
    participant Auth as Auth Service
    participant DB as PostgreSQL
    participant Kafka as Apache Kafka
    participant Notif as Notifications Service
    participant Mail as MailHog (SMTP)

    Client->>API: POST /auth/register (JSON Payload)
    API->>Auth: Forward Request (Internal HTTP/RPC)
    
    Auth->>DB: Hash Password & Save User
    DB-->>Auth: Confirm Saved
    
    %% Event Driven Magic Happens Here
    Auth->>Kafka: Publish Event "user.registered"
    
    Auth-->>API: Return Success & User Data
    API-->>Client: 201 Created Response
    
    %% Asynchronous Side Effects
    Note over Kafka, Mail: Asynchronous Background Processing
    Kafka-->>Notif: Consume "user.registered" Event
    Notif->>Notif: Generate Welcome Email Template
    Notif->>Mail: Send Email via SMTP
```

### 2. Ticket Purchase Flow

This diagram shows a more complex interaction involving the **Tickets Service** and **Events Service**, illustrating how Kafka enables parallel background processing without slowing down the client.

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant API as API Gateway
    participant Tickets as Tickets Service
    participant DB as PostgreSQL
    participant Kafka as Apache Kafka
    participant Events as Events Service
    participant Notif as Notifications Service

    Client->>API: POST /tickets/purchase
    API->>Tickets: Forward Request (RPC)
    
    Tickets->>DB: Verify Availability & Save Ticket
    DB-->>Tickets: Confirm Saved
    
    %% Event Emission
    Tickets->>Kafka: Publish Event "ticket.purchased"
    
    Tickets-->>API: Return Success & Ticket ID
    API-->>Client: 201 Created Response
    
    %% Parallel Asynchronous Processing
    Note over Kafka, Notif: Parallel Asynchronous Processing (Events & Tickets)
    Kafka-->>Events: Consume "ticket.purchased"
    Events->>DB: Decrement Available Event Capacity
    
    Kafka-->>Notif: Consume "ticket.purchased"
    Notif->>MailHog (SMTP): Send Ticket Confirmation Email
```

---

## 🌐 API Usage / Route Examples

Once the application is running, all requests should be directed to the **API Gateway** (`http://localhost:3000` by default). Below are the available routes across the microservices.

### 🔐 Authentication (`/auth`)
| Method | Route | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Register a new user account | No |
| `POST` | `/auth/login` | Login and receive a JWT | No |
| `GET` | `/auth/profile` | Get the logged-in user's profile | Yes (JWT) |

### 📅 Events (`/events`)
| Method | Route | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/events` | Get all events | No |
| `GET` | `/events/:id` | Get a specific event by UUID | No |
| `GET` | `/events/my-events` | Get events created by the user | Yes |
| `POST` | `/events` | Create a new event | Yes |
| `PUT` | `/events/:id` | Update an existing event | Yes |
| `POST` | `/events/:id/publish`| Publish an event | Yes |
| `POST` | `/events/:id/cancel` | Cancel an event | Yes |

### 🎟️ Tickets (`/tickets`)
| Method | Route | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/tickets/purchase` | Purchase a ticket for an event | Yes |
| `GET` | `/tickets/my-tickets` | List tickets owned by the user | Yes |
| `GET` | `/tickets/:id` | Get details of a specific ticket | Yes |
| `POST` | `/tickets/:id/cancel`| Cancel a ticket | Yes |
| `POST` | `/tickets/check-in` | Check-in a ticket at the event | Yes |
| `GET` | `/tickets/event/:eventId`| Get all tickets for an event | Yes |

---

## 🚀 How to Run the Application
Ensure Docker is installed and running. Start the required infrastructure (Kafka, Zookeeper, PostgreSQL, Redis, MailHog) in the background:
```bash
docker compose up -d
```

### 2. Install Dependencies
Make sure you have all Node.js dependencies installed:
```bash
pnpm install
```

### 3. Start Microservices
You need to run the services. The **API Gateway should be started last**, or you can run them in separate terminal tabs concurrently:

**Terminal 1 (Auth):**
```bash
pnpm run start:dev auth-service
```
**Terminal 2 (Events):**
```bash
pnpm run start:dev events-service
```
**Terminal 3 (Tickets):**
```bash
pnpm run start:dev tickets-service
```
**Terminal 4 (Notifications):**
```bash
pnpm run start:dev notifications-service
```
**Terminal 5 (API Gateway):**
```bash
pnpm run start:dev api-gateway
```

Once running, your main entry point for the REST API will be the **API Gateway** (usually running on `localhost:3000` or whatever is defined in the configuration).

---

## 🛠 How to Add a New Service

To expand the ecosystem with a new microservice (e.g., `payment-service`), follow these steps:

### Step 1: Generate the Application
Use the NestJS CLI to scaffold a new application within the monorepo:
```bash
nest g app payment-service
```

### Step 2: Configure as a Microservice
Open `apps/payment-service/src/main.ts` and convert the default HTTP application into a Kafka microservice:
```typescript
import { NestFactory } from '@nestjs/core';
import { PaymentServiceModule } from './payment-service.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    PaymentServiceModule,
    {
      transport: Transport.KAFKA,
      options: {
        client: {
          brokers: ['localhost:9093'], // Use environment variables in production
        },
        consumer: {
          groupId: 'payment-consumer',
        },
      },
    },
  );
  await app.listen();
}
bootstrap();
```

### Step 3: Define Event Topics (If needed)
If the service introduces new event types, update the shared constants in your Kafka library (e.g., `libs/kafka/src/...`):
```typescript
export const KAFKA_TOPICS = {
  // existing topics...
  PAYMENT_PROCESSED: 'payment.processed',
} as const;
```

### Step 4: Register Service in API Gateway
To allow the API Gateway to communicate with your new service, add a `ClientsModule` configuration to `apps/api-gateway/src/app.module.ts`:
```typescript
ClientsModule.register([
  {
    name: 'PAYMENT_SERVICE',
    transport: Transport.KAFKA,
    options: {
      client: {
        brokers: ['localhost:9093'],
      },
      consumer: {
        groupId: 'api-gateway-payment-consumer',
      },
    },
  },
])
```

### Step 5: Run the New Service
Add it to your local startup routine:
```bash
pnpm run start:dev payment-service
```

---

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

---

## 🗄️ Database (Drizzle ORM)

We utilize Drizzle ORM for type-safe database interactions with PostgreSQL.

When you update your schema (e.g., create a new schema file or modify an existing one), apply the changes by running:
```bash
npx drizzle-kit push
```

---

## 📧 MailHog (Email Testing)

All outbound emails sent by the `notifications-service` are intercepted by MailHog during local development.

- **Web Dashboard:** [http://localhost:8025/](http://localhost:8025/)
- **SMTP Port:** `1025`

**Testing Strategy:** 
When registering a new user, you can use any dummy email (e.g., `notification@example.com`). The email won't actually be sent to the real address; instead, you can inspect the email templates and content directly in the MailHog dashboard.
