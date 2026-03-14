from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import requests
import json
import os, re
from dotenv import load_dotenv

load_dotenv("../config/.env")

app = FastAPI(title="AI Shield Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

API_KEY = os.getenv("OPENROUTER_API_KEY", "YOUR_OPENROUTER_API_KEY")
MODEL   = "google/gemini-3.1-flash-lite-preview"

def load_user_agents(url):
    try:
        response = requests.get(url, timeout=5)
        response.raise_for_status()
        data = response.json()

        user_agents = set()

        for bot in data:
            instances = bot.get("instances", {})
            accepted = instances.get("accepted", [])
            for ua in accepted:
                user_agents.add(ua)

        return user_agents

    except Exception as e:
        print(f"Error loading user agents: {e}")
        return set()



AI_CRAWLER_USER_AGENTS = load_user_agents(os.getenv("USER_AGENTS_FILE", "https://raw.githubusercontent.com/arcjet/well-known-bots/refs/heads/main/well-known-bots.json"))

@app.post("/analyze")
def analyze(data: dict):
    """
    Accepts traffic metadata and returns a classification.
    """

    if not data:
        raise HTTPException(status_code=400, detail="Invalid input data")
    
    if "ua" in data and any(bot_ua in data["ua"] for bot_ua in AI_CRAWLER_USER_AGENTS):
        return {"classification": "crawler"}

    prompt = f"""
You are a cybersecurity AI. Analyze this HTTP traffic metadata and classify the source.

Traffic data:
- IP: {data.get("ip", "unknown")}
- Requests per second: {data.get("rps", 1)}
- User-Agent: {data.get("ua", "unknown")}
- Path requested: {data.get("path", "/")}
- Method: {data.get("method", "GET")}
- Cookies present: {data.get("cookies", "none")}

Classify the source as exactly one of:
  - human
  - crawler
  - scraper
  - ddos

Return ONLY a valid JSON object in this format, no explanation:
{{"classification": "human"}}
"""

    try:
        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": MODEL,
                "messages": [{"role": "user", "content": prompt}],
                "max_tokens": 50
            },
            timeout=10
        )
        #print(response.text)
        content = response.json()["choices"][0]["message"]["content"].strip()
        print(f"Raw AI response: {content}")
        
        if content.startswith("```"):
            content = content.split("```")[1]
            if content.startswith("json"):
                content = content[4:]

        result = json.loads(content)

        valid = {"human", "crawler", "scraper", "ddos"}
        if result.get("classification") not in valid:
            result["classification"] = "human"

        return result

    except Exception as e:
        print(f"AI engine error: {e}")
        return {"classification": "human"}


@app.get("/health")
def health():
    return {"status": "ok"}