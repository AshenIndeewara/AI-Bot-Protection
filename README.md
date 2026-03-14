# AI Bot Protection (AI Shield)

![Dashboard Preview](images/dashboard.jpeg)

AI Bot Protection is a comprehensive, AI-driven traffic analysis and bot mitigation system. It leverages large language models and heuristics to classify and manage incoming HTTP traffic, ensuring your application is safe from scrapers, crawlers, and DDoS attacks while allowing legitimate human users.

## Project Structure

The repository is divided into three main components:

- **`ai-engine/`**: A Python-based FastAPI service that uses OpenRouter's API (with `google/gemini-3.1-flash-lite-preview` or similar) to classify request patterns as `human`, `crawler`, `scraper`, or `ddos`. 
- **`proxy-server/`**: A Node.js/Express.js reverse proxy that handles incoming traffic, enforces rate limits, screens simple bots based on user-agent signatures, and queries the `ai-engine` for more advanced AI-based routing decisions. Traffic is logged into a MongoDB database.
- **`dashboard/`**: A visually rich React frontend styled with Tailwind CSS to visualize traffic statistics, showing blocks, challenges, and allowed requests.
- **`config/`**: Contains shared configuration and environment variables for the ecosystem.

## Prerequisites

- Node.js (v16+)
- Python 3.8+
- MongoDB

## Installation & Setup

### 1. Configuration
Create a `.env` file in the `config/` directory:
```bash
cp config/.env.example config/.env # if available
```
Add necessary keys such as your MongoDB URI and `OPENROUTER_API_KEY`:
```env
MONGO_URI=mongodb://localhost:27017/aishield
OPENROUTER_API_KEY=your_api_key_here
USER_AGENTS_FILE=path_to_user_agents.json
```

### 2. AI Engine (Python)
Navigate to the `ai-engine` directory and install the dependencies.
```bash
cd ai-engine
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
*The AI Engine will run on `http://localhost:8000`.*

### 3. Proxy Server (Node.js)
Navigate to the proxy server directory.
```bash
cd ../proxy-server
npm install
node server.js
```
*The Proxy Server will run on `http://localhost:5000`.*

### 4. Admin Dashboard (React)
Navigate to the dashboard directory.
```bash
cd ../dashboard
npm install
npm start
```
*The local development server will start the React app on `http://localhost:3000`.*

## Features

- **AI-Driven Detection**: Instead of simple static rules, an LLM evaluates the traffic metadata (IP, Cookies, Rate, Path) to assess intent.
- **Bot Signature Matching**: Blocks known malicious user-agent patterns before passing traffic to the AI phase.
- **Rate Limiting**: Stops brute force efforts and rapid scraping patterns.
- **Data Persistence**: Uses MongoDB to store comprehensive logs of allowed and blocked requests for retrospective analysis.

## License

MIT License
