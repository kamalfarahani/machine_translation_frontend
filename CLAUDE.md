# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Start development server**: `npm run dev`
- **Build for production**: `npm run build`
- **Lint code**: `npm run lint`
- **Preview production build**: `npm run preview`

## Project Architecture

Front-LLaMAf is a React-based frontend for the LLaMAf translation project. The application uses JWT authentication with automatic token refresh and provides a multilingual translation interface with real-time updates.

### Core Architecture

**Authentication Flow**: JWT-based authentication with dual storage support (sessionStorage/localStorage). The `fetchWithAuth` utility (src/components/fetchjwt.js) handles automatic token refresh and request retries.

**Routing Structure**: Protected routes using React Router DOM with a `ProtectedRoute` wrapper component that checks for valid tokens and redirects to login if unauthorized.

**State Management**: No centralized state management - uses React hooks and local component state with session/localStorage for persistence.

### Key Components

- **App.jsx**: Main router configuration with protected routes
- **ProtectedRoute.jsx**: Authentication guard for protected pages
- **fetchjwt.js**: JWT authentication utilities with automatic refresh
- **TranslationAdapter.js**: API response transformation layer for translation data

### Route Structure

- `/login` - JWT authentication page
- `/dashboard` - User status and navigation hub  
- `/translate` - Main translation interface with real-time features
- `/translate/page/:pageId` - Translation page with conversation history
- `/files` - File management panel
- `/files/:fileId` - Individual file viewer
- `/files/add` - File upload interface

### Technology Stack

- **Vite**: Build tool and development server
- **React 18**: Frontend framework with React Router DOM for routing
- **Material Design**: UI components via @material packages
- **Font Awesome**: Icon library
- **Axios**: HTTP client for API requests
- **SweetAlert2**: Enhanced alert/notification system
- **SCSS**: CSS preprocessing with Sass

### Environment Configuration

The application expects `VITE_API_URL` environment variable for backend API endpoints.

### File Organization

- `src/components/`: React components organized by feature
- `src/assets/css/`: Modular CSS files for different UI sections
- `src/assets/fonts/`: Custom font files (Alibaba, Vazirmatn-UI)
- `src/adapters/`: API response transformation utilities