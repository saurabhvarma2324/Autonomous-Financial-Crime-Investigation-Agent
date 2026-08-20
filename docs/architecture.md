# Architecture - ArthaDrishti AI

## High-Level Overview
ArthaDrishti AI uses a microservices-inspired architecture designed to run locally for the SIH prototype. It consists of a React frontend, Spring Boot backend, and a Python FastAPI ML service, with PostgreSQL for persistence.

## Components

### 1. React Dashboard (Frontend)
- **Role**: Investigator User Interface.
- **Technology**: React 18, Vite, Tailwind CSS.
- **Key Libraries**:
  - `react-router-dom`: SPA Routing.
  - `recharts`: Analytics and KPIs.
  - `@xyflow/react`: Network visualization of transactions.

### 2. Spring Boot Backend (Core API)
- **Role**: Handles core business logic, database interaction, and orchestrates calls to the ML service.
- **Technology**: Java 17, Spring Boot, Spring Data JPA.
- **Database**: PostgreSQL (Entities: Users, Accounts, Transactions, Cases).

### 3. Python ML Service (Intelligence Layer)
- **Role**: Provides the anomaly detection and risk scoring capabilities.
- **Technology**: Python, FastAPI.
- **Layers**:
  - *Layer 1 (Behaviour Intelligence)*: Basic anomaly detection logic.
  - *Layer 2 (Network Intelligence)*: Uses NetworkX for graph connectivity analysis.
  - *Layer 3 (Investigation Intelligence)*: Generates mock explanations (simulated LLM output).

### 4. PostgreSQL (Database)
- **Role**: Relational data store.
- **Schema**: Supports a realistic representation of financial transactions, accounts, and risk indicators.
- **Seed**: Populated with synthetic data during initialization.

## Deployment for Vercel
The frontend is built to be deployed on Vercel. Because the backend and ML services cannot be natively deployed to Vercel (as they are Java and FastAPI, and Vercel focuses on Node.js/Serverless), the MVP Frontend is designed to run in **DEMO MODE**, utilizing internal mock data (in `src/data/mockData.js`) if the backend is unreachable, ensuring a seamless presentation for judges.
