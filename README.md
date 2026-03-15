# Thumbnail Truth Score

Thumbnail Truth Score is a full-stack web application that detects potentially misleading YouTube thumbnails by extracting thumbnail text with OCR, comparing it with the video title and description, and generating a Truth Score.

## Features

- User signup and login
- Thumbnail upload and analysis
- OCR-based text extraction using EasyOCR
- Title and description comparison
- Truth Score generation
- Category classification:
  - Honest
  - Slightly Misleading
  - Highly Clickbait
- Analysis history
- Profile summary
- Dark mode UI
- Backend database storage using SQLite

## Tech Stack

### Frontend
- React
- React Router
- Vite

### Backend
- FastAPI
- SQLAlchemy
- SQLite
- EasyOCR
- Torch / Torchvision

## Project Structure

```text
Thumbnail Truth Score/
│
├── Backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── auth.py
│   ├── scoring.py
│   ├── uploads/
│   └── thumbnail.db
│
├── Frontend/
│   ├── src/
│   ├── public/
│   └── .env
│
└── README.md