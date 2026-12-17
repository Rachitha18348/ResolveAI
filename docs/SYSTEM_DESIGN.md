# ResolveAI – System Design Document

**Version:** 1.0  
**Project Status:** Under Development  
**Project Type:** Full-Stack Application with AI Integration

---

## 1. Introduction

### 1.1 Purpose

This document describes the technical architecture and system design of ResolveAI, an AI-powered customer complaint resolution platform.

It defines the application components, their responsibilities, database structure, API communication, AI processing workflow, authentication mechanisms, and deployment approach.

### 1.2 Scope

ResolveAI consists of:

- React frontend application.
- Node.js and Express.js backend.
- Python and FastAPI AI service.
- PostgreSQL relational database.
- External LLM integration through the Gemini API.

The system follows a modular architecture in which the frontend, main backend, and AI service operate as separate components.

---

## 2. High-Level Architecture

### 2.1 Architecture Overview

The application follows a three-layer application architecture supported by a centralized PostgreSQL database.

**Frontend:** React.js

Responsible for user interfaces, form handling, dashboards, and communication with backend APIs.

**Main Backend:** Node.js and Express.js

Responsible for authentication, authorization, business logic, complaint management, ticket management, and database operations.

**AI Service:** Python and FastAPI

Responsible for complaint analysis, policy-based retrieval, AI-assisted resolution suggestions, and response generation.

**Database:** PostgreSQL

Responsible for persistent storage of application data.

### 2.2 System Communication

The primary communication flow is:

1. Customer interacts with the React application.
2. React sends an HTTP request to the Express backend.
3. Express validates the request and checks user permissions.
4. Express stores or retrieves information from PostgreSQL.
5. When AI processing is required, Express sends a request to FastAPI.
6. FastAPI processes the complaint and optionally calls the Gemini API.
7. FastAPI returns structured results to Express.
8. Express stores the AI results and returns the response to React.
9. The frontend displays the analysis and recommendations.

### 2.3 Architecture Diagram

```text
                  CUSTOMER / AGENT / ADMIN
                            |
                            v
                  +-------------------+
                  |   React Frontend  |
                  +-------------------+
                            |
                       REST APIs
                            |
                            v
                  +-------------------+
                  | Node.js / Express |
                  |    Main Backend   |
                  +-------------------+
                     |           |
                     |           |
                     v           v
              +------------+  +----------------+
              | PostgreSQL |  | Python FastAPI |
              |  Database |  |   AI Service   |
              +------------+  +----------------+
                                      |
                                      v
                              +---------------+
                              | Gemini API    |
                              | LLM Provider  |
                              +---------------+
```

---

## 3. Technology Architecture

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React.js | User interface |
| Styling | CSS | Application presentation |
| Main Backend | Node.js | Server-side runtime |
| API Framework | Express.js | REST API development |
| AI Backend | Python | AI processing |
| AI Framework | FastAPI | AI service APIs |
| Database | PostgreSQL | Persistent data |
| LLM | Gemini API | Natural-language generation |
| Authentication | JWT | User authentication |
| Password Hashing | bcrypt | Secure password storage |
| Version Control | Git/GitHub | Source management |
| Containerization | Docker | Application packaging |

---

## 4. Backend Architecture

The main backend uses a modular structure to separate routes, controllers, services, database access, and middleware.

### 4.1 Routes

Routes define the application's API endpoints and connect incoming requests to their corresponding controllers.

Examples:

- Authentication routes.
- Complaint routes.
- Ticket routes.
- Policy routes.
- Dashboard routes.

### 4.2 Controllers

Controllers handle incoming HTTP requests, validate request data, invoke services, and return appropriate responses.

### 4.3 Services

Services contain the core business logic.

Examples:

- User authentication.
- Complaint creation.
- Ticket assignment.
- AI service communication.
- Policy management.
- Dashboard statistics.

### 4.4 Middleware

Middleware performs shared request-processing tasks.

Examples:

