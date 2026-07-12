# Deployment & Production Guide

## 🚀 Production Deployment Checklist

### Pre-Deployment

- [ ] All features tested locally
- [ ] Database backups created
- [ ] Security review completed
- [ ] Performance optimization done
- [ ] Documentation updated

### Environment Configuration

**Production .env file**
```env
# Database - Use managed database service
DB_HOST=production-db-server.aws.rds.amazonaws.com
DB_USER=prod_user
DB_PASSWORD=strong_password_123!@#
DB_NAME=movie_ticket_prod

# JWT - Use strong, unique secret
JWT_SECRET=generate_with_crypto.randomBytes(32).toString('hex')

# Server
PORT=5000
NODE_ENV=production

# API Configuration
FRONTEND_URL=https://yourdomain.com
API_URL=https://api.yourdomain.com
```

### Database Optimization for Production

**1. Add Performance Indexes**
```sql
-- For frequently searched columns
CREATE INDEX idx_user_email_status ON users(email, role);
CREATE INDEX idx_movie_genre_status ON movies(genre, status);
CREATE INDEX idx_show_date_theater ON shows(show_date, theater_id);
CREATE INDEX idx_booking_user_date ON bookings(user_id, booking_date);
CREATE INDEX idx_seat_show_status ON seats(show_id, seat_status);

-- For joins
CREATE INDEX idx_bookings_user_show ON bookings(user_id, show_id);
CREATE INDEX idx_shows_movie_theater ON shows(movie_id, theater_id);
```

**2. Optimize Table Structure**
```sql
-- Add COLLATE for better sorting performance
ALTER TABLE movies MODIFY title VARCHAR(200) COLLATE utf8mb4_unicode_ci;

-- Archive old bookings (older than 1 year)
CREATE TABLE bookings_archive LIKE bookings;
INSERT INTO bookings_archive 
SELECT * FROM bookings WHERE booking_date < DATE_SUB(NOW(), INTERVAL 1 YEAR);
DELETE FROM bookings WHERE booking_date < DATE_SUB(NOW(), INTERVAL 1 YEAR);
```

**3. Set Up Replication (for backup)**
```sql
-- Primary Server
CHANGE MASTER TO
  MASTER_HOST='backup-server',
  MASTER_USER='repl_user',
  MASTER_PASSWORD='password',
  MASTER_LOG_FILE='mysql-bin.000001',
  MASTER_LOG_POS=1;

START SLAVE;
```

**4. Enable Query Logging for Monitoring**
```sql
-- Log slow queries (>1 second)
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 1;
```

### Security Hardening

**1. Database Security**
```sql
-- Create restricted user (not root)
CREATE USER 'app_user'@'localhost' IDENTIFIED BY 'strong_password';

-- Grant only necessary privileges
GRANT SELECT, INSERT, UPDATE, DELETE ON movie_ticket_db.* TO 'app_user'@'localhost';
GRANT EXECUTE ON movie_ticket_db.* TO 'app_user'@'localhost';
FLUSH PRIVILEGES;

-- Create backup user
CREATE USER 'backup_user'@'localhost' IDENTIFIED BY 'backup_password';
GRANT SELECT, LOCK TABLES ON *.* TO 'backup_user'@'localhost';
```

**2. Backend Security**
```javascript
// Production middleware (server.js)
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

app.use(helmet()); // Add security headers

// Rate limiting to prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// CORS with specific origins
const cors = require('cors');
const corsOptions = {
  origin: process.env.FRONTEND_URL,
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
```

**3. Password Encryption**
```javascript
// Already implemented with bcryptjs
const bcrypt = require('bcryptjs');
const hashedPassword = await bcrypt.hash(password, 10);
```

### Monitoring & Logging

**1. Database Monitoring**
```sql
-- Monitor connections
SHOW PROCESSLIST;

-- Check table sizes
SELECT table_name, ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb
FROM information_schema.tables
WHERE table_schema = 'movie_ticket_db'
ORDER BY size_mb DESC;

-- Check key statistics
SHOW INDEX FROM users;
ANALYZE TABLE users;
```

**2. Backend Logging**
```javascript
// Use Winston for logging
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// Log API requests
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});
```

### Backup Strategy

**1. Automated Backups**
```bash
#!/bin/bash
# backup.sh - Run daily via cron

BACKUP_DIR="/backups/mysql"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

mysqldump -u root -p${DB_PASSWORD} movie_ticket_db > $BACKUP_DIR/backup_$TIMESTAMP.sql

# Keep only last 30 days of backups
find $BACKUP_DIR -mtime +30 -delete
```

**Add to crontab**
```bash
# Run backup daily at 2 AM
0 2 * * * /home/ubuntu/backup.sh
```

**2. Restore from Backup**
```bash
mysql -u root -p movie_ticket_db < backup_20240601_020000.sql
```

