
import re

from fastapi import APIRouter, HTTPException, Query
from bson import ObjectId

from models import Character, CharacterUpdate
from database import characters_collection


router = APIRouter(prefix="/api/characters", tags=["characters"])


# Helper to convert MongoDB document to a JSON-friendly dict
def character_helper(character) -> dict:
    return {
        "id": str(character["_id"]),
        "name": character.get("name"),
        "source": character.get("source"),
        "series": character.get("series"),
        "image": character.get("image"),
        "sprite": character.get("sprite"),
        "typology": character.get("typology"),
        "analysis": character.get("analysis"),
        "tags": character.get("tags", []),
        "notes": character.get("notes")
    }


# Validate MongoDB ObjectId
def validate_object_id(char_id: str) -> ObjectId:
    if not ObjectId.is_valid(char_id):
        raise HTTPException(status_code=400, detail="Invalid character ID")
    return ObjectId(char_id)


# Build typology filter
def build_filter(series, socionics, enneagram, psychosophy):
    query = {}

    if series:
        query["series"] = series

    if socionics:
        quadras = ["Alpha", "Beta", "Gamma", "Delta"]

        if socionics in quadras:
            query["typology.socionics.quadras"] = socionics
        else:
            query["typology.socionics.types"] = socionics

    if enneagram:
        if enneagram.startswith("E") and len(enneagram) == 2 and enneagram[1].isdigit():
            query["typology.enneagram.types"] = enneagram[1]
        else:
            query["typology.enneagram.subtypes"] = enneagram

    if psychosophy:
        query["typology.psychosophy.types"] = psychosophy

    return query


# ---------- CRUD Endpoints ----------

@router.get("/")
async def get_all_characters(
    series: str = Query(default=None, max_length=200),
    search: str = Query(default=None, max_length=120),
    limit: int = Query(default=100, ge=1, le=100),
    skip: int = Query(default=0, ge=0, le=100000)
):
    query = {}

    if series:
        query["series"] = series

    if search:
        query["name"] = {
            "$regex": re.escape(search),
            "$options": "i"
        }

    characters = await characters_collection.find(query).skip(skip).limit(limit).to_list(limit)

    return [character_helper(c) for c in characters]


@router.get("/filter")
async def filter_characters(
    series: str = Query(default=None, max_length=200),
    socionics: str = Query(default=None, max_length=50),
    enneagram: str = Query(default=None, max_length=50),
    psychosophy: str = Query(default=None, max_length=50),
    limit: int = Query(default=10, ge=1, le=100),
    skip: int = Query(default=0, ge=0, le=100000)
):
    query = build_filter(series, socionics, enneagram, psychosophy)

    characters = await characters_collection.find(query).skip(skip).limit(limit).to_list(limit)

    return [character_helper(c) for c in characters]


@router.get("/paginated")
async def get_paginated_characters(
    series: str = Query(default=None, max_length=200),
    socionics: str = Query(default=None, max_length=50),
    enneagram: str = Query(default=None, max_length=50),
    psychosophy: str = Query(default=None, max_length=50),
    page: int = Query(default=1, ge=1, le=100000),
    page_size: int = Query(default=10, ge=1, le=100)
):
    query = build_filter(series, socionics, enneagram, psychosophy)

    total = await characters_collection.count_documents(query)

    skip = (page - 1) * page_size

    characters = await characters_collection.find(query).skip(skip).limit(page_size).to_list(page_size)

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "entries": [character_helper(c) for c in characters]
    }


@router.get("/{char_id}")
async def get_character(char_id: str):
    object_id = validate_object_id(char_id)

    char = await characters_collection.find_one({"_id": object_id})

    if char is None:
        raise HTTPException(status_code=404, detail="Character not found")

    return character_helper(char)


@router.get("/name/{name}")
async def get_character_by_name(name: str):
    char = await characters_collection.find_one({"name": name})

    if char is None:
        raise HTTPException(status_code=404, detail="Character not found")

    return character_helper(char)


@router.post("/", status_code=201)
async def create_character(character: Character):
    char_dict = character.model_dump()

    result = await characters_collection.insert_one(char_dict)

    created_char = await characters_collection.find_one({"_id": result.inserted_id})

    return character_helper(created_char)


@router.put("/{char_id}")
async def update_character(char_id: str, character: CharacterUpdate):
    object_id = validate_object_id(char_id)

    update_data = {
        key: value
        for key, value in character.model_dump().items()
        if value is not None
    }

    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await characters_collection.update_one(
        {"_id": object_id},
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Character not found")

    updated_char = await characters_collection.find_one({"_id": object_id})

    return character_helper(updated_char)


@router.delete("/{char_id}", status_code=204)
async def delete_character(char_id: str):
    object_id = validate_object_id(char_id)

    result = await characters_collection.delete_one({"_id": object_id})

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Character not found")

    return None


@router.get("/series/")
async def get_distinct_series():
    series = await characters_collection.distinct("series")

    return series
