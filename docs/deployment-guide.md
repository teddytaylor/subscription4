# Deployment Guide - User Subscription Workflow Prototype

## Overview
This guide provides step-by-step instructions for deploying the User Subscription Workflow prototype to various platforms.

## 🚀 Quick Deployment Options

### Option 1: Static Deployment (Recommended for Demo)
**Best for**: Client review, design team collaboration, quick sharing

**Platforms**: Netlify, Vercel, GitHub Pages
**Features**: Frontend functionality with localStorage simulation
**Setup Time**: 5 minutes

### Option 2: Full-Stack Deployment
**Best for**: Production-like testing, backend validation
**Platforms**: Heroku, DigitalOcean, AWS
**Features**: Complete PHP backend with MySQL database
**Setup Time**: 15-30 minutes

---

## 📦 Static Deployment (Netlify)

### Prerequisites
- GitHub account
- Netlify account (free tier sufficient)

### Step 1: Prepare Repository
```bash
# Create a new repository for deployment
git init
git add .
git commit -m "Initial commit: User Subscription Workflow Prototype"
git branch -M main
git remote add origin https://github.com/yourusername/subscription-workflow.git
git push -u origin main
```

### Step 2: Configure for Static Deployment
1. Copy `public/index-static.html` to `public/index.html`
2. Update script reference in HTML:
   ```html
   <script src="js/app-static.js"></script>
   ```
3. Ensure `netlify.toml` is in root directory

### Step 3: Deploy to Netlify
1. Log in to [Netlify](https://netlify.com)
2. Click "New site from Git"
3. Connect your GitHub repository
4. Configure build settings:
   - **Build command**: `echo "Static build complete"`
   - **Publish directory**: `public`
5. Click "Deploy site"

### Step 4: Custom Domain (Optional)
1. In Netlify dashboard, go to "Domain settings"
2. Add custom domain or use provided `.netlify.app` URL
3. Configure DNS if using custom domain

**Result**: Live prototype at `https://your-site-name.netlify.app`

---

## 🌐 Static Deployment (Vercel)

### Step 1: Install Vercel CLI
```bash
npm i -g vercel
```

### Step 2: Deploy
```bash
# From project root
vercel

# Follow prompts:
# - Set up and deploy? Y
# - Which scope? (select your account)
# - Link to existing project? N
# - Project name: subscription-workflow
# - Directory: ./public
```

### Step 3: Configure Domain
```bash
vercel --prod  # Deploy to production
vercel domains add yourdomain.com  # Optional custom domain
```

**Result**: Live prototype at `https://subscription-workflow.vercel.app`

---

## 🐳 Full-Stack Deployment (Docker)

### Prerequisites
- Docker and Docker Compose
- Cloud hosting account (DigitalOcean, AWS, etc.)

### Step 1: Create Dockerfile
```dockerfile
FROM php:8.1-apache

# Install MySQL extension
RUN docker-php-ext-install pdo pdo_mysql

# Copy application files
COPY public/ /var/www/html/

# Set permissions
RUN chown -R www-data:www-data /var/www/html
RUN chmod -R 755 /var/www/html

EXPOSE 80
```

### Step 2: Create docker-compose.yml
```yaml
version: '3.8'
services:
  web:
    build: .
    ports:
      - "80:80"
    depends_on:
      - db
    environment:
      - DB_HOST=db
      - DB_NAME=subscription_db
      - DB_USER=root
      - DB_PASS=rootpassword

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: subscription_db
    volumes:
      - mysql_data:/var/lib/mysql

volumes:
  mysql_data:
```

### Step 3: Deploy
```bash
docker-compose up -d
```

---

## ☁️ Cloud Platform Deployment

### Heroku Deployment

#### Step 1: Prepare for Heroku
```bash
# Install Heroku CLI
# Create Procfile
echo "web: vendor/bin/heroku-php-apache2 public/" > Procfile

# Create composer.json for PHP detection
echo '{"require": {"php": "^8.1"}}' > composer.json
```

#### Step 2: Deploy
```bash
heroku create subscription-workflow-demo
heroku addons:create cleardb:ignite  # MySQL database
git push heroku main
heroku open
```

### DigitalOcean App Platform

#### Step 1: Create App Spec
```yaml
name: subscription-workflow
services:
- name: web
  source_dir: /
  github:
    repo: yourusername/subscription-workflow
    branch: main
  run_command: php -S 0.0.0.0:8080 -t public
  environment_slug: php
  instance_count: 1
  instance_size_slug: basic-xxs
  http_port: 8080
databases:
- name: db
  engine: MYSQL
  version: "8"
  size: db-s-1vcpu-1gb
```

#### Step 2: Deploy via CLI
```bash
doctl apps create --spec app-spec.yaml
```

---

## 🔧 Environment Configuration

### Environment Variables
```bash
# Database Configuration
DB_HOST=localhost
DB_NAME=subscription_db
DB_USER=db_user
DB_PASS=db_password

# Application Settings
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com

# Email Configuration (for notifications)
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=your_username
MAIL_PASSWORD=your_password
```

### Security Headers
Ensure these headers are configured in your web server:
```
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

---

## 📊 Post-Deployment Checklist

### Functionality Testing
- [ ] Tier selection works correctly
- [ ] Form validation functions properly
- [ ] Registration process completes successfully
- [ ] Success message displays correctly
- [ ] Responsive design works on mobile devices

### Performance Testing
- [ ] Page load time < 3 seconds
- [ ] Images and assets load properly
- [ ] Database connections are stable
- [ ] Error handling works correctly

### Security Validation
- [ ] HTTPS is enforced
- [ ] Security headers are present
- [ ] Form inputs are sanitized
- [ ] Database queries are parameterized

### Analytics Setup
- [ ] Google Analytics configured (if required)
- [ ] Error logging is functional
- [ ] User interaction tracking works
- [ ] Conversion funnel is measurable

---

## 🎯 Client Handoff

### Access Information
Provide client with:
1. **Live URL**: Direct link to deployed prototype
2. **Admin Access**: If backend admin panel is included
3. **Analytics Dashboard**: Google Analytics or similar
4. **Source Code**: GitHub repository access

### Documentation Package
- [ ] This deployment guide
- [ ] User manual for prototype
- [ ] Technical documentation
- [ ] AI usage report
- [ ] Client presentation materials

### Support Information
- **Technical Contact**: [Your contact information]
- **Repository**: [GitHub repository URL]
- **Deployment Platform**: [Platform-specific dashboard URL]
- **Monitoring**: [Uptime monitoring if configured]

---

## 🔄 Updates and Maintenance

### Making Updates
```bash
# For static deployments
git add .
git commit -m "Update: [description]"
git push origin main
# Netlify/Vercel will auto-deploy

# For Docker deployments
docker-compose down
docker-compose up -d --build
```

### Monitoring
- Set up uptime monitoring (UptimeRobot, Pingdom)
- Configure error logging and alerts
- Monitor performance metrics
- Track user analytics and conversion rates

### Backup Strategy
- Database backups (if using full-stack deployment)
- Code repository backups
- Configuration file backups
- Regular testing of backup restoration

---

**🎉 Deployment Complete!**

Your User Subscription Workflow prototype is now live and ready for client review and user testing.
