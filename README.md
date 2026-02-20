# Lume — Women's Health App

**Lume** is a privacy-focused, intelligent women's health application designed to provide responsive health support using modern web technologies and LLM integrations.

## Overview

The project is structured into two main components:
- **`women-health-app`**: The frontend, built with Next.js 16.1.6, React 19, and Tailwind CSS v4. It features a modern, clean interface for logging and viewing cycle information.
- **`women-health-app-backend`**: The backend, built with FastAPI and SQLite. It provides RESTful APIs for setup, logging, dashboard statistics, and generating personalized AI health insights using the Gemini API.

> For detailed technical documentation regarding the database schema, API endpoints, and system architecture, please refer to [documentation.md](./documentation.md).

## Features

- **Cycle Tracking & Prediction**: Setup with your last period date and cycle length to get predictions for your next period and ovulation window.
- **Daily Health Logs**: Track your mood, symptoms, flow, and add personalized notes.
- **Comprehensive Dashboard**: View your cycle progress, current phase, predicted dates, and recent logs.
- **AI Health Insights**: Receive warm, personalized insights based on your daily logs and current cycle phase, powered by Gemini.

## Prerequisites

- **Frontend**: Node.js and npm (or your preferred package manager).
- **Backend**: Python 3.14.2 (recommended via pyenv).

## Setup & Running Locally

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd women-health-app-backend
   ```
2. Set up a virtual environment and activate it.
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file in the backend directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
5. Run the development server (runs by default on `http://127.0.0.1:8000`):
   ```bash
   uvicorn main:app --reload
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd women-health-app
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

> **Note**: As per the development command policy outlined in the project instructions, please execute the frontend and backend development commands manually.
