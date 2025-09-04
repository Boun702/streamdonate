# StreamDonate Platform

แพลตฟอร์มการบริจาคแบบเรียลไทม์สำหรับ Live Streaming ที่เชื่อมต่อผู้บริจาค (Donors), สตรีมเมอร์ (Streamers), และระบบชำระเงิน PhaPay พร้อมส่งการแจ้งเตือนไปยัง Streamlabs เพื่อแสดงบนหน้าจอสตรีม

## ✨ คุณสมบัติหลัก

- 🎯 **หน้าบริจาคเฉพาะสตรีมเมอร์** - URL แบบ `/s/:streamerHandle`
- 💳 **ชำระเงินผ่าน PhaPay** - รองรับ BCEL, JDB, LDB, IB
- 🔔 **การแจ้งเตือนแบบเรียลไทม์** - เชื่อมต่อกับ Streamlabs API
- 📊 **แดชบอร์ดสตรีมเมอร์** - จัดการการตั้งค่าและดูสถิติ
- 🔒 **ความปลอดภัยสูง** - การยืนยันธุรกรรมและ rate limiting
- 📱 **Responsive Design** - รองรับทั้งเดสก์ท็อปและมือถือ

## 🏗️ สถาปัตยกรรม

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Database      │
│   (React/Vite)  │◄──►│ (Node.js/Express)│◄──►│  (PostgreSQL)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       
         │                       ▼                       
         │              ┌─────────────────┐              
         │              │   PhaPay API    │              
         │              └─────────────────┘              
         │                       │                       
         ▼                       ▼                       
┌─────────────────┐    ┌─────────────────┐              
│   User Browser  │    │ Streamlabs API  │              
└─────────────────┘    └─────────────────┘              
```

## 🚀 เริ่มต้นใช้งาน

### ข้อกำหนดระบบ

- Node.js 18+ 
- Docker และ Docker Compose
- PostgreSQL (หรือใช้ Docker)
- VS Code (แนะนำ)

### การติดตั้งแบบ Local Development

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd streamdonate-platform
   ```

2. **ตั้งค่า Environment Variables**
   ```bash
   cp .env.example .env
   ```
   
   แก้ไขไฟล์ `.env`:
   ```env
   PHA_PAY_API_KEY=your_phapay_api_key
   PHA_PAY_SECRET_KEY=your_phapay_secret_key
   STREAMLABS_CLIENT_ID=your_streamlabs_client_id
   STREAMLABS_CLIENT_SECRET=your_streamlabs_client_secret
   STREAMLABS_REDIRECT_URI=http://localhost:5000/auth/streamlabs/callback
   SESSION_SECRET=your_random_session_secret
   ```

3. **เริ่มต้นด้วย Docker Compose**
   ```bash
   docker-compose up -d
   ```

