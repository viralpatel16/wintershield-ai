# ❄️ WinterShield AI

### Intelligent Winter Environmental Decision Support

Built for AWS Winter Hacks 2026 by Team WinterByte.

WinterShield AI helps users understand environmental conditions, evaluate outdoor activity suitability, identify favourable forecast windows, and compare locations through an explainable analytics platform and an AWS Strands-powered AI assistant.

## Problem Statement

Winter conditions such as air pollution, fog, reduced visibility, low temperatures and changing weather can make outdoor activity planning difficult.

Traditional weather applications display environmental measurements but do not always explain how multiple environmental factors affect specific activities.

WinterShield AI transforms environmental forecasts into actionable, activity-specific decision support.

## Key Features

- Live weather and air quality data
- Indian city search and geocoding
- Explainable environmental risk assessment
- US AQI classification
- Activity-specific suitability scoring
- Recommended forecast time windows
- Interactive forecast charts
- Multi-location comparison
- AWS Strands AI Assistant
- Deterministic response formatting
- Input validation and hallucination mitigation
- Transparent methodology and limitations

## Supported Activities

- Walking
- Running
- Cycling
- Cricket
- Travel

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Visualization | Recharts |
| Backend | Python, FastAPI |
| Data Processing | Pandas, NumPy |
| AI Framework | AWS Strands Agents SDK |
| Local LLM | Qwen3:1.7b via Ollama |
| External Data | Open-Meteo APIs |
| Validation | Pydantic |
| Testing | Pytest, API Integration Tests |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[FastAPI Backend]
    B --> C[Open-Meteo APIs]
    C --> D[Data Preprocessing]
    D --> E[AQI Classification]
    D --> F[Environmental Risk Engine]
    F --> G[Activity Suitability Engine]
    G --> H[Recommendation Engine]
    G --> I[Location Comparison Engine]
    B --> J[Input Guardrails]
    J --> K[AWS Strands Agent]
    K <--> L[Qwen3 via Ollama]
    K --> M[Environmental Tools]
    M --> H
    M --> I
    M --> N[Verified Response Formatter]
    N --> A
```

## AWS Integration

WinterShield AI uses the AWS Strands Agents SDK to execute environmental analysis tools through a locally hosted language model.

The assistant supports four validated operations:

1. Location search
2. Environmental conditions retrieval
3. Activity planning
4. Multi-city comparison

User inputs are validated before agent execution. Environmental measurements, forecast timestamps and heuristic scores are formatted directly from verified tool results instead of relying on unrestricted language model generation.

The project runs locally and does not require AWS cloud credentials.

## Application Pages

1. Overview
2. Activity Planner
3. Forecast Analytics
4. Compare Locations
5. AI Assistant
6. Methodology

## Installation

### Prerequisites

- Python 3.13
- Node.js and npm
- Git
- Ollama
- Internet connection for environmental APIs

### Clone the repository

```bash
git clone https://github.com/viralpatel16/wintershield-ai.git
cd wintershield-ai
```

### Set up the backend (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

### Set up the local AI model

Install and start Ollama, then download the model:

```bash
ollama pull qwen3:1.7b
```

Verify that the model is available:

```bash
ollama list
```

### Start the backend

Run the following command from the backend directory:

```bash
python -m uvicorn app.main:app --reload --port 8000
```

Backend: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### Start the frontend

Open another terminal from the project root:

```bash
cd frontend
npm ci
npm run dev
```

Application: http://localhost:5173

## Example AI Assistant Questions

- What are the current environmental conditions in Vadodara?
- What is the best upcoming time for walking in Vadodara?
- Compare Vadodara and Delhi for running in the next 24 hours.
- What are the coordinates of Ahmedabad?

## Testing

The project includes environmental data tests, preprocessing checks, AQI boundary tests, risk and activity scenario tests, recommendation tests, location comparison tests, API integration checks, and live agent testing.

The frontend is checked using ESLint and the Vite production build.

## Responsible AI and Limitations

- Environmental information is forecast-based and may change.
- Risk and activity scores use explainable heuristic models, not trained clinical prediction models.
- Suitability scores do not represent probabilities of safety.
- Individual health, daylight, road conditions and local hazards are not fully assessed.
- The AI assistant uses validated request patterns and deterministic formatting to reduce hallucinations.
- Users should follow official environmental and emergency advisories.

## Data Sources and Credits

- [Open-Meteo Weather API](https://open-meteo.com/)
- [AWS Strands Agents SDK](https://strandsagents.com/)
- [Ollama](https://ollama.com/)
- [Qwen3](https://ollama.com/library/qwen3)

AI-assisted development: ChatGPT was used for project planning, code assistance, debugging, testing guidance and documentation.

## Future Scope

- Personalized environmental preferences
- Environmental alerts
- Daylight-aware activity recommendations
- Historical trend analysis
- Cloud deployment
- Additional natural language request support

## Developer

**Viral Patel**

B.Tech Information Technology  
Parul University, Gujarat, India

Team: WinterByte  
Participation: Solo

Hackathon: AWS Winter Hacks 2026

## Disclaimer

WinterShield AI is a forecast-based environmental decision-support prototype. It does not guarantee activity safety or replace official environmental or medical advice.