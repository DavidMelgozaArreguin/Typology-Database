from pydantic import BaseModel, Field
from typing import Optional, List

# --- Sub-models for nested structures ---


class Enneagram(BaseModel):
    core: Optional[str] = None
    tritype: Optional[str] = None
    instinctual_variant: Optional[str] = None

class Socionics(BaseModel):
    type: Optional[str] = None          # keep for backward compatibility
    subtype: Optional[str] = None
    functions: Optional[dict] = None
    types: Optional[List[str]] = None    # <-- new
    quadras: Optional[List[str]] = None  # <-- new

class Enneagram(BaseModel):
    core: Optional[str] = None
    tritype: Optional[str] = None
    instinctual_variant: Optional[str] = None
    types: Optional[List[str]] = None      # <-- new
    subtypes: Optional[List[str]] = None   # <-- new
    
class Psychosophy(BaseModel):
    type: Optional[str] = None
    subtype: Optional[str] = None
    types: Optional[List[str]] = None

class Typology(BaseModel):
    enneagram: Optional[Enneagram] = None
    socionics: Optional[Socionics] = None
    psychosophy: Optional[Psychosophy] = None
    # you can add MBTI if you ever need it
    mbti: Optional[str] = None

class AnalysisSection(BaseModel):
    rank: Optional[str] = None
    phrase: Optional[str] = None
    image: Optional[str] = None

class Analysis(BaseModel):
    feelings: Optional[AnalysisSection] = None
    preferences: Optional[AnalysisSection] = None
    intimacy: Optional[AnalysisSection] = None
    composite: Optional[dict] = None  # { rank: str, note: str }

# --- Main Character Model ---

class Character(BaseModel):
    name: str
    source: Optional[str] = None
    series: Optional[str] = None
    image: Optional[str] = None  # main card image
    sprite: Optional[str] = None  # full/half body for modals
    typology: Optional[Typology] = None
    analysis: Optional[Analysis] = None
    tags: Optional[List[str]] = []
    notes: Optional[str] = None

# Model for updating (all fields optional)
class CharacterUpdate(BaseModel):
    name: Optional[str] = None
    source: Optional[str] = None
    series: Optional[str] = None
    image: Optional[str] = None
    sprite: Optional[str] = None
    typology: Optional[Typology] = None
    analysis: Optional[Analysis] = None
    tags: Optional[List[str]] = None
    notes: Optional[str] = None