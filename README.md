# InsuredMine Node.js Technical Assessment

A robust backend application for managing insurance data with CSV upload, policy search, aggregation APIs, real-time CPU monitoring, and scheduled message services.

## 📋 Table of Contents

- [Features]
- [Tech Stack]
- [Project Structure]
- [Prerequisites]
- [Installation & Setup]
- [Environment Variables]
- [Running the Application]
- [API Documentation]
- [Testing APIs]
- [Architecture]
- [Key Implementation Details]
- [Author]

---

## ✨ Features

### Task 1: Data Management
- ✅ **CSV/XLSX Upload API** with Worker Threads for non-blocking processing
- ✅ **Search API** to find policy information by username
- ✅ **Aggregation API** to get policy statistics grouped by users
- ✅ **6 Separate Collections**: Agent, User, Account, LOB, Carrier, Policy

### Task 2: System Monitoring & Scheduling
- ✅ **Real-time CPU Monitoring** with automatic server restart at 70% usage
- ✅ **Scheduled Message Service** for time-based database operations

### Additional Features
- ✅ Comprehensive **Winston Logging** (console + file)
- ✅ Robust **Error Handling** with detailed logs
- ✅ **MongoDB Indexing** for optimized queries
- ✅ **RESTful API Design** with proper status codes

---

## 🛠️ Tech Stack

- **Runtime:** Node.js (v24.11.0)
- **Framework:** Express.js
- **Database:** MongoDB (v5+)
- **ODM:** Mongoose
- **Worker Threads:** Native Node.js Worker Threads API
- **File Upload:** Multer
- **CSV Parsing:** csv-parser
- **Scheduling:** node-schedule
- **Logging:** Winston
- **CPU Monitoring:** os-utils

---

## 📁 Project Structure

insuredmine-assignment/
├── src/
│ ├── config/
│ │ ├── db.js # MongoDB connection
│ │ └── logger.js # Winston logger configuration
│ ├── models/
│ │ ├── agent.model.js
│ │ ├── user.model.js
│ │ ├── account.model.js
│ │ ├── lob.model.js # Line of Business (Categories)
│ │ ├── carrier.model.js # Insurance Companies
│ │ ├── policy.model.js
│ │ └── scheduledMessage.model.js
│ ├── controllers/
│ │ ├── upload.controller.js # CSV upload handler
│ │ ├── search.controller.js # Policy search by username
│ │ └── aggregate.controller.js # Aggregated policy data
│ ├── services/
│ │ ├── cpuMonitor.service.js # Real-time CPU monitoring
│ │ └── scheduler.service.js # Scheduled message service
│ ├── workers/
│ │ └── csvWorker.js # Worker thread for CSV processing
│ ├── routes/
│ │ └── index.js # API routes
│ └── app.js # Main application entry
├── logs/ # Auto-generated log files
├── uploads/ # Temporary uploaded files
├── .env # Environment variables (not in repo)
├── .env.example # Environment template
├── .gitignore # Git ignore rules
├── package.json # Dependencies
└── README.md # This file


---

## ⚙️ Prerequisites

Before running this project, ensure you have:

