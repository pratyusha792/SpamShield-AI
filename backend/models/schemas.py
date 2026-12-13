
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field


class SignupIn(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserOut(BaseModel):
    id: str
    name: str
    email: str


class TokenOut(BaseModel):
    access_token: str
    user: UserOut


class AnalyzeIn(BaseModel):
    subject: str = Field(default="", max_length=300)
    content: str = Field(min_length=10, max_length=50000)
    message_type: Literal["email", "sms"] = "email"


class AnalysisOut(BaseModel):
    id: str
    subject: str
    content: str
    message_type: Literal["EMAIL", "SMS"] = "EMAIL"

    classification: Literal["SPAM", "NOT SPAM", "NEEDS REVIEW"]
    spam_probability: float
    risk_level: Literal["Low", "Medium", "High"]

    suspicious_phrases: list[str]
    urls: list[str]
    suspicious_urls: list[str]
    reasons: list[str]

    explanation: str
    engine: str
    created_at: datetime


class DayStat(BaseModel):
    date: str
    spam: int
    not_spam: int


class StatsOut(BaseModel):
    total: int
    spam: int
    not_spam: int
    spam_rate: float
    daily: list[DayStat]
    recent: list[AnalysisOut]
