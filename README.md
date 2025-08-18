# Front-LLaMAf

An advanced, user-friendly frontend interface for the LLaMAf machine translation system, designed to provide seamless multilingual communication through both real-time text translation and comprehensive document processing capabilities.

## Table of Contents
- [Core Features](#core-features)
- [Application Modules](#application-modules)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)

## Core Features

### 🔐 Secure Authentication
- JWT-based authentication with persistent session management
- Protected routing mechanism ensuring secure access to application resources
- Token validation and automatic redirection for unauthorized access attempts

### 🌍 Dynamic Language Management
- Real-time language list fetching from backend services
- Bidirectional language selection with intuitive swapping mechanism
- Support for multiple language pairs without application redeployment

### 💬 Real-time Text Translation
- WebSocket-powered instant translation delivery
- Interactive chat interface with message history retention
- Connection status visualization for transparent backend communication

### 📄 Document Translation
- Multi-format file processing (PDF, DOCX, TXT, MD, ODT, RTF)
- Asynchronous translation with progress tracking
- Downloadable translated documents in multiple formats

### 🎨 Enhanced User Experience
- Responsive design with mobile-first approach
- Animated transitions and loading indicators
- Intuitive navigation with collapsible side menus
- Persian/English localization support

### 🔄 Content Management
- Translation reprocessing capabilities
- Message deletion and conversation management
- File status tracking (Pending, Processing, Completed, Failed)
- Sorting and filtering mechanisms for content organization

## Application Modules

### Authentication Layer
Secure user access through JWT tokens with persistent login options and automatic session validation.

### Translation Dashboard
Central hub providing access to text translation, document processing, and user profile management with recent activity overview.

### Real-time Text Translation
Interactive messaging interface supporting dynamic language selection, conversation history, and WebSocket-based real-time communication.

### Document Translation System
Comprehensive file management module enabling users to upload documents, track translation progress, and download translated content.

### User Profile Management
Personalized dashboard displaying user information and providing navigation to all application modules.

## Technology Stack

### Core Framework
- **React 18** - Modern UI library with hooks-based architecture
- **Vite** - High-performance build tool and development server

### State Management & Routing
- **React Router DOM v6** - Declarative routing for React applications
- **Context API** - Built-in state management solution

### UI/UX Components
- **Material Design Components** - Consistent and accessible UI elements
- **Font Awesome** - Comprehensive icon library
- **SweetAlert2** - Elegant notification and alert system
- **React Spinners** - Loading indicators and animations

### Communication & Data Handling
- **WebSocket** - Real-time bidirectional communication
- **Fetch API** - HTTP client for RESTful services
- **FormData** - Efficient file upload handling

### Styling & Responsiveness
- **CSS3** - Modern styling with flexbox and grid layouts
- **Sass** - Enhanced CSS with variables and nesting
- **Responsive Design** - Adaptive layouts for all device sizes

### Development & Quality
- **ESLint** - Code quality and consistency enforcement
- **Prettier** - Automated code formatting

## System Architecture

The application follows a modular component-based architecture with clear separation of concerns:

1. **Presentation Layer** - React components handling UI rendering and user interactions
2. **Business Logic Layer** - Custom hooks and utility functions managing application state
3. **Data Access Layer** - API integration modules handling HTTP/WebSocket communications
4. **Authentication Layer** - Security module managing user sessions and token validation

All components are protected by authentication guards ensuring only authorized users can access translation services, with real-time updates delivered through WebSocket connections for an interactive user experience.