# BijliSanket ⚡
AI voice alerts that reach every farmer before lightning does.

**Team Flash** – KIIT ICDCIT 2027 Hackathon  
Track 1: Healthy & Empowered Villages – Disaster preparedness and emergency response

## What it does
- AI predicts which villages are at high lightning (storm) risk in the next hour
- Automatic voice call in the local language (Odia for the pilot) to every keypad phone in the zone
- "Press 1 if safe" – no answer → retry → SMS → village volunteer alerted
- Help line after a strike: first-aid voice guide + 108 alert
- Live dashboard for officials

## Folders
| Folder | Owner | Contents |
|---|---|---|
| `model/` | Shreya | ERA5 data, XGBoost storm-risk model |
| `backend/` | Aryan | FastAPI server, Twilio voice calls |
| `dashboard/` | Priyanshi & Tanishqa | Map, Send alert, live status |
| `audio/` | Tanishqa | Odia voice messages |
| `data/` | Tanishqa & Shreya | villages.csv, people.csv, risk_replay.csv |

## Team
Priyanshi Goyal (Lead) · Shreya Pankaj · Aryan Rath · Tanishqa Jaiswal
