# replit.md

## Overview

The Nigeria E-Voting System is a hybrid offline-online blockchain-enabled electronic voting platform designed for Nigerian elections (Presidential, Gubernatorial, National Assembly, State Assembly, and Local Government). The system supports 1,000-10,000 real voters with commodity hardware, featuring webcam-based face recognition with liveness detection, a permissioned blockchain for vote integrity, and offline-first functionality. The application maintains NDPR-style compliance with encrypted ballot storage and cryptographic receipts for vote verification.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React + TypeScript**: Modern SPA built with React 18, TypeScript for type safety, and Vite for development tooling
- **UI Framework**: Shadcn/ui components with Radix UI primitives for accessible, customizable interface elements
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Express.js Server**: Node.js REST API server with TypeScript support
- **Database Layer**: Drizzle ORM with PostgreSQL (Neon serverless) for type-safe database operations
- **Authentication**: OpenID Connect integration with Replit Auth using Passport.js strategy
- **Session Management**: Express session store with PostgreSQL backend using connect-pg-simple

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle schema defining elections, parties, candidates, voters, votes, biometric logs, audit logs, and blockchain blocks
- **Session Storage**: PostgreSQL table for secure session persistence
- **File Storage**: Local filesystem for static assets with configurable paths
- **Offline Storage**: IndexedDB/SQLite for local vote storage with hash-chaining and signatures

### Authentication & Authorization
- **Multi-level Access**: Admin authentication via Replit OAuth for election management, voter authentication via biometric face recognition
- **Biometric Security**: Webcam-based face recognition with liveness detection, on-device matching only, encrypted embeddings storage (no raw images)
- **Session Security**: HTTP-only cookies with CSRF protection and secure session management
- **Role-based Permissions**: Admin-only routes for election management, public voter portal access

### Blockchain Integration
- **Permissioned Ledger**: Designed for Hyperledger Fabric with RAFT consensus (implementation layer ready)
- **Vote Integrity**: On-chain storage of vote hashes and audit logs, off-chain encrypted ballot storage
- **Cryptographic Receipts**: SHA-256 hash generation for each vote with blockchain transaction IDs
- **Verification System**: Public vote verification interface using cryptographic proofs

### Offline-First Design
- **Local Vote Storage**: Tamper-evident local database with hash-chaining and digital signatures
- **Synchronization**: Automatic sync to blockchain when online connectivity is restored
- **Biometric Offline**: Complete biometric authentication workflow functions without internet
- **Receipt Generation**: Cryptographic vote receipts generated locally for immediate voter confirmation

## External Dependencies

### Database & Storage
- **@neondatabase/serverless**: PostgreSQL serverless database connection for cloud-native data persistence
- **drizzle-orm**: Type-safe ORM for database operations with automatic migration support
- **connect-pg-simple**: PostgreSQL session store for secure session persistence

### Authentication & Security
- **openid-client**: OpenID Connect client for Replit OAuth integration
- **passport**: Authentication middleware with strategy pattern support
- **express-session**: Session management with secure cookie handling

### UI & Frontend Libraries
- **@radix-ui/***: Comprehensive set of accessible UI primitives (accordion, dialog, dropdown, etc.)
- **@tanstack/react-query**: Powerful data fetching and caching library for API state management
- **class-variance-authority**: Utility for managing component variant styles
- **tailwindcss**: Utility-first CSS framework with custom design system

### Development & Build Tools
- **vite**: Fast development server and build tool with TypeScript support
- **typescript**: Static type checking for enhanced developer experience and code reliability
- **wouter**: Lightweight routing library for single-page application navigation
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay for enhanced debugging

### Biometric & Crypto Services
- **Web APIs**: Native browser APIs for camera access (MediaDevices), cryptographic operations (Web Crypto API)
- **Face Recognition**: Browser-based ML inference for face detection and matching (implementation ready)
- **Liveness Detection**: Anti-spoofing measures using webcam analysis

### Blockchain & Verification
- **Hyperledger Fabric**: Target blockchain platform for vote storage and verification (integration layer prepared)
- **Cryptographic Hashing**: SHA-256 for vote receipts and blockchain transaction generation
- **Digital Signatures**: Vote integrity verification through cryptographic proofs