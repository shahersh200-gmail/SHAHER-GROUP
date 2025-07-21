# Replit.md - Roeia Bookstore System

## Overview

This is a full-stack Arabic bookstore web application built with React/TypeScript frontend and Express.js backend. The system provides comprehensive book management, user authentication, shopping cart functionality, club membership features, and prize/draw management. The application is designed with RTL (Right-to-Left) Arabic interface support and includes both web and mobile APK capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives with custom styling
- **Language Support**: Full Arabic RTL interface
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Session-based authentication with bcrypt password hashing
- **File Upload**: Multer for handling image uploads
- **API Design**: RESTful API structure
- **Module**: ES modules throughout the application

### Database Design
The application uses PostgreSQL with the following main entities:
- **Users**: User accounts with Egyptian phone validation
- **Books**: Book catalog with categories and stock management
- **Categories**: Book categorization system
- **Orders**: Shopping cart and order management
- **Club System**: Knowledge club membership with referral codes
- **Draws/Prizes**: Prize system with winner tracking

## Key Components

### Authentication System
- Custom session-based authentication
- Egyptian phone number validation (01xxxxxxxxx format)
- 6-digit password requirement
- Full name validation (exactly 3 words)
- Address collection for shipping

### Book Management
- Comprehensive book catalog with categories
- Stock quantity tracking
- Cover image upload support
- Price management with Arabic formatting
- Year of publication tracking

### Shopping Cart & Orders
- Session-based cart management
- Payment method selection (multiple options)
- Receipt upload requirement for payment verification
- Order status tracking (pending, confirmed, shipped, delivered)
- Order history for users

### Knowledge Club System
- Membership with unique referral codes
- Referral reward system
- Member tracking and statistics
- Special pricing for club members

### Prize/Draw System
- Monthly cash prizes
- Special prizes (like Umrah trips)
- Winner tracking and announcement
- Draw scheduling and management

### Arabic Language Support
- Full RTL interface design
- Arabic fonts (Amiri and Cairo)
- Arabic number formatting
- Arabic date formatting
- Cultural considerations for Egyptian users

## Data Flow

1. **User Registration/Login**: Users register with Egyptian phone numbers and authenticate via sessions
2. **Book Browsing**: Users browse books by categories or view all books with search capabilities
3. **Cart Management**: Items are added to cart and managed in frontend state
4. **Order Processing**: Orders require payment method selection and receipt upload
5. **Club Membership**: Users can join the knowledge club and earn referral rewards
6. **Prize System**: Regular draws are conducted with winner announcements

## External Dependencies

### Frontend Dependencies
- **UI Framework**: React with TypeScript
- **State Management**: @tanstack/react-query for server state
- **UI Components**: Extensive Radix UI component suite
- **Styling**: Tailwind CSS with custom Arabic design system
- **Icons**: Lucide React icons and React Icons
- **Forms**: React Hook Form with Zod validation

### Backend Dependencies
- **Database**: @neondatabase/serverless for PostgreSQL connection
- **ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: bcrypt for password hashing, express-session for sessions
- **File Upload**: multer for handling image uploads
- **Validation**: Zod for schema validation

### Development Tools
- **Build**: Vite with React plugin
- **TypeScript**: Full type safety across frontend and backend
- **Database Migrations**: Drizzle Kit for schema management

## Deployment Strategy

### Development Setup
- Uses Vite dev server for frontend development
- Express server with hot reload capabilities
- Shared TypeScript types between frontend and backend
- Environment variable configuration for database

### Production Build
- Frontend builds to static files served by Express
- Backend bundles with esbuild for production deployment
- Database migrations managed through Drizzle Kit
- Session management with production-ready configuration

### Database Strategy
- PostgreSQL database with connection pooling
- Drizzle ORM for type-safe database operations
- Migration system for schema updates
- Environment-based configuration

### File Storage
- Local file upload system for book covers and payment receipts
- Upload size limits and file type validation
- Organized file structure for different asset types

The application is designed to be a comprehensive Arabic bookstore solution with modern web technologies while maintaining cultural and linguistic authenticity for the Egyptian market.