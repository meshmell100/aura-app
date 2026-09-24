# Aura

![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-4.x-000000?logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-Aiven-4479A1?logo=mysql&logoColor=white)
![Render](https://img.shields.io/badge/Deployed%20on-Render-46E3B7?logo=render&logoColor=white)
![Groq](https://img.shields.io/badge/AI-Groq%20API-F55036)

Aura is an AI-powered mental health chatbot application designed to provide empathetic, conversational support for users. It features a secure user login system, a real-time chat interface with an AI assistant, and an administrative dashboard, built with a modern glassmorphic UI using Tailwind CSS.

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Disclaimer](#disclaimer)

## Features
- Secure user authentication (registration and login)
- Real-time AI chat messaging
- Multi-session chat history management
- Admin dashboard for system monitoring
- Fully decoupled client-server architecture

## Tech Stack
**Frontend:** HTML, CSS (Tailwind), Vanilla JavaScript
**Backend:** Node.js, Express.js
**Database:** MySQL (cloud-hosted via Aiven)
**AI Integration:** Groq API for high-speed LLM inference
**Deployment:** Fully deployed as a Web Service on Render

## Installation
To run this project locally, you'll need Node.js and either a local MySQL server or a connection to a cloud database.

1. Clone the repository
```bash
   git clone https://github.com/meshmell100/aura-app.git
   cd aura-app
```
2. Install backend dependencies
```bash
   npm install
```
3. Create a `.env` file in the root directory (see [Environment Variables](#environment-variables) below)
4. Start the backend
```bash
   node server.js
```
5. The server runs on `http://localhost:3000`

## Environment Variables
Create a `.env` file in the root directory with the following:

| Variable | Description |
|---|---|
| `DB_HOST` | MySQL database host |
| `DB_USER` | MySQL database user |
| `DB_PASSWORD` | MySQL database password |
| `DB_NAME` | MySQL database name |
| `DB_PORT` | MySQL database port |
| `GROQ_API_KEY` | API key for Groq LLM inference |

## Disclaimer
This application was built for educational and demonstration purposes only. It is **not** a substitute for professional medical or psychiatric advice, diagnosis, or treatment. If you or someone you know is struggling, please reach out to a licensed mental health professional or a crisis line in your area.
