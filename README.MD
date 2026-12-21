# David's Typology Database

A local database application for organizing fictional characters through multiple personality typology systems.

## Features

- Create, edit, and delete character entries.
- Organize characters using different personality typology systems.
- Search and filter character records.
- Upload and display character images.
- Store character data using MongoDB.

## Technologies

- **Frontend:** HTML, CSS, JavaScript.
- **Backend:** Python, FastAPI.
- **Database:** MongoDB Atlas.
- **Libraries:** Motor, Pydantic, Pillow.

## Requirements

- Python 3.10 or newer.
- A MongoDB Atlas account.

## Installation

### 1. Download the project

Download the repository from GitHub as a ZIP file and extract it to your computer.

### 2. Set up the backend

Open a terminal in the project folder and navigate to `backend`:

```powershell
cd backend
```

Create a virtual environment:

```powershell
python -m venv venv
```

Activate it:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required dependencies:

```powershell
python -m pip install -r ..\requirements.txt
```

### 3. Configure MongoDB

Create your own MongoDB Atlas cluster and obtain its connection string.

Inside the `backend` folder, copy the example environment file:

```powershell
Copy-Item .env.example .env
```

Open `.env` and configure the following variables:

```env
MONGODB_URL=your_mongodb_connection_string
DATABASE_NAME=personality_db
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

Replace the MongoDB URL with your own connection string.

**Keep your `.env` file private. Never upload database credentials to GitHub.**

### 4. Run the application

From the `backend` folder, start the API:

```powershell
uvicorn main:app --reload
```

The backend will run locally at:

`http://127.0.0.1:8000`

You can access the interactive API documentation at:

`http://127.0.0.1:8000/docs`

### 5. Open the frontend

While the backend is running, open `index.html` directly from the project folder in your browser.

No additional frontend server or build process is required.

## Image Storage

Uploaded images are stored locally in the backend's uploads directory. They are not included in the GitHub repository.

## License

No license has been specified yet.