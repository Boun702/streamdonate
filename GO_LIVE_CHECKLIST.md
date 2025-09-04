# 🚀 Go Live Checklist

## ขั้นตอนการเตรียมความพร้อมสำหรับ Production

### 1. การตั้งค่า API Keys และ Credentials

#### PhaPay Setup
- [ ] สมัครบัญชี PhaPay Developer
- [ ] สร้าง Application ใหม่
- [ ] รับ Production API Key และ Secret Key
- [ ] ตั้งค่า Webhook URL: `https://yourdomain.com/api/payment/webhook`
- [ ] ทดสอบ API ใน sandbox environment ก่อน

#### Streamlabs Setup  
- [ ] สร้าง Streamlabs App ใน Developer Console
- [ ] ตั้งค่า OAuth Redirect URI: `https://yourdomain.com/auth/streamlabs/callback`
- [ ] ตั้งค่า Scopes: `donations.create`, `alerts.create`
- [ ] รับ Production Client ID และ Client Secret
- [ ] ทดสอบ OAuth flow

### 2. การตั้งค่า Environment Variables

สร้างไฟล์ `.env` สำหรับ production:

```env
NODE_ENV=production
DATABASE_URL=postgres://user:SECURE_PASSWORD@db:5432/streamdonate
PHA_PAY_API_KEY=your_production_api_key
PHA_PAY_SECRET_KEY=your_production_secret_key
STREAMLABS_CLIENT_ID=your_production_client_id
STREAMLABS_CLIENT_SECRET=your_production_client_secret
STREAMLABS_REDIRECT_URI=https://yourdomain.com/auth/streamlabs/callback
SESSION_SECRET=VERY_SECURE_RANDOM_STRING_AT_LEAST_32_CHARS
```

**Security Checklist:**
- [ ] ใช้รหัสผ่านที่แข็งแรงสำหรับ database
- [ ] สร้าง SESSION_SECRET ที่ปลอดภัย (ใช้ `openssl rand -base64 32`)
- [ ] ไม่เก็บ sensitive data ใน version control
- [ ] ตั้งค่า file permissions ที่เหมาะสม (`chmod 600 .env`)

### 3. การตั้งค่า Server และ Domain

#### Server Requirements
- [ ] Ubuntu 22.04 หรือใหม่กว่า
- [ ] RAM อย่างน้อย 2GB (แนะนำ 4GB+)
- [ ] Storage อย่างน้อย 20GB
- [ ] Docker และ Docker Compose ติดตั้งแล้ว

#### Domain และ DNS
- [ ] ซื้อ domain name
- [ ] ตั้งค่า DNS A record ชื้อไปยัง server IP
- [ ] ตั้งค่า www subdomain (optional)
- [ ] รอให้ DNS propagate (24-48 ชั่วโมง)

#### SSL Certificate
- [ ] ติดตั้ง Certbot: `sudo apt install certbot python3-certbot-nginx`
- [ ] ขอ SSL certificate: `sudo certbot --nginx -d yourdomain.com`
- [ ] ตั้งค่า auto-renewal: `sudo crontab -e` และเพิ่ม `0 12 * * * /usr/bin/certbot renew --quiet`
- [ ] ทดสอบ HTTPS access

### 4. การ Deploy Application

#### Build และ Deploy
```bash
# 1. Clone repository
git clone your-repo-url
cd streamdonate-platform

# 2. ตั้งค่า environment
cp .env.example .env
# แก้ไขค่าต่างๆ ตาม production

# 3. Build และ start services
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d

# 4. ตรวจสอบสถานะ
docker-compose -f docker-compose.prod.yml ps
```

#### Health Checks
- [ ] ตรวจสอบ backend: `curl https://yourdomain.com/health`
- [ ] ตรวจสอบ frontend: เปิดเบราว์เซอร์ไปที่ `https://yourdomain.com`
- [ ] ตรวจสอบ database connection
- [ ] ตรวจสอบ logs: `docker-compose logs`

### 5. การทดสอบ End-to-End

#### Donation Flow Test
- [ ] เปิด `https://yourdomain.com/s/test_streamer`
- [ ] ทดสอบการเลือกจำนวนเงิน
- [ ] ทดสอบการสร้าง payment link
- [ ] ทดสอบ PhaPay payment (ใช้ test amount)
- [ ] ตรวจสอบว่า webhook ทำงานถูกต้อง