- JWT authentication.
- Role-based authorization.
- Request validation.
- Error handling.
- Request logging.

---

## 5. AI Service Architecture

The AI service is developed independently using Python and FastAPI.

### 5.1 Complaint Analysis

The AI service receives complaint information and produces structured analysis.

Expected outputs:

- Category.
- Sentiment.
- Priority.
- Extracted information.
- Summary of the complaint.

### 5.2 Complaint Classification

Complaints can initially be classified into categories such as:

- Payment Issues.
- Refund Requests.
- Delivery Problems.
- Product Defects.
- Account Issues.
- Technical Support.
- General Complaints.

The classification system should support an Unknown or Other category when the available information is insufficient.

### 5.3 Sentiment Analysis

The system identifies the general emotional tone of a complaint.

Possible labels:

- Positive.
- Neutral.
- Negative.

### 5.4 Urgency Detection

The system estimates complaint urgency using complaint details and relevant indicators.

Suggested levels:

- Low.
- Medium.
- High.
- Critical.

Priority recommendations should be treated as decision-support information and reviewed by support agents.

### 5.5 Information Extraction

The AI service extracts useful details, such as:

- Product or service name.
- Order reference, if supplied.
- Payment reference, if supplied.
- Main issue.
- Requested resolution.
- Relevant dates.

Sensitive information should not be unnecessarily collected or exposed.

### 5.6 Policy-Based Retrieval

The application stores company policies in PostgreSQL.

When a complaint is submitted:

1. The system identifies the complaint context.
2. Relevant policy records are retrieved.
3. The retrieved policy information is passed to the AI service.
4. The AI generates a suggestion based on the complaint and available policies.
5. The response includes references to the policies used.

The initial implementation can use PostgreSQL text search and keyword-based retrieval. More advanced semantic or vector-based retrieval can be introduced later if useful.

### 5.7 Response Generation

The AI service generates a professional response draft using:

- Complaint details.
- Complaint analysis.
- Relevant company policies.
- Customer's requested resolution.

The response is stored as a draft.

A support agent must review and approve it before it is sent to the customer.

### 5.8 AI Service Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/ai/analyze` | Analyze complaint |
| POST | `/ai/suggest-resolution` | Generate resolution suggestion |
| POST | `/ai/generate-response` | Generate response draft |

---

## 6. Database Design

PostgreSQL is used as the primary relational database.

The initial database consists of seven core tables.

### 6.1 Users

Stores registered customer, support agent, and administrator accounts.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Primary key |
| name | VARCHAR | User name |
| email | VARCHAR | Unique email |
| password_hash | TEXT | Hashed password |
| role | VARCHAR | customer, agent, admin |
| created_at | TIMESTAMP | Account creation time |
| updated_at | TIMESTAMP | Last update time |

### 6.2 Complaints

Stores customer complaint information.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Primary key |
| customer_id | UUID | Foreign key to Users |
| subject | VARCHAR | Complaint subject |
| description | TEXT | Complaint description |
| category | VARCHAR | Complaint category |
| sentiment | VARCHAR | Detected sentiment |
| priority | VARCHAR | Estimated priority |
| status | VARCHAR | Complaint status |
| product_name | VARCHAR | Related product or service |
| created_at | TIMESTAMP | Submission time |
| updated_at | TIMESTAMP | Last update time |

### 6.3 Tickets

Stores support tickets associated with complaints.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Primary key |
| complaint_id | UUID | Foreign key to Complaints |
| assigned_agent_id | UUID | Foreign key to Users |
| status | VARCHAR | Ticket status |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### 6.4 AI_Analysis

Stores AI-generated complaint analysis.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Primary key |
| complaint_id | UUID | Foreign key to Complaints |
| category | VARCHAR | Predicted category |
| sentiment | VARCHAR | Predicted sentiment |
| priority | VARCHAR | Suggested priority |
| extracted_information | JSONB | Extracted complaint details |
| complaint_summary | TEXT | Generated summary |
| generated_response | TEXT | Suggested response |
| created_at | TIMESTAMP | Analysis time |