- **Node.js** (v22 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v8.22) - [Download](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** package manager
- **Postman** (optional, for API testing) - [Download](https://www.postman.com/downloads/)


### Verify Installation:
node --version # Should show v22.x or higher
npm --version # Should show 11.6.1
mongod --version # Should show v8.x or higher


---


## 🚀 Installation & Setup

### 1. Clone the Repository
git clone https://github.com/YOUR_USERNAME/insuredmine-assignment.git
cd insuredmine-assignment


### 2. Install Dependencies
npm install


### 3. Create Required Directories
mkdir logs uploads


### 4. Setup Environment Variables
Copy the example env file
cp .env.example .env

Edit .env file with your configuration
Default values work for local development


### 5. Start MongoDB
Windows (if installed as service)
net start MongoDB

macOS/Linux
sudo systemctl start mongod

OR run directly
mongod


### 6. Verify MongoDB Connection
Open MongoDB shell
mongosh

You should see MongoDB connection successful


---

## 🔐 Environment Variables

Create a `.env` file in the root directory with the following variables:

Server Configuration
PORT=3000
NODE_ENV=development

MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/insuredmine

CPU Monitoring Threshold (percentage)
CPU_THRESHOLD=70

Logging Level (error, warn, info, debug)
LOG_LEVEL=info

---

## ▶️ Running the Application

### Development Mode (with auto-restart)
npm run dev


### Production Mode
npm start


### Expected Output:
[2025-11-23 08:00:00] INFO: Agent model initialized
[2025-11-23 08:00:00] INFO: User model initialized
[2025-11-23 08:00:00] INFO: Policy model initialized
[2025-11-23 08:00:00] INFO: Attempting to connect to MongoDB...
[2025-11-23 08:00:00] INFO: ✅ MongoDB Connected Successfully
[2025-11-23 08:00:00] INFO: Database: insuredmine
[2025-11-23 08:00:00] INFO: 🚀 Server running on port 3000
[2025-11-23 08:00:00] INFO: Environment: development
[2025-11-23 08:00:00] INFO: MongoDB: mongodb://localhost:27017/insuredmine
[2025-11-23 08:00:00] INFO: Starting CPU monitor with threshold: 70%


---

## 📚 API Documentation

### Base URL
http://localhost:3000/api


### Health Check
GET /health

**Response:**
{
"success": true,
"status": "Server is running",
"timestamp": "2025-11-23T08:00:00.000Z",
"uptime": 120.456,
"memory": { ... }
}

---

### 1. Upload CSV/XLSX File

**Endpoint:**
POST /api/upload

**Content-Type:** `multipart/form-data`

**Body:**
- `file` (required): CSV or XLSX file

**Example using cURL:**
curl -X POST http://localhost:3000/api/upload -F "file=@data-sheet-Node-js-Assesment-2-1.csv"


**Example using Postman:**
1. Select `POST` method
2. URL: `http://localhost:3000/api/upload`
3. Go to `Body` tab
4. Select `form-data`
5. Key: `file` (type: File)
6. Value: Select your CSV file

**Success Response (200):**

{
"success": true,
"message": "File uploaded and processed successfully",
"details": "Successfully processed 500 records. Errors: 0",
"stats": {
"total": 500,
"processed": 500,
"errors": 0
},
"processingTime": "12.34s"
}


**Error Response (400):**
{
"success": false,
"error": "No file uploaded. Please provide a CSV/XLSX file"
}


---

### 2. Search Policy by Username

**Endpoint:**
GET /api/search?username=<firstname>


**Query Parameters:**
- `username` (required): First name of the user

**Example:**
curl "http://localhost:3000/api/search?username=John"


**Success Response (200):**

```
{
  "success": true,
  "user": {
    "id": "673e5f2a1234567890abcdef",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890"
  },
  "totalPolicies": 3,
  "policies": [
    {
      "_id": "673e5f2a...",
      "policyNumber": "ABC123",
      "policyStartDate": "2019-01-01T00:00:00.000Z",
      "policyEndDate": "2020-01-01T00:00:00.000Z",
      "policyCategory": {
        "_id": "...",
        "categoryName": "Commercial Auto"
      },
      "company": {
        "_id": "...",
        "companyName": "Integon Gen Ins Corp"
      },
      "user": {
        "_id": "...",
        "firstName": "John Doe",
        "email": "john@example.com"
      }
    }
  ]
}
```

**Error Response (404):**
```
{
  "success": false,
  "message": "User not found"
}
```

---

### 3. Get Aggregated Policies

**Endpoint:**
```
GET /api/aggregate
```

**Example:**
```
curl http://localhost:3000/api/aggregate
```

**Success Response (200):**
```
{
  "success": true,
  "totalUsers": 150,
  "data": [
    {
      "userId": "673e5f2a1234567890abcdef",
      "userName": "John Doe",
      "email": "john@example.com",
      "phone": "1234567890",
      "totalPolicies": 5,
      "policies": [
        {
          "policyNumber": "P001",
          "policyStartDate": "2019-01-01T00:00:00.000Z",
          "policyEndDate": "2020-01-01T00:00:00.000Z",
          "company": "ABC Insurance",
          "category": "Auto"
        }
      ]
    }
  ]
}
```

---

### 4. Schedule Message

**Endpoint:**
```
POST /api/schedule-message
```

**Content-Type:** `application/json`

**Body:**
```
{
  "message": "Policy renewal reminder",
  "day": "2025-11-24",
  "time": "15:30"
}
```

**Example using cURL:**
```
curl -X POST http://localhost:3000/api/schedule-message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Test message",
    "day": "2025-11-24",
    "time": "15:30"
  }'
```

**Success Response (201):**
```
{
  "success": true,
  "message": "Message scheduled successfully",
  "data": {
    "id": "673e5f2a1234567890abcdef",
    "message": "Policy renewal reminder",
    "scheduledDate": "2025-11-24T15:30:00.000Z",
    "status": "pending"
  }
}
```

**Error Response (400):**
```
{
  "success": false,
  "error": "Scheduled time must be in the future",
  "providedDate": "2025-11-23T10:00:00.000Z",
  "currentDate": "2025-11-23T12:00:00.000Z"
}
```

---

## 🧪 Testing APIs

### Using Postman

1. **Import Collection:**
   - Create a new collection named "InsuredMine APIs"
   - Add all 4 endpoints

2. **Test Upload:**
   - Use sample CSV file from repository
   - Check response stats

3. **Test Search:**
   - Use a firstname from uploaded CSV
   - Verify policy details returned

4. **Test Aggregate:**
   - Check total users count
   - Verify policy grouping

5. **Test Schedule:**
   - Use future date/time
   - Verify DB entry created

### Using cURL

All cURL examples are provided in the API Documentation section above.

---

## 🏗️ Architecture

### System Design

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT (Postman/Frontend)               │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP Requests
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    Express.js REST API                       │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │ Upload API  │  │  Search API  │  │ Aggregate API    │   │
│  │ (Worker)    │  │  (Username)  │  │ (Per User)       │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │    Background Services (CPU Monitor + Scheduler)    │   │
│  └─────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │ Mongoose ODM
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                      MongoDB Database                        │
│  Collections: agents, users, accounts, lobs, carriers,      │
│               policies, scheduledmessages                    │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow: CSV Upload

```
User uploads CSV
    ↓
Multer saves to uploads/ (temp)
    ↓
Worker Thread spawned
    ↓
Main Thread continues (non-blocking)
    ↓
Worker processes CSV:
  ├─ Parse rows
  ├─ Create/Find Agents
  ├─ Create/Find Users
  ├─ Create/Find Accounts
  ├─ Create/Find LOBs
  ├─ Create/Find Carriers
  └─ Create Policies (with references)
    ↓
Worker sends completion message
    ↓
Response sent to client
    ↓
Temp file deleted
```

---

## 🔑 Key Implementation Details

### 1. Worker Threads for Performance

**Why?** CSV processing can take several seconds for large files. Worker threads prevent blocking the main event loop.

```
const worker = new Worker('./csvWorker.js', {
  workerData: { filePath, mongoUri }
});

worker.on('message', (result) => {
  // Processing complete
});
```

### 2. MongoDB Relationships

Six separate collections with proper referencing:

```
// Policy references User, Carrier, and LOB
{
  policyNumber: "ABC123",
  user: ObjectId("..."),           // FK to users
  company: ObjectId("..."),        // FK to carriers
  policyCategory: ObjectId("...")  // FK to lobs
}
```

### 3. Real-time CPU Monitoring

Prevents server crashes due to high CPU usage:

```
setInterval(() => {
  os.cpuUsage((usage) => {
    if (usage * 100 >= 70) {
      process.exit(1); // Auto-restart by PM2/nodemon
    }
  });
}, 5000);
```

### 4. Scheduled Message Service

Uses node-schedule for time-based operations:

```
schedule.scheduleJob(scheduledDate, async () => {
  await ScheduledMessage.updateOne(
    { _id: msgId },
    { status: 'sent' }
  );
});
```

---

## 🐛 Troubleshooting

### MongoDB Connection Failed

**Error:** `MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017`

**Solution:**
```
# Check if MongoDB is running
mongosh

# If not, start it:
# Windows:
net start MongoDB

# macOS/Linux:
sudo systemctl start mongod
```

### Port Already in Use

**Error:** `EADDRINUSE: address already in use :::3000`

**Solution:**
```
# Find process using port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:3000 | xargs kill -9

# OR change PORT in .env file
```

### Worker Thread Errors

**Error:** `Cannot find module '../models/...'`

**Solution:**
- Worker thread uses absolute paths
- Models are defined inline in csvWorker.js
- Ensure all model files exist in src/models/

### File Upload Issues

**Error:** `Multer: File too large`

**Solution:**
```
// In upload.controller.js, increase limit:
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});
```

---

## 📊 Database Schema

### Collections Overview

| Collection | Purpose | Key Fields |
|------------|---------|------------|
| `agents` | Insurance agents | agentName |
| `users` | Policy holders | firstName, email, phone, dob, address |
| `accounts` | User accounts | accountName |
| `lobs` | Lines of Business (categories) | categoryName |
| `carriers` | Insurance companies | companyName |
| `policies` | Insurance policies | policyNumber, user (ref), company (ref), category (ref) |
| `scheduledmessages` | Scheduled notifications | message, scheduledDate, status |

### Verify Data in MongoDB

```
# Open MongoDB shell
mongosh

# Switch to database
use insuredmine

# Show all collections
show collections

# Count documents
db.users.countDocuments()
db.policies.countDocuments()

# Sample query
db.policies.findOne()
```

---

## 📈 Performance Optimizations

1. **Indexes:** Created on frequently queried fields
2. **Worker Threads:** Non-blocking CSV processing
3. **Aggregation Pipeline:** Efficient data grouping
4. **Connection Pooling:** MongoDB default pool (5 connections)
5. **Logging:** File-based logging doesn't block I/O

---

## 🔒 Security Considerations

- ✅ Environment variables for sensitive data
- ✅ Input validation on all APIs
- ✅ MongoDB injection prevention (Mongoose sanitization)
- ✅ File upload restrictions (CSV/XLSX only)
- ✅ Error messages don't expose internal details

---

## 📝 Logging

### Log Files Location
```
logs/
├── combined.log    # All logs (info, warn, error)
└── error.log       # Error logs only
```

### Log Levels
- `info`: General information (API calls, connections)
- `warn`: Warnings (duplicate entries, retries)
- `error`: Errors (failures, exceptions)

### View Logs
```
# Real-time console logs
npm run dev

# View combined logs
cat logs/combined.log

# View error logs only
cat logs/error.log

# Follow logs in real-time
tail -f logs/combined.log
```

---
NOTE:- right now working only on dev environment
## 🚀 Deployment (Production)
### Using PM2 (Process Manager)

```
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start src/app.js --name insuredmine

# View logs
pm2 logs insuredmine

# Restart on crash (auto-enabled)
pm2 resurrect
```

### Environment Variables for Production

```
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/insuredmine
PORT=3000
CPU_THRESHOLD=70
LOG_LEVEL=error
```

-------------------------------COMPLETED------------------------------


