import os
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL")
DATABASE_NAME = os.getenv("DATABASE_NAME")

if not MONGODB_URL:
    raise ValueError("MONGODB_URL is not set in .env")
if not DATABASE_NAME:
    raise ValueError("DATABASE_NAME is not set in .env")

client = AsyncIOMotorClient(MONGODB_URL)
db = client[DATABASE_NAME]

# Collection we'll use for characters
characters_collection = db["characters"]