### Scaling Strategies

**1. Database Read Replicas**
```
Main Database (Write) ──→ Replica 1 (Read)
                       ├→ Replica 2 (Read)
                       └→ Replica 3 (Read)
```

**2. Caching Layer (Redis)**
```javascript
const redis = require('redis');
const client = redis.createClient();

// Cache movie listings
app.get('/api/movies', async (req, res) => {
  const cached = await client.get('movies_list');
  if (cached) return res.json(JSON.parse(cached));
  
  const movies = await getMoviesFromDB();
  await client.setex('movies_list', 3600, JSON.stringify(movies)); // Cache 1 hour
  res.json(movies);
});
```

**3. Database Partitioning**
```sql
-- Partition bookings table by year
ALTER TABLE bookings PARTITION BY RANGE (YEAR(booking_date)) (
  PARTITION p2022 VALUES LESS THAN (2023),
  PARTITION p2023 VALUES LESS THAN (2024),
  PARTITION p2024 VALUES LESS THAN (2025),
  PARTITION pmax VALUES LESS THAN MAXVALUE
);
```

### Performance Tuning

**1. MySQL Configuration (my.cnf)**
```ini
[mysqld]
# Buffer pool size (50-80% of available RAM)
innodb_buffer_pool_size = 8G

# Maximum connections
max_connections = 1000

# Query cache
query_cache_size = 256M
query_cache_type = 1

# Connection timeout
max_connect_errors = 100

# Thread stack size
thread_stack = 256K
```

**2. Query Optimization**
```sql
-- Use EXPLAIN to analyze queries
EXPLAIN SELECT b.*, m.title, u.name FROM bookings b
JOIN movies m ON b.movie_id = m.movie_id
JOIN users u ON b.user_id = u.user_id;

-- Add indexes if rows examined >> rows returned
CREATE INDEX idx_booking_optimization ON bookings(movie_id, user_id);
```

### Monitoring Dashboard (Application Insights)

**Metrics to Track**:
- Query response time (< 100ms target)
- Error rate (< 0.1% target)
- User load (concurrent users)
- Booking throughput (bookings/minute)
- Database connection pool usage
- Slow query count

### Disaster Recovery Plan

**RTO (Recovery Time Objective)**: < 1 hour
**RPO (Recovery Point Objective)**: < 5 minutes

```
Disaster Scenario | Recovery Action
─────────────────────────────────────
Database down | Switch to read replica / restore from backup
App server crash | Auto-restart with load balancer
Data corruption | Restore from backup and verify
Complete outage | Failover to backup region
```

### Compliance & Security Audit

**Data Protection**:
- [ ] Passwords hashed with bcryptjs
- [ ] JWT tokens used for authentication
- [ ] HTTPS enforced in production
- [ ] User data encrypted in transit
- [ ] PCI compliance for payment data (if implemented)

**Access Control**:
- [ ] Role-based access control (customer/admin)
- [ ] Database user with minimal privileges
- [ ] API authentication on all protected routes
- [ ] Admin operations require additional verification

### Monitoring Commands

```bash
# Monitor MySQL process
mysqladmin -u root -p status

# Monitor slow queries
tail -f /var/log/mysql/slow.log

# Monitor disk space
df -h

# Monitor network connections
netstat -an | grep ESTABLISHED | wc -l

# Monitor application logs
tail -f /var/log/application.log
```

### Load Testing

Before production launch, test with load:

```bash
# Using Apache Bench
ab -n 10000 -c 100 http://localhost:5000/api/movies

# Using loadtest
npm install -g loadtest
loadtest -c 10 -n 1000 http://localhost:5000/api/shows
```

### Rollback Plan

If deployment fails:

```bash
# Version control for easy rollback
git tag v1.0.0-production
git checkout v0.9.9-production

# Database rollback (if schema changes)
mysql -u root -p movie_ticket_db < schema_backup_v0.9.9.sql
```

### Post-Deployment Verification

- [ ] All API endpoints working
- [ ] Database connections stable
- [ ] Error logs monitored
- [ ] Backup jobs running
- [ ] Performance metrics normal
- [ ] Users can complete bookings end-to-end
- [ ] Admin dashboard accessible
- [ ] Mobile responsive working
- [ ] HTTPS certificate valid

### Ongoing Maintenance

**Daily**:
- Monitor error logs
- Check backup completion
- Monitor resource usage

**Weekly**:
- Review slow query logs
- Optimize queries
- Check disk space

**Monthly**:
- Database optimization (ANALYZE, OPTIMIZE)
- Security updates
- Performance review
- Data archival

**Quarterly**:
- Full backup restoration test
- Disaster recovery drill
- Security audit
- Load test

---

**Production Deployment Readiness: [  ] NOT READY   [  ] READY TO DEPLOY**

Date: __________ Approved By: __________ 