### 6.5 Policies

Stores company policies and guidelines.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Primary key |
| title | VARCHAR | Policy title |
| category | VARCHAR | Policy category |
| content | TEXT | Policy content |
| is_active | BOOLEAN | Policy availability |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### 6.6 Conversations

Maintains communication history associated with complaints.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Primary key |
| complaint_id | UUID | Foreign key to Complaints |
| sender_id | UUID | Foreign key to Users |
| message | TEXT | Message content |
| created_at | TIMESTAMP | Message time |

### 6.7 Resolution_Records

Stores final resolution and approval details.

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Primary key |
| complaint_id | UUID | Foreign key to Complaints |
| agent_id | UUID | Foreign key to Users |
| resolution_summary | TEXT | Final resolution |
| response_text | TEXT | Approved response |
| approval_status | VARCHAR | Approval state |
| resolved_at | TIMESTAMP | Resolution time |
| created_at | TIMESTAMP | Record creation time |

### 6.8 Database Relationships

- One user can submit multiple complaints.
- One complaint can have a support ticket.
- One complaint can have multiple AI analysis records.
- One complaint can have multiple conversation messages.
- One complaint can have resolution records.
- One support agent can be assigned multiple tickets.
- Administrators can manage multiple policies.

The schema will enforce appropriate foreign keys, uniqueness constraints, indexes, and data validation rules during implementation.

---

## 7. API Design

The Express backend exposes REST APIs for frontend communication.

### 7.1 Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/auth/me` | Retrieve logged-in user |

### 7.2 Complaint APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/complaints` | Submit complaint |
| GET | `/api/complaints` | Retrieve accessible complaints |
| GET | `/api/complaints/:id` | Retrieve complaint details |
| PUT | `/api/complaints/:id` | Update permitted complaint fields |

### 7.3 Ticket APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tickets` | Retrieve accessible tickets |
| GET | `/api/tickets/:id` | Retrieve ticket details |
| PUT | `/api/tickets/:id/assign` | Assign ticket |
| PUT | `/api/tickets/:id/status` | Update ticket status |

### 7.4 Policy APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/policies` | Create policy |
| GET | `/api/policies` | Retrieve policies |
| GET | `/api/policies/:id` | Retrieve policy details |
| PUT | `/api/policies/:id` | Update policy |
| DELETE | `/api/policies/:id` | Delete or deactivate policy |

Policy management endpoints require administrator authorization.

### 7.5 Dashboard APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/customer` | Customer statistics |
| GET | `/api/dashboard/agent` | Agent statistics |
| GET | `/api/dashboard/admin` | Administrator statistics |

### 7.6 API Response Format

Successful responses should use a consistent JSON structure.

Example:

```json
{
  "success": true,
  "message": "Complaint submitted successfully",
  "data": {
    "complaintId": "example-uuid",
    "status": "Open"
  }
}
```

Error responses should return an appropriate HTTP status code and a clear error message without exposing internal implementation details.

---

## 8. Authentication and Authorization

### 8.1 Authentication

JWT-based authentication will be implemented.

Workflow:

1. User submits login credentials.
2. Backend validates the credentials.
3. Password hash is compared using bcrypt.
4. Backend generates a signed JWT.
5. Frontend uses the token for authenticated API requests.

### 8.2 Authorization

The system uses role-based access control.

| Feature | Customer | Agent | Admin |
|---|---|---|---|
| Submit complaints | Yes | No | No |
| View own complaints | Yes | No | No |
| View assigned tickets | No | Yes | Yes |
| Update assigned tickets | No | Yes | Yes |
| Manage policies | No | No | Yes |
| Manage users | No | No | Yes |
| View admin analytics | No | No | Yes |

Additional resource-level checks ensure that customers cannot access other customers' complaints and agents can access only authorized tickets.

---

## 9. Complaint Processing Workflow

### 9.1 Complaint Submission