4. **หรือรันแบบ Manual**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm install
   npm run dev

   # Terminal 2 - Frontend  
   cd frontend
   npm install
   npm run dev

   # Terminal 3 - Database
   docker run --name postgres-streamdonate \
     -e POSTGRES_DB=streamdonate \
     -e POSTGRES_USER=user \
     -e POSTGRES_PASSWORD=password \
     -p 5432:5432 -d postgres:13
   ```

5. **เข้าถึงแอปพลิเคชัน**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Database: localhost:5432




## 💻 การตั้งค่า VS Code

### Extensions ที่แนะนำ

ติดตั้ง extensions เหล่านี้ใน VS Code เพื่อประสบการณ์การพัฒนาที่ดีที่สุด:

```json
{
  "recommendations": [
    "ms-vscode.vscode-typescript-next",
    "bradlc.vscode-tailwindcss",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-eslint",
    "ms-vscode-remote.remote-containers",
    "ms-vscode.vscode-docker",
    "ms-vscode.vscode-json"
  ]
}
```

### การตั้งค่า Workspace

1. **เปิด VS Code ในโฟลเดอร์โปรเจกต์**
   ```bash
   code streamdonate-platform
   ```

2. **ติดตั้ง Extensions ที่แนะนำ**
   - กด `Ctrl+Shift+P` (หรือ `Cmd+Shift+P` บน Mac)
   - พิมพ์ "Extensions: Show Recommended Extensions"
   - ติดตั้ง extensions ทั้งหมดที่แนะนำ

3. **ตั้งค่า Tasks สำหรับ Development**
   
   สร้างไฟล์ `.vscode/tasks.json`:
   ```json
   {
     "version": "2.0.0",
     "tasks": [
       {
         "label": "Start Backend Dev",
         "type": "shell",
         "command": "npm run dev",
         "options": {
           "cwd": "${workspaceFolder}/backend"
         },
         "group": "build",
         "presentation": {
           "echo": true,
           "reveal": "always",
           "focus": false,
           "panel": "new"
         }
       },
       {
         "label": "Start Frontend Dev", 
         "type": "shell",
         "command": "npm run dev",
         "options": {
           "cwd": "${workspaceFolder}/frontend"
         },
         "group": "build",
         "presentation": {
           "echo": true,
           "reveal": "always", 
           "focus": false,
           "panel": "new"
         }
       },
       {
         "label": "Start All Services",
         "dependsOrder": "parallel",
         "dependsOn": ["Start Backend Dev", "Start Frontend Dev"],
         "group": {
           "kind": "build",
           "isDefault": true
         }
       }
     ]
   }
   ```

4. **เริ่มต้น Development**
   - กด `Ctrl+Shift+P` และพิมพ์ "Tasks: Run Task"
   - เลือก "Start All Services" เพื่อเริ่มทั้ง backend และ frontend พร้อมกัน

### Debug Configuration

สร้างไฟล์ `.vscode/launch.json` สำหรับ debugging:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Backend",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/backend/index.js",
      "env": {
        "NODE_ENV": "development"
      },
      "envFile": "${workspaceFolder}/.env",
      "console": "integratedTerminal",
      "restart": true,
      "runtimeExecutable": "nodemon",
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
```


## 🔑 การขอ API Keys

### PhaPay API Keys

