================================================================================
               AI SERVICE — README
      AI Financial Chatbot (Python / FastAPI / Google Gemini)
================================================================================

WHAT IS THIS?
  An AI-powered chatbot that helps users with financial questions.
  It uses Google Gemini (AI model) and has access to the user's real
  bank account data to give personalized answers.

  Unlike the other services (Java/Spring Boot), this one is written in
  Python using the FastAPI web framework.

PORT: 8000 (internal) — accessed via gateway at /ai/

KEY FILES (read in this order):
================================================================================

  1. main.py (the entry point — FastAPI application)
     Defines REST endpoints:
       POST /chat          — send a message, get AI response
       GET  /conversations — list past conversations
       GET  /conversations/{id}/messages — get messages in a conversation
       DELETE /conversations/{id} — delete a conversation
       GET  /health        — health check

  2. auth.py (JWT token validation)
     Validates the user's JWT token by calling the auth-service.
     Every AI request must include a valid Bearer token.

  3. user_context.py (fetches user financial data)
     Before each chat message, this file calls the api-service to get:
     - Account balance, recent transactions, cards, saving plans, etc.
     This data is included in the AI prompt so Gemini knows about the user.

  4. llm.py (Google Gemini integration)
     Sends the chat message + user context + conversation history to
     Google Gemini and returns the AI-generated response.
     Uses the Gemini 2.5 Flash model.

  5. tools.py (AI tool definitions)
     Defines "function calling" tools that the AI can use during a
     conversation (e.g., check balance, initiate a transfer).

  6. db.py (SQLite conversation storage)
     Stores chat conversations and messages in a local SQLite database.
     Each user has their own conversation history.

  7. config.py (environment configuration)
     Reads environment variables: PORT, GEMINI API key, service URLs.

  8. requirements.txt (Python dependencies)
     Lists packages needed: fastapi, uvicorn, google-generativeai, etc.

HOW THE AI CHAT WORKS:
================================================================================
  1. User types a message on the frontend (trading/chatbot page)
  2. Frontend sends POST /ai/chat with {message, conversation_id}
  3. auth.py validates the JWT token
  4. user_context.py fetches the user's bank data from api-service
  5. llm.py builds a prompt with: system instructions + user context + history
  6. Prompt is sent to Google Gemini API
  7. Gemini generates a response
  8. Response is saved to SQLite (db.py)
  9. Response is returned to the frontend

UNIQUE ASPECTS:
  - This is the ONLY service written in Python
  - This is the ONLY service that calls OTHER backend services directly
    (auth-service for token validation, api-service for user data)
  - It uses SQLite (a lightweight file database) for chat history,
    NOT the shared Oracle database
================================================================================
