
from pydantic import BaseModel, Field
from typing import Optional, List


# --- Sub-models for nested structures ---

class Enneagram(BaseModel):
    core: Optional[str] = Field(default=None, max_length=50)
    tritype: Optional[str] = Field(default=None, max_length=50)
    instinctual_variant: Optional[str] = Field(default=None, max_length=50)
    types: Optional[List[str]] = Field(default=None, max_length=20)
    subtypes: Optional[List[str]] = Field(default=None, max_length=20)


class Socionics(BaseModel):
    type: Optional[str] = Field(default=None, max_length=50)
    subtype: Optional[str] = Field(default=None, max_length=50)
    functions: Optional[dict] = None
    types: Optional[List[str]] = Field(default=None, max_length=20)
    quadras: Optional[List[str]] = Field(default=None, max_length=10)


class Psychosophy(BaseModel):
    type: Optional[str] = Field(default=None, max_length=50)
    subtype: Optional[str] = Field(default=None, max_length=50)
    types: Optional[List[str]] = Field(default=None, max_length=20)


class Typology(BaseModel):
    enneagram: Optional[Enneagram] = None
    socionics: Optional[Socionics] = None
    psychosophy: Optional[Psychosophy] = None
    mbti: Optional[str] = Field(default=None, max_length=50)


class AnalysisSection(BaseModel):
    rank: Optional[str] = Field(default=None, max_length=100)
    phrase: Optional[str] = Field(default=None, max_length=2000)
    image: Optional[str] = Field(default=None, max_length=2048)


class Analysis(BaseModel):
    feelings: Optional[AnalysisSection] = None
    preferences: Optional[AnalysisSection] = None
    intimacy: Optional[AnalysisSection] = None
    composite: Optional[dict] = None


# --- Main Character Model ---

class Character(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    source: Optional[str] = Field(default=None, max_length=200)
    series: Optional[str] = Field(default=None, max_length=200)
    image: Optional[str] = Field(default=None, max_length=2048)
    sprite: Optional[str] = Field(default=None, max_length=2048)
    typology: Optional[Typology] = None
    analysis: Optional[Analysis] = None
    tags: Optional[List[str]] = Field(default_factory=list, max_length=50)
    notes: Optional[str] = Field(default=None, max_length=10000)


class CharacterUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    source: Optional[str] = Field(default=None, max_length=200)
    series: Optional[str] = Field(default=None, max_length=200)
    image: Optional[str] = Field(default=None, max_length=2048)
    sprite: Optional[str] = Field(default=None, max_length=2048)
    typology: Optional[Typology] = None
    analysis: Optional[Analysis] = None
    tags: Optional[List[str]] = Field(default=None, max_length=50)
    notes: Optional[str] = Field(default=None, max_length=10000)