1. **สมัครบัญชี PhaPay Developer**
   - ไปที่ [PhaPay Developer Portal](https://payment-gateway.lailaolab.com)
   - สมัครบัญชีและยืนยันตัวตน

2. **สร้าง Application**
   - เข้าสู่ระบบและไปที่ Dashboard
   - สร้าง Application ใหม่
   - ตั้งค่า Webhook URL: `https://yourdomain.com/api/payment/webhook`

3. **รับ API Keys**
   - คัดลอก `API Key` และ `Secret Key`
   - ใส่ในไฟล์ `.env`:
     ```env
     PHA_PAY_API_KEY=your_api_key_here
     PHA_PAY_SECRET_KEY=your_secret_key_here
     ```

### Streamlabs API Keys

1. **สร้าง Streamlabs App**
   - ไปที่ [Streamlabs Developer Console](https://streamlabs.com/dashboard#/settings/api-settings)
   - คลิก "Create App"

2. **ตั้งค่า OAuth**
   - **App Name**: StreamDonate Platform
   - **Redirect URI**: `http://localhost:5000/auth/streamlabs/callback`
   - **Scopes**: `donations.create`, `alerts.create`

3. **รับ Client Credentials**
   - คัดลอก `Client ID` และ `Client Secret`
   - ใส่ในไฟล์ `.env`:
     ```env
     STREAMLABS_CLIENT_ID=your_client_id_here
     STREAMLABS_CLIENT_SECRET=your_client_secret_here
     STREAMLABS_REDIRECT_URI=http://localhost:5000/auth/streamlabs/callback
     ```

### การทดสอบด้วย ngrok

สำหรับการทดสอบ webhook ในสภาพแวดล้อม local:

1. **ติดตั้ง ngrok**
   ```bash
   # macOS
   brew install ngrok
   
   # Windows
   choco install ngrok
   
   # หรือดาวน์โหลดจาก https://ngrok.com/download
   ```

2. **เริ่มต้น ngrok**
   ```bash
   # เปิด tunnel ไปยัง backend port
   ngrok http 5000
   ```

3. **อัปเดต Webhook URL**
   - คัดลอก HTTPS URL จาก ngrok (เช่น `https://abc123.ngrok.io`)
   - อัปเดต PhaPay webhook URL เป็น: `https://abc123.ngrok.io/api/payment/webhook`
   - อัปเดต Streamlabs redirect URI เป็น: `https://abc123.ngrok.io/auth/streamlabs/callback`

4. **ทดสอบ Webhook**
   ```bash
   # ส่ง test webhook
   curl -X POST https://abc123.ngrok.io/api/payment/webhook \
     -H "Content-Type: application/json" \
     -d '{
       "transactionId": "test_123",
       "tag1": "test_streamer", 
       "tag2": "order_123",
       "status": "success",
       "amount": 50000,
       "currency": "LAK"
     }'
   ```


## 📚 API Documentation

### Donation API

#### สร้างการบริจาค
```http
POST /api/donate/create
Content-Type: application/json

{
  "streamerId": "test_streamer",
  "amount": 50000,
  "currency": "LAK",
  "message": "Great stream!",
  "anonymous": false
}
```

**Response:**
```json
{
  "redirectURL": "https://payment-gateway.lailaolab.com/pay/abc123",
  "linkCode": "abc123",
  "transactionRef": "order_1234567890_xyz"
}
```

#### รับ Webhook จาก PhaPay
```http
POST /api/payment/webhook
Content-Type: application/json

{
  "transactionId": "phapay_txn_123",
  "tag1": "test_streamer",
  "tag2": "order_1234567890_xyz", 
  "status": "success",
  "amount": 50000,
  "currency": "LAK"
}
```

### Streamer API

#### ดูข้อมูลสตรีมเมอร์
```http
GET /api/streamer/:id
```

**Response:**
```json
{
  "id": "test_streamer",
  "handle": "test_streamer",
  "displayName": "Test Streamer",
  "profileImage": "https://via.placeholder.com/150",
  "description": "Welcome to my stream!",
  "isActive": true,
  "streamlabsConnected": false,
  "totalDonations": 150000,
  "recentDonations": []
}
```

#### ดูการบริจาคของสตรีมเมอร์
```http
GET /api/streamer/:id/donations?limit=10&offset=0
```

**Response:**
```json
{
  "donations": [
    {
      "id": 1,
      "amount": 50000,
      "currency": "LAK", 
      "message": "Great stream!",
      "donorName": "Anonymous",
      "timestamp": "2024-01-01T12:00:00Z"
    }
  ],
  "total": 1,
  "limit": 10,
  "offset": 0
}
```

### Authentication API

#### เชื่อมต่อ Streamlabs
```http
GET /auth/streamlabs
```
Redirect ไปยัง Streamlabs OAuth

#### Streamlabs Callback
```http
GET /auth/streamlabs/callback?code=abc123
```
รับ authorization code และแลกเป็น access token

#### ตัดการเชื่อมต่อ Streamlabs
```http
POST /auth/streamlabs/disconnect
Content-Type: application/json

{
  "streamerId": "test_streamer"
}
```

### cURL Examples

```bash
# สร้างการบริจาค
curl -X POST http://localhost:5000/api/donate/create \
  -H "Content-Type: application/json" \
  -d '{
    "streamerId": "test_streamer",
    "amount": 50000,
    "currency": "LAK",
    "message": "Keep up the great work!",
    "anonymous": false
  }'

# ดูข้อมูลสตรีมเมอร์
curl http://localhost:5000/api/streamer/test_streamer

# ดูการบริจาค
curl "http://localhost:5000/api/streamer/test_streamer/donations?limit=5"

# ทดสอบ webhook
curl -X POST http://localhost:5000/api/payment/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "transactionId": "test_txn_123",
    "tag1": "test_streamer",
    "tag2": "order_123", 
    "status": "success",
    "amount": 25000,
    "currency": "LAK"
  }'
```


## 🚀 Production Deployment

### การ Deploy ด้วย Docker

1. **เตรียม Environment Variables**
   ```bash
   # สร้างไฟล์ .env สำหรับ production
   cp .env.example .env.production
   ```
   
   อัปเดตค่าต่างๆ สำหรับ production:
   ```env
   NODE_ENV=production
   DATABASE_URL=postgres://user:secure_password@db:5432/streamdonate
   PHA_PAY_API_KEY=your_production_api_key
   PHA_PAY_SECRET_KEY=your_production_secret_key
   STREAMLABS_CLIENT_ID=your_production_client_id
   STREAMLABS_CLIENT_SECRET=your_production_client_secret
   STREAMLABS_REDIRECT_URI=https://yourdomain.com/auth/streamlabs/callback
   SESSION_SECRET=your_very_secure_random_session_secret
   ```

2. **Build และ Deploy**
   ```bash
   # Build images
   docker-compose -f docker-compose.prod.yml build

   # Start services
   docker-compose -f docker-compose.prod.yml up -d

   # ดู logs
   docker-compose -f docker-compose.prod.yml logs -f
   ```

3. **ตั้งค่า SSL Certificate (ด้วย Let's Encrypt)**
   ```bash
   # ติดตั้ง certbot
   sudo apt install certbot python3-certbot-nginx

   # ขอ certificate
   sudo certbot --nginx -d yourdomain.com

   # ตั้งค่า auto-renewal
   sudo crontab -e
   # เพิ่มบรรทัด: 0 12 * * * /usr/bin/certbot renew --quiet
   ```

### การ Deploy บน Cloud Providers

#### AWS EC2

1. **เตรียม EC2 Instance**
   ```bash
   # เชื่อมต่อ SSH
   ssh -i your-key.pem ubuntu@your-ec2-ip

   # ติดตั้ง Docker
   sudo apt update
   sudo apt install docker.io docker-compose
   sudo usermod -aG docker ubuntu
   ```

2. **Deploy Application**
   ```bash
   # Clone repository
   git clone your-repo-url
   cd streamdonate-platform

   # ตั้งค่า environment
   cp .env.example .env
   # แก้ไขค่าต่างๆ

   # Start services
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **ตั้งค่า Security Group**
   - เปิด port 80 (HTTP)
   - เปิด port 443 (HTTPS)
   - เปิด port 22 (SSH) สำหรับ IP ที่เชื่อถือได้เท่านั้น

#### DigitalOcean Droplet

1. **สร้าง Droplet**
   - เลือก Ubuntu 22.04
   - เลือก size ตามความต้องการ (แนะนำ 2GB RAM ขึ้นไป)
   - เพิ่ม SSH key

2. **ติดตั้งและ Deploy**
   ```bash
   # เชื่อมต่อ SSH
   ssh root@your-droplet-ip

   # ติดตั้ง dependencies
   apt update && apt upgrade -y
   apt install docker.io docker-compose git -y

   # Clone และ deploy
   git clone your-repo-url
   cd streamdonate-platform
   cp .env.example .env
   # แก้ไขค่าต่างๆ
   docker-compose -f docker-compose.prod.yml up -d
   ```

### การตั้งค่า Domain และ DNS

1. **ตั้งค่า DNS Records**
   ```
   Type: A
   Name: @
   Value: your-server-ip
   TTL: 3600

   Type: A  
   Name: www
   Value: your-server-ip
   TTL: 3600
   ```

2. **อัปเดต Webhook URLs**
   - PhaPay: `https://yourdomain.com/api/payment/webhook`
   - Streamlabs: `https://yourdomain.com/auth/streamlabs/callback`

### การ Monitor และ Maintenance

1. **Health Checks**
   ```bash
   # ตรวจสอบสถานะ services
   docker-compose -f docker-compose.prod.yml ps

   # ดู logs
   docker-compose -f docker-compose.prod.yml logs backend
   docker-compose -f docker-compose.prod.yml logs frontend

   # ตรวจสอบ API health
   curl https://yourdomain.com/health
   ```

2. **Database Backup**
   ```bash
   # สร้าง backup script
   #!/bin/bash
   DATE=$(date +%Y%m%d_%H%M%S)
   docker exec streamdonate-platform_db_1 pg_dump -U user streamdonate > backup_$DATE.sql
   
   # ตั้งค่า cron job สำหรับ backup อัตโนมัติ
   0 2 * * * /path/to/backup-script.sh
   ```

3. **Log Rotation**
   ```bash
   # ตั้งค่า logrotate
   sudo nano /etc/logrotate.d/docker-containers
   
   /var/lib/docker/containers/*/*.log {
     rotate 7
     daily
     compress
     size=1M
     missingok
     delaycompress
     copytruncate
   }
   ```


## 🧪 การทดสอบ

### การรัน Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests (ถ้ามี)
cd frontend  
npm test

# Integration tests
npm run test:integration
```

### การทดสอบ End-to-End

1. **ทดสอบ Donation Flow**
   ```bash
   # 1. เริ่มต้น services
   docker-compose up -d

   # 2. เปิดเบราว์เซอร์ไปที่
   http://localhost:3000/s/test_streamer

   # 3. ทดสอบการสร้างการบริจาค
   # 4. ทดสอบ webhook simulation
   curl -X POST http://localhost:5000/api/payment/webhook \
     -H "Content-Type: application/json" \
     -d '{
       "transactionId": "test_123",
       "tag1": "test_streamer",
       "tag2": "order_123",
       "status": "success"
     }'
   ```

2. **ทดสอบ Streamlabs Integration**
   ```bash
   # ไปที่ dashboard
   http://localhost:3000/dashboard
   
   # คลิก "Connect Streamlabs"
   # ทดสอบ OAuth flow
   ```

### Load Testing

```bash
# ติดตั้ง artillery
npm install -g artillery

# สร้างไฟล์ load-test.yml
echo "
config:
  target: 'http://localhost:5000'
  phases:
    - duration: 60
      arrivalRate: 10
scenarios:
  - name: 'Create donations'
    requests:
      - post:
          url: '/api/donate/create'
          json:
            streamerId: 'test_streamer'
            amount: 50000
            currency: 'LAK'
" > load-test.yml

# รัน load test
artillery run load-test.yml
```

## 🔧 Troubleshooting

### ปัญหาที่พบบ่อย

#### 1. Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**วิธีแก้:**
```bash
# ตรวจสอบว่า PostgreSQL ทำงานอยู่
docker-compose ps

# Restart database
docker-compose restart db

# ตรวจสอบ logs
docker-compose logs db
```

#### 2. PhaPay API Error
```
Error: PhaPay API error: Unauthorized
```

**วิธีแก้:**
- ตรวจสอบ `PHA_PAY_SECRET_KEY` ในไฟล์ `.env`
- ตรวจสอบว่า API key ยังใช้งานได้
- ตรวจสอบ network connectivity

#### 3. Streamlabs OAuth Error
```
Error: invalid_client
```

**วิธีแก้:**
- ตรวจสอบ `STREAMLABS_CLIENT_ID` และ `STREAMLABS_CLIENT_SECRET`
- ตรวจสอบ `STREAMLABS_REDIRECT_URI` ว่าตรงกับที่ตั้งค่าใน Streamlabs
- ตรวจสอบว่า scopes ถูกต้อง

#### 4. Frontend ไม่เชื่อมต่อ Backend
```
Network Error: ERR_CONNECTION_REFUSED
```

**วิธีแก้:**
```bash
# ตรวจสอบว่า backend ทำงานอยู่
curl http://localhost:5000/health

# ตรวจสอบ proxy configuration ใน vite.config.js
# ตรวจสอบ VITE_API_BASE_URL
```

#### 5. Docker Build Error
```
Error: ENOSPC: no space left on device
```

**วิธีแก้:**
```bash
# ลบ unused Docker images
docker system prune -a

# ลบ unused volumes
docker volume prune

# ตรวจสอบ disk space
df -h
```

### Debug Mode

1. **เปิด Debug Logs**
   ```bash
   # Backend
   DEBUG=* npm run dev

   # Frontend
   VITE_DEBUG=true npm run dev
   ```

2. **Database Debug**
   ```bash
   # เชื่อมต่อ database โดยตรง
   docker exec -it streamdonate-platform_db_1 psql -U user -d streamdonate

   # ดู tables
   \dt

   # ดูข้อมูลในตาราง
   SELECT * FROM streamers;
   SELECT * FROM donations;
   ```

3. **Network Debug**
   ```bash
   # ตรวจสอบ ports ที่เปิดอยู่
   netstat -tulpn | grep :5000
   netstat -tulpn | grep :3000

   # ตรวจสอบ Docker networks
   docker network ls
   docker network inspect streamdonate-platform_default
   ```

### Performance Monitoring

1. **Application Metrics**
   ```bash
   # ติดตั้ง PM2 สำหรับ production monitoring
   npm install -g pm2

   # Start with PM2
   pm2 start backend/index.js --name streamdonate-backend
   pm2 monit
   ```

2. **Database Performance**
   ```sql
   -- ดู slow queries
   SELECT query, mean_time, calls 
   FROM pg_stat_statements 
   ORDER BY mean_time DESC 
   LIMIT 10;

   -- ดู active connections
   SELECT * FROM pg_stat_activity;
   ```

### การรายงานปัญหา

เมื่อพบปัญหา กรุณารวบรวมข้อมูลต่อไปนี้:

1. **Environment Information**
   ```bash
   node --version
   npm --version
   docker --version
   docker-compose --version
   ```

2. **Error Logs**
   ```bash
   # Backend logs
   docker-compose logs backend

   # Frontend logs  
   docker-compose logs frontend

   # Database logs
   docker-compose logs db
   ```

3. **Configuration**
   - ไฟล์ `.env` (ซ่อน sensitive data)
   - `docker-compose.yml`
   - Network configuration


## 📋 Go-Live Checklist

### ก่อน Deploy Production

- [ ] ทดสอบ PhaPay integration ใน sandbox environment
- [ ] ทดสอบ Streamlabs OAuth flow
- [ ] ตั้งค่า production environment variables
- [ ] ตั้งค่า SSL certificate
- [ ] ตั้งค่า domain และ DNS
- [ ] อัปเดต webhook URLs ใน PhaPay และ Streamlabs
- [ ] ทดสอบ end-to-end donation flow
- [ ] ตั้งค่า database backup
- [ ] ตั้งค่า monitoring และ alerting
- [ ] ทดสอบ load และ performance
- [ ] เตรียม rollback plan

### หลัง Deploy Production

- [ ] ตรวจสอบ health checks
- [ ] ทดสอบ donation flow จริง
- [ ] ตรวจสอบ webhook delivery
- [ ] ตรวจสอบ Streamlabs alerts
- [ ] Monitor error logs
- [ ] ตรวจสอบ database performance
- [ ] ตั้งค่า backup schedule
- [ ] อัปเดต documentation

## 🤝 การสนับสนุน

### Community

- **GitHub Issues**: สำหรับรายงานปัญหาและขอ features
- **Documentation**: อัปเดตเอกสารเมื่อมีการเปลี่ยนแปลง
- **Contributing**: ยินดีรับ pull requests

### การพัฒนาต่อ

ฟีเจอร์ที่อาจเพิ่มในอนาคต:

- WebSocket สำหรับ real-time updates
- การรองรับ payment gateways อื่นๆ
- Analytics และ reporting
- Mobile app
- Multi-language support
- Advanced alert customization
- Donation goals และ progress tracking

## 📄 License

MIT License - ดูไฟล์ `LICENSE` สำหรับรายละเอียด

## 🙏 Acknowledgments

- [PhaPay](https://payment-gateway.lailaolab.com) - Payment gateway integration
- [Streamlabs](https://streamlabs.com) - Streaming alerts platform
- [React](https://reactjs.org) - Frontend framework
- [Express.js](https://expressjs.com) - Backend framework
- [TailwindCSS](https://tailwindcss.com) - CSS framework
- [PostgreSQL](https://postgresql.org) - Database

---

**StreamDonate Platform** - เชื่อมต่อสตรีมเมอร์และผู้สนับสนุนผ่านการบริจาคที่ปลอดภัย

สร้างด้วย ❤️ สำหรับชุมชน streaming

