# Front-LLaMAf
An user-friendly front-end for the LLaMAf project

## Table of Contents
[Features](#features)  
[Routes](#routes)  
[Components](#components)  
[Techonologies Used](#technologies-used)  

## Features
- **JWT Login Mechanism**  
    Ensuring secure authentication whilst keep legitimate users logged in.
- **Dynamic Language Picker**  
    Shows language list dynamically which allows users to choose latest added languages without the need to update the application's codebase for each new language.
- **History Feature**  
    Allows users to retrieve previous conversations for a distraction-free experience.  
- **Error Handling**  
    Ensures smooth operation even in case of unexpected errors.
- **Cool Animations**  
    Adds a touch of elegance and responsiveness to the interface.
- **Realtime Updates**  
    Keeps the user updated with the latest conversations in real-time, due to the use of WebSocket Technology.
- **Connection Indicator**  
    Displays a visual indicator of the connection status to the backend for user's peace of mind.
- **Retranslation**  
    Allows the user to retranslate the previous message, in a smooth way.
- **Messenger-Like UI**  
    A familiar interface for achieving a least learning curve.
- **Reactions**  
    Reaction to translations makes awareness of user's feedback and indicates LLM's potential flaws and errors.

## Routes
- **Login Page**  
    A customized login page secured with JWT mechanism to ensure user security while maintaining ease of use.
- **Dashboard Page**  
    A page that shows the user's current status and provides useful links to other pages.
    Can be integrated with a settings page to change user preferences and customize profile photo, etc.
- **Translate Page**  
    The essential and most important page of the application.
    Features a smooth UI with all the functionality needed for a multilingual translator app.
    Includes a history feature to retrieve previous conversations in a distraction-free environment.

## Components
- **Language Selector**  
    Allows the user to select the language of the translation.
- **Message Card**  
    Represents a single message in the conversation, also handles reactions to the message.
- **Animation Handler**  
    Handles the loading and unloading of animations with least impact on page's loading.
- **Translate Splash**  
    A welcome page that shown on the first loading.
- **Translate**  
    Most essential component of the application which handles all stuffs needed for translation page.
- **Protected Route**  
    related to our react-router-dom library which helps us redirecting unauthorized accesses to the login page.
- **Login**  
    The most obvious component which handles the user's login process in a secure manner.
- **Dashboard**  
    Indicate the user's current status and provides useful links to other pages.
- **fetchjwt**  
    Custom hook that handles the JWT token and provides utilities to work with it.

## Technologies Used
- **React**
    The main framework that organizes our code for better compatibility and readability.
- **SweetAlert2**
    Used for showing and handling success and error messages in an elegant way.
- **Axios**
    Handles HTTP/HTTPS requests to the backend.
- **Font Awesome**
    Provides well-crafted icons for the interface.
- **Socket.IO**
    Used for real-time communication between the client and the server.
- **React Router DOM**
    Used for routing between pages.
    