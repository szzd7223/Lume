import sqlite3
import datetime
from typing import List, Optional
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from google import genai
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# Add CORS middleware to allow all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_NAME = "health_app.db"

def get_db():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS settings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_name TEXT,
            last_period_date TEXT,
            cycle_length INTEGER DEFAULT 28
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT,
            mood TEXT,
            symptoms TEXT,
            notes TEXT,
            flow TEXT,
            cycle_day INTEGER
        )
    """)
    conn.commit()
    conn.close()

@app.on_event("startup")
def startup_event():
    init_db()

# Pydantic models for request bodies
class SetupRequest(BaseModel):
    user_name: str
    last_period_date: str
    cycle_length: Optional[int] = 28

class LogRequest(BaseModel):
    mood: str
    symptoms: List[str]
    notes: str
    flow: str

class InsightRequest(BaseModel):
    mood: str
    symptoms: List[str]
    notes: str
    cycle_day: int
    phase: str

def get_cycle_stats(last_period_date_str: str, cycle_length: int):
    last_period = datetime.datetime.strptime(last_period_date_str, "%Y-%m-%d").date()
    today = datetime.date.today()
    
    # Calculate total days since the original start date
    days_since_start = (today - last_period).days
    
    # Wrap around to the current cycle day (1 to cycle_length)
    # Using modulo to handle cases where the setup date was long ago
    current_day = (days_since_start % cycle_length) + 1
    
    # Find how many full cycles have passed to predict the NEXT period
    cycles_passed = days_since_start // cycle_length
    next_period_date = last_period + datetime.timedelta(days=(cycles_passed + 1) * cycle_length)
    
    # Ovulation is typically 14 days BEFORE the next period starts
    ovulation_date = next_period_date - datetime.timedelta(days=14)
    
    return current_day, next_period_date.strftime("%Y-%m-%d"), ovulation_date.strftime("%Y-%m-%d")

def get_phase(cycle_day: int, cycle_length: int) -> str:
    # Ovulation day is estimated as 14 days before the next cycle
    ovulation_day = cycle_length - 14
    
    if 1 <= cycle_day <= 5:
        return "Menstrual"
    elif 6 <= cycle_day < ovulation_day:
        return "Follicular"
    elif ovulation_day <= cycle_day <= ovulation_day + 1: # 2-day peak window
        return "Ovulation"
    else:
        return "Luteal"

# POST /setup — accepts user_name, last_period_date, cycle_length (optional, default 28). 
# If a settings row already exists, update it. If not, insert it.
@app.post("/setup")
async def setup(data: SetupRequest):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM settings LIMIT 1")
    row = cursor.fetchone()
    
    if row:
        cursor.execute(
            "UPDATE settings SET user_name = ?, last_period_date = ?, cycle_length = ? WHERE id = ?",
            (data.user_name, data.last_period_date, data.cycle_length, row["id"])
        )
    else:
        cursor.execute(
            "INSERT INTO settings (user_name, last_period_date, cycle_length) VALUES (?, ?, ?)",
            (data.user_name, data.last_period_date, data.cycle_length)
        )
    conn.commit()
    conn.close()
    return {"message": "Settings saved successfully"}

# POST /log — accepts mood (text), symptoms (array of strings, join them comma-separated before saving), notes (text), flow (text). 
# Automatically calculate cycle_day from today's date and last_period_date stored in settings. Save everything to the logs table.
@app.post("/log")
async def log_entry(data: LogRequest):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT last_period_date FROM settings LIMIT 1")
    row = cursor.fetchone()
    
    if not row:
        return {"error": "Setup not completed yet"}, 400
    
    last_period_date = row["last_period_date"]
    
    # Get cycle_length from settings
    cursor.execute("SELECT cycle_length FROM settings LIMIT 1")
    settings_row = cursor.fetchone()
    cycle_length = settings_row["cycle_length"] if settings_row else 28
    
    current_day, _, _ = get_cycle_stats(last_period_date, cycle_length)
    today_str = datetime.date.today().strftime("%Y-%m-%d")
    symptoms_str = ",".join(data.symptoms)
    
    cursor.execute(
        "INSERT INTO logs (date, mood, symptoms, notes, flow, cycle_day) VALUES (?, ?, ?, ?, ?, ?)",
        (today_str, data.mood, symptoms_str, data.notes, data.flow, current_day)
    )
    conn.commit()
    conn.close()
    return {"message": "Log saved successfully", "cycle_day": current_day}

# GET /dashboard — returns: user_name, current cycle_day, current phase, cycle_length, 
# last_period_date, predicted_next_period, ovulation_date, and last 5 logs.
@app.get("/dashboard")
async def dashboard():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT user_name, last_period_date, cycle_length FROM settings LIMIT 1")
    settings = cursor.fetchone()
    
    if not settings:
        return {"error": "Setup not completed yet"}, 400
    
    user_name = settings["user_name"]
    last_period_date_str = settings["last_period_date"]
    cycle_length = settings["cycle_length"]
    
    # Calculate dynamic stats
    current_day, next_period, ovulation = get_cycle_stats(last_period_date_str, cycle_length)
    current_phase = get_phase(current_day, cycle_length)
    
    cursor.execute("SELECT date, mood, symptoms, flow, notes, cycle_day FROM logs ORDER BY id DESC LIMIT 5")
    last_logs = [dict(row) for row in cursor.fetchall()]
    
    conn.close()
    
    return {
        "user_name": user_name,
        "cycle_day": current_day,
        "current_phase": current_phase,
        "cycle_length": cycle_length,
        "last_period_date": last_period_date_str,
        "next_period_date": next_period,
        "ovulation_date": ovulation,
        "recent_logs": last_logs
    }

# GET /logs/all — returns every single log entry from the logs table.
@app.get("/logs/all")
async def all_logs():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT date, mood, symptoms, flow, notes, cycle_day FROM logs ORDER BY id DESC")
    logs = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return logs

# POST /insight — accepts mood, symptoms, notes, cycle_day, phase. Calls Gemini API.
@app.post("/insight")
async def get_insight(data: InsightRequest):
    try:
        client = genai.Client()
        prompt = f"The user is on day {data.cycle_day} of their menstrual cycle, currently in the {data.phase} phase. They are feeling {data.mood} today and have these symptoms: {', '.join(data.symptoms)}. They also noted: {data.notes}. Give a warm, helpful, personalized 3-4 sentence health insight based on this. Keep it conversational and caring, not clinical."
        
        response = client.models.generate_content(
            model="gemini-3-flash-preview",
            contents=prompt
        )
        
        return {"insight": response.text}
    except Exception as e:
        print(f"Error generating insight: {e}")
        return {"error": str(e)}, 500