#### Streamlabs Integration Test
- [ ] เปิด `https://yourdomain.com/dashboard`
- [ ] ทดสอบ "Connect Streamlabs" button
- [ ] ทำ OAuth flow จนเสร็จสิ้น
- [ ] ทดสอบการส่ง alert ไปยัง Streamlabs
- [ ] ตรวจสอบว่า alert แสดงบน stream

#### API Testing
- [ ] ทดสอบ API endpoints ด้วย Postman collection
- [ ] ทดสอบ rate limiting
- [ ] ทดสอบ error handling
- [ ] ทดสอบ webhook idempotency

### 6. การตั้งค่า Monitoring และ Backup

#### Application Monitoring
- [ ] ตั้งค่า log rotation
- [ ] ตั้งค่า disk space monitoring
- [ ] ตั้งค่า uptime monitoring (เช่น UptimeRobot)
- [ ] ตั้งค่า error alerting

#### Database Backup
```bash
# สร้าง backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker exec streamdonate-platform_db_1 pg_dump -U user streamdonate > backup_$DATE.sql
find . -name "backup_*.sql" -mtime +7 -delete

# ตั้งค่า cron job
0 2 * * * /path/to/backup-script.sh
```

- [ ] ทดสอบ backup script
- [ ] ทดสอบ restore process
- [ ] ตั้งค่า backup retention policy

### 7. Security Hardening

#### Server Security
- [ ] อัปเดต system packages: `sudo apt update && sudo apt upgrade`
- [ ] ตั้งค่า firewall: `sudo ufw enable`
- [ ] เปิดเฉพาะ ports ที่จำเป็น (22, 80, 443)
- [ ] ปิด SSH password authentication (ใช้ key-based เท่านั้น)
- [ ] ตั้งค่า fail2ban: `sudo apt install fail2ban`

#### Application Security
- [ ] ตรวจสอบว่าไม่มี sensitive data ใน logs
- [ ] ตั้งค่า rate limiting ใน nginx
- [ ] ตรวจสอบ CORS settings
- [ ] ตั้งค่า security headers
- [ ] ทดสอบ SQL injection protection

### 8. Performance Optimization

#### Database Optimization
- [ ] ตั้งค่า database indexes
- [ ] ตั้งค่า connection pooling
- [ ] Monitor slow queries
- [ ] ตั้งค่า database maintenance tasks

#### Application Optimization
- [ ] ตั้งค่า gzip compression ใน nginx
- [ ] ตั้งค่า static file caching
- [ ] Optimize Docker images
- [ ] ตั้งค่า CDN (ถ้าจำเป็น)

### 9. Final Testing

#### Load Testing
- [ ] ทดสอบ concurrent donations
- [ ] ทดสอบ webhook handling under load
- [ ] ทดสอบ database performance
- [ ] ทดสอบ memory และ CPU usage

#### User Acceptance Testing
- [ ] ทดสอบบนอุปกรณ์ต่างๆ (desktop, mobile, tablet)
- [ ] ทดสอบบน browsers ต่างๆ (Chrome, Firefox, Safari)
- [ ] ทดสอบ accessibility features
- [ ] ทดสอบ error scenarios

### 10. Go Live Preparation

#### Documentation
- [ ] อัปเดต README.md
- [ ] เตรียม user manual สำหรับ streamers
- [ ] เตรียม troubleshooting guide
- [ ] เตรียม API documentation

#### Communication
- [ ] แจ้งให้ stakeholders ทราบ
- [ ] เตรียม support channels
- [ ] เตรียม rollback plan
- [ ] ตั้งค่า incident response process

#### Final Checks
- [ ] ตรวจสอบ all environment variables
- [ ] ตรวจสอบ all external integrations
- [ ] ตรวจสอบ SSL certificate expiry
- [ ] ตรวจสอบ backup systems
- [ ] ตรวจสอบ monitoring systems

## 🎉 Post Go-Live Tasks

### Immediate (First 24 hours)
- [ ] Monitor error logs continuously
- [ ] Monitor application performance
- [ ] Monitor user feedback
- [ ] Be ready for quick fixes

### Short-term (First week)
- [ ] Analyze usage patterns
- [ ] Optimize based on real traffic
- [ ] Address any performance issues
- [ ] Collect user feedback

### Long-term (First month)
- [ ] Plan feature improvements
- [ ] Optimize costs
- [ ] Plan scaling strategy
- [ ] Review security posture

---

**หมายเหตุ:** Checklist นี้ควรปรับแต่งตามความต้องการเฉพาะของแต่ละองค์กร และควรมีการทบทวนและอัปเดตเป็นประจำ