1. Customer logs in.
2. Customer submits complaint details.
3. Backend validates the request.
4. Complaint is stored in PostgreSQL.
5. A support ticket is created.
6. AI analysis is initiated.

### 9.2 AI Analysis

1. Express sends complaint details to FastAPI.
2. FastAPI validates the input.
3. AI analyzes the complaint.
4. Category, sentiment, priority, and extracted details are returned.
5. Analysis results are stored in PostgreSQL.

### 9.3 Resolution Recommendation

1. Relevant policies are retrieved.
2. Complaint context and policies are supplied to the AI model.
3. AI generates a resolution suggestion.
4. AI generates a customer response draft.
5. Results are saved for agent review.

### 9.4 Human Review

1. Agent opens the assigned ticket.
2. Agent reviews the complaint and AI analysis.
3. Agent checks policy references.
4. Agent edits or rejects the suggested response if necessary.
5. Agent approves the final response.
6. Final resolution information is recorded.
7. Customer can view the updated complaint status.

---

## 10. Error Handling

The application will use centralized error handling.

Potential error scenarios include:

- Invalid login credentials.
- Expired or invalid JWT.
- Unauthorized access.
- Invalid complaint data.
- Missing database records.
- Database connection failures.
- AI service unavailable.
- External LLM API errors.
- Request timeout.

The backend should return meaningful HTTP status codes, validate external service responses, and log technical errors without exposing sensitive information.

If the AI service is unavailable, the complaint should remain stored and visible to support agents rather than being lost.

---

## 11. Security Design

Security measures include:

- Password hashing using bcrypt.
- JWT signature verification.
- Role-based authorization.
- Resource-level access control.
- Input validation and sanitization.
- Environment variables for secrets.
- Restricted CORS configuration.
- Rate limiting for sensitive endpoints.
- Safe error responses.
- Secure handling of customer information.
- Audit logging for important administrative and agent actions.

API keys and database credentials must never be committed to GitHub.

---

## 12. Deployment Architecture

The application will initially be developed and tested locally.

Planned deployment components:

| Component | Deployment Approach |
|---|---|
| React Frontend | Static hosting |
| Express Backend | Node.js hosting |
| FastAPI Service | Python hosting |
| PostgreSQL | Managed PostgreSQL or hosted database |
| Source Code | GitHub |
| Containerization | Docker and Docker Compose |

Free hosting options may be considered, subject to their current usage limits and availability.

---

## 13. Testing Strategy

### 13.1 Frontend Testing

- Login and registration forms.
- Complaint submission.
- Dashboard navigation.
- Role-based page access.
- API error handling.

### 13.2 Backend Testing

- Authentication endpoints.
- Complaint CRUD operations.
- Ticket assignment.
- Ticket status updates.
- Authorization checks.
- Database operations.

### 13.3 AI Service Testing

- Complaint classification.
- Sentiment analysis.
- Priority estimation.
- Information extraction.
- Policy retrieval.
- Response generation.
- Invalid and incomplete inputs.

### 13.4 Integration Testing

- React to Express communication.
- Express to PostgreSQL communication.
- Express to FastAPI communication.
- FastAPI to Gemini API communication.
- End-to-end complaint resolution workflow.

---

## 14. Future Enhancements

Possible future improvements include:

- Semantic search using vector embeddings.
- Retrieval-Augmented Generation (RAG).
- Multilingual complaint analysis.
- Advanced voice processing.
- Email notifications.
- Real-time ticket updates.
- More detailed analytics.
- Agent performance insights.

These enhancements will be considered after the core application is stable.

---

## 15. Conclusion

ResolveAI is designed as a modular, AI-assisted customer support platform that combines full-stack development with practical AI integration.

The architecture separates frontend development, backend business logic, and AI processing, making the application easier to maintain, test, and extend.

The system prioritizes human oversight, policy-grounded recommendations, secure data handling, and transparent complaint tracking.

**Project:** ResolveAI – AI-Powered Customer Complaint Resolution Platform  
**Document:** System Design Document  
**Version:** 1.0