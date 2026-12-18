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

# ---------- CRUD Endpoints ----------
@router.get("/")
async def get_all_characters(
    series: str = Query(None),
    search: str = Query(None)
):
    query = {}
    if series:
        query["series"] = series
    if search:
        query["name"] = {"$regex": search, "$options": "i"}  # case-insensitive
    characters = await characters_collection.find(query).to_list(1000)
    return [character_helper(c) for c in characters]

@router.get("/filter")
async def filter_characters(
    series: str = Query(None),
    socionics: str = Query(None),
    enneagram: str = Query(None),
    psychosophy: str = Query(None),
    limit: int = Query(10),
    skip: int = Query(0)
):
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
        if enneagram.startswith('E') and len(enneagram) == 2 and enneagram[1].isdigit():
            # General type like 'E1' -> store as '1'
            digit = enneagram[1]
            query["typology.enneagram.types"] = digit
        else:
            # Subtype like 'SX1'
            query["typology.enneagram.subtypes"] = enneagram

    if psychosophy:
        query["typology.psychosophy.types"] = psychosophy

    characters = await characters_collection.find(query).skip(skip).limit(limit).to_list(1000)
    return [character_helper(c) for c in characters]

@router.get("/paginated")
async def get_paginated_characters(
    series: str = Query(None),
    socionics: str = Query(None),
    enneagram: str = Query(None),
    psychosophy: str = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100)
):
    # Build query exactly like the filter endpoint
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
        if enneagram.startswith('E') and len(enneagram) == 2 and enneagram[1].isdigit():
            digit = enneagram[1]
            query["typology.enneagram.types"] = digit
        else:
            query["typology.enneagram.subtypes"] = enneagram

    if psychosophy:
        query["typology.psychosophy.types"] = psychosophy

    # Count total matching documents
    total = await characters_collection.count_documents(query)

    # Calculate skip
    skip = (page - 1) * page_size

    # Fetch the page of characters
    characters = await characters_collection.find(query).skip(skip).limit(page_size).to_list(page_size)

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "entries": [character_helper(c) for c in characters]
    }

@router.get("/{char_id}")
async def get_character(char_id: str):
    char = await characters_collection.find_one({"_id": ObjectId(char_id)})
    if char is None:
        raise HTTPException(status_code=404, detail="Character not found")
    return character_helper(char)

@router.get("/name/{name}")
async def get_character_by_name(name: str):
    # exact match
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
    # Only update fields that were actually provided
    update_data = {k: v for k, v in character.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    result = await characters_collection.update_one(
        {"_id": ObjectId(char_id)}, {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Character not found")
    updated_char = await characters_collection.find_one({"_id": ObjectId(char_id)})
    return character_helper(updated_char)

@router.delete("/{char_id}", status_code=204)
async def delete_character(char_id: str):
    result = await characters_collection.delete_one({"_id": ObjectId(char_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Character not found")
    return None

@router.get("/series/")
async def get_distinct_series():
    """
    Returns a list of all distinct series in the database.
    """
    series = await characters_collection.distinct("series")
    return series
