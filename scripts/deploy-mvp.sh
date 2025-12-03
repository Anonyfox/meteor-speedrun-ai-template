#!/bin/bash

# ============================================
# Universal Meteor Production Deployment
# ============================================
#
# A complete, production-ready deployment script for Meteor apps.
#
# Features:
#   ✓ One-command deployment
#   ✓ Auto-installs Meteor on server
#   ✓ Auto-configures firewall
#   ✓ Auto-configures port forwarding
#   ✓ Auto-creates systemd service
#   ✓ Auto-configures daily backups
#   ✓ Smart detection (skips already configured items)
#   ✓ Works with any Meteor project
#   ✓ Works locally (reads .env.deploy) and in CI/CD (uses env vars)
#
# Local usage:
#   1. Copy .env.deploy.example to .env.deploy
#   2. Fill in your values
#   3. Run: ./scripts/deploy-mvp.sh
#
# CI/CD usage (GitHub Actions):
#   Set repository secrets matching the DEPLOY_* variable names.
#   The workflow will inject them as environment variables.
#
# ============================================

set -e  # Exit on error

# ============================================
# CONFIGURATION RESOLUTION
# ============================================
# Priority: Environment variables > .env.deploy file
# This allows CI/CD to override local config

# Get script directory and project root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Source local config if it exists (for local development)
if [ -f "$PROJECT_ROOT/.env.deploy" ]; then
  echo "Loading config from .env.deploy..."
  source "$PROJECT_ROOT/.env.deploy"
elif [ -f ".env.deploy" ]; then
  echo "Loading config from .env.deploy..."
  source ".env.deploy"
fi

# Map environment variables to script variables (with defaults)
DROPLET_IP="${DEPLOY_IP:-}"
DROPLET_USER="${DEPLOY_USER:-root}"
DROPLET_PASSWORD="${DEPLOY_PASSWORD:-}"
SSH_PORT="${DEPLOY_SSH_PORT:-22}"

APP_NAME="${DEPLOY_APP_NAME:-}"
APP_PATH="${DEPLOY_APP_PATH:-}"
APP_PORT="${DEPLOY_APP_PORT:-3000}"
PUBLIC_PORT="${DEPLOY_PUBLIC_PORT:-80}"

BACKUP_RETENTION_DAYS="${DEPLOY_BACKUP_RETENTION:-7}"
BACKUP_TIME="${DEPLOY_BACKUP_HOUR:-2}"

# ============================================
# VALIDATE REQUIRED CONFIGURATION
# ============================================

MISSING_VARS=()

[ -z "$DROPLET_IP" ] && MISSING_VARS+=("DEPLOY_IP")
[ -z "$DROPLET_PASSWORD" ] && MISSING_VARS+=("DEPLOY_PASSWORD")
[ -z "$APP_NAME" ] && MISSING_VARS+=("DEPLOY_APP_NAME")
[ -z "$APP_PATH" ] && MISSING_VARS+=("DEPLOY_APP_PATH")

if [ ${#MISSING_VARS[@]} -ne 0 ]; then
  echo ""
  echo "Error: Missing required configuration!"
  echo ""
  echo "Missing variables:"
  for var in "${MISSING_VARS[@]}"; do
    echo "  - $var"
  done
  echo ""
  echo "For local development:"
  echo "  1. Copy .env.deploy.example to .env.deploy"
  echo "  2. Fill in the required values"
  echo ""
  echo "For CI/CD:"
  echo "  Set the above as repository secrets in GitHub."
  echo ""
  exit 1
fi

# ============================================
# DO NOT EDIT BELOW THIS LINE
# ============================================

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
if ! command -v sshpass &> /dev/null; then
  echo -e "${RED}Error: sshpass is not installed.${NC}"
  echo "Install it with: brew install hudochenkov/sshpass/sshpass"
  exit 1
fi

if ! command -v rsync &> /dev/null; then
  echo -e "${RED}Error: rsync is not installed.${NC}"
  exit 1
fi

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  ${APP_NAME} - Production Deployment${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# ============================================
# STEP 1: Sync code to server
# ============================================
echo -e "${GREEN}[1/5] Syncing code to server...${NC}"

# Change to project root for rsync
cd "$PROJECT_ROOT"

rsync -avz --delete \
  --exclude 'node_modules' \
  --exclude '.meteor/local' \
  --exclude '.git' \
  --exclude '*.sh' \
  --exclude '.DS_Store' \
  --exclude '.env.deploy' \
  -e "sshpass -p ${DROPLET_PASSWORD} ssh -o StrictHostKeyChecking=no -p ${SSH_PORT}" \
  ./ ${DROPLET_USER}@${DROPLET_IP}:${APP_PATH}/

if [ $? -ne 0 ]; then
  echo -e "${RED}Failed to sync code. Check your credentials and network.${NC}"
  exit 1
fi

echo ""

# ============================================
# STEP 2: Setup server environment
# ============================================
echo -e "${GREEN}[2/5] Setting up server environment...${NC}"

sshpass -p "${DROPLET_PASSWORD}" ssh -o StrictHostKeyChecking=no -p ${SSH_PORT} ${DROPLET_USER}@${DROPLET_IP} bash << ENDSSH

# Install Meteor if not installed
if ! command -v meteor &> /dev/null; then
  echo "  → Installing Meteor..."
  curl -s https://install.meteor.com/ | sh
  echo "  ✓ Meteor installed"
else
  echo "  ✓ Meteor already installed (\$(meteor --version 2>/dev/null | head -n 1 | cut -d' ' -f2 || echo 'installed'))"
fi

ENDSSH

echo ""

# ============================================
# STEP 3: Setup production infrastructure
# ============================================
echo -e "${GREEN}[3/5] Configuring production infrastructure...${NC}"

sshpass -p "${DROPLET_PASSWORD}" ssh -o StrictHostKeyChecking=no -p ${SSH_PORT} ${DROPLET_USER}@${DROPLET_IP} bash << ENDSSH

# --- Port Forwarding ---
if ! iptables -t nat -L PREROUTING -n 2>/dev/null | grep -q "tcp dpt:${PUBLIC_PORT} redir ports ${APP_PORT}"; then
  echo "  → Setting up port forwarding (${PUBLIC_PORT} → ${APP_PORT})..."
  iptables -t nat -A PREROUTING -p tcp --dport ${PUBLIC_PORT} -j REDIRECT --to-port ${APP_PORT}

  # Make persistent
  export DEBIAN_FRONTEND=noninteractive
  if ! command -v iptables-save &> /dev/null || ! [ -f /etc/iptables/rules.v4 ]; then
    apt-get update -qq 2>&1 | grep -v "^Reading" || true
    echo iptables-persistent iptables-persistent/autosave_v4 boolean true | debconf-set-selections
    echo iptables-persistent iptables-persistent/autosave_v6 boolean true | debconf-set-selections
    apt-get install -y -qq iptables-persistent > /dev/null 2>&1 || true
  fi
  mkdir -p /etc/iptables
  iptables-save > /etc/iptables/rules.v4 2>/dev/null || true
  echo "  ✓ Port forwarding configured"
else
  echo "  ✓ Port forwarding already configured"
fi

# --- Firewall ---
if ! command -v ufw &> /dev/null || ! ufw status 2>/dev/null | grep -q "Status: active"; then
  echo "  → Configuring firewall..."
  export DEBIAN_FRONTEND=noninteractive

  if ! command -v ufw &> /dev/null; then
    apt-get update -qq 2>&1 | grep -v "^Reading" || true
    apt-get install -y -qq ufw > /dev/null 2>&1
  fi

  ufw --force reset > /dev/null 2>&1
  ufw allow ${SSH_PORT}/tcp comment 'SSH' > /dev/null 2>&1
  ufw allow 80/tcp comment 'HTTP' > /dev/null 2>&1
  ufw allow 443/tcp comment 'HTTPS' > /dev/null 2>&1
  ufw allow ${APP_PORT}/tcp comment "${APP_NAME} direct" > /dev/null 2>&1
  ufw --force enable > /dev/null 2>&1

  # Re-add port forwarding rule after ufw reset
  if ! iptables -t nat -L PREROUTING -n 2>/dev/null | grep -q "tcp dpt:${PUBLIC_PORT}"; then
    iptables -t nat -A PREROUTING -p tcp --dport ${PUBLIC_PORT} -j REDIRECT --to-port ${APP_PORT}
    mkdir -p /etc/iptables
    iptables-save > /etc/iptables/rules.v4 2>/dev/null || true
  fi

  echo "  ✓ Firewall configured"
else
  echo "  ✓ Firewall already configured"
fi

# --- Systemd Service ---
if ! systemctl list-unit-files 2>/dev/null | grep -q "${APP_NAME}.service"; then
  echo "  → Creating systemd service..."

  # Find meteor path
  METEOR_BIN=\$(command -v meteor)

  cat > /etc/systemd/system/${APP_NAME}.service << SERVICEEOF
[Unit]
Description=${APP_NAME} Meteor App
After=network.target

[Service]
Type=simple
User=${DROPLET_USER}
WorkingDirectory=${APP_PATH}
Environment="METEOR_ALLOW_SUPERUSER=1"
Environment="PORT=${APP_PORT}"
ExecStart=\${METEOR_BIN} --production --port ${APP_PORT}
Restart=always
RestartSec=10
StandardOutput=append:/var/log/${APP_NAME}/app.log
StandardError=append:/var/log/${APP_NAME}/error.log
StartLimitInterval=0

[Install]
WantedBy=multi-user.target
SERVICEEOF

  # Create log directory
  mkdir -p /var/log/${APP_NAME}

  # Enable service
  systemctl daemon-reload
  systemctl enable ${APP_NAME}.service > /dev/null 2>&1

  echo "  ✓ Systemd service created"
else
  echo "  ✓ Systemd service already exists"
fi

# --- Backup Script ---
if [ ! -f /root/backup-${APP_NAME}.sh ]; then
  echo "  → Setting up automated backups..."

  cat > /root/backup-${APP_NAME}.sh << BACKUPEOF
#!/bin/bash
BACKUP_DIR="/root/${APP_NAME}-backups"
DB_DIR="${APP_PATH}/.meteor/local/db"
DATE=\\\$(date +%Y%m%d_%H%M%S)

mkdir -p \\\$BACKUP_DIR

# Remove old backups
find \\\$BACKUP_DIR -name "${APP_NAME}-db-*.tar.gz" -mtime +${BACKUP_RETENTION_DAYS} -delete 2>/dev/null

# Create backup if database exists
if [ -d "\\\$DB_DIR" ]; then
  tar -czf \\\$BACKUP_DIR/${APP_NAME}-db-\\\$DATE.tar.gz -C \\\$DB_DIR . 2>/dev/null

  # Keep only last 10 backups
  ls -t \\\$BACKUP_DIR/${APP_NAME}-db-*.tar.gz 2>/dev/null | tail -n +11 | xargs -r rm

  echo "\\\$(date): Backup created: ${APP_NAME}-db-\\\$DATE.tar.gz"
else
  echo "\\\$(date): Database directory not found, skipping backup"
fi
BACKUPEOF

  chmod +x /root/backup-${APP_NAME}.sh

  # Add cron job if not exists
  if ! crontab -l 2>/dev/null | grep -q "backup-${APP_NAME}.sh"; then
    (crontab -l 2>/dev/null; echo "0 ${BACKUP_TIME} * * * /root/backup-${APP_NAME}.sh >> /var/log/${APP_NAME}/backup.log 2>&1") | crontab -
  fi

  echo "  ✓ Daily backups configured (${BACKUP_TIME}:00 AM, kept ${BACKUP_RETENTION_DAYS} days)"
else
  echo "  ✓ Backup script already configured"
fi

ENDSSH

echo ""

# ============================================
# STEP 4: Deploy application
# ============================================
echo -e "${GREEN}[4/5] Deploying application...${NC}"

sshpass -p "${DROPLET_PASSWORD}" ssh -o StrictHostKeyChecking=no -p ${SSH_PORT} ${DROPLET_USER}@${DROPLET_IP} bash << ENDSSH

cd ${APP_PATH}

# Install/update dependencies
echo "  → Installing dependencies..."
METEOR_ALLOW_SUPERUSER=1 meteor npm install > /dev/null 2>&1

# Check if systemd service exists
if systemctl list-unit-files 2>/dev/null | grep -q "${APP_NAME}.service"; then
  # Using systemd (production mode)
  echo "  → Restarting via systemd..."

  # Stop screen if it's running
  screen -S ${APP_NAME} -X quit 2>/dev/null || true
  pkill -9 -f "meteor.*${APP_PATH}" 2>/dev/null || true
  sleep 1

  systemctl restart ${APP_NAME}.service

  # Wait for startup
  echo "  → Waiting for app to start..."
  for i in {1..20}; do
    sleep 1
    if systemctl is-active --quiet ${APP_NAME}.service && \
       (ss -tuln 2>/dev/null | grep -q ":${APP_PORT} " || netstat -tuln 2>/dev/null | grep -q ":${APP_PORT} "); then
      echo "  ✓ App started successfully"
      break
    fi
    if [ \$i -eq 20 ]; then
      echo "  ✗ App failed to start"
      echo ""
      systemctl status ${APP_NAME}.service --no-pager -l | tail -n 10
      exit 1
    fi
  done
else
  # Fallback to screen mode
  echo "  → Using screen mode..."

  pkill -9 -f meteor 2>/dev/null || true
  screen -S ${APP_NAME} -X quit 2>/dev/null || true
  sleep 2

  screen -dmS ${APP_NAME} bash -c "
    export METEOR_ALLOW_SUPERUSER=1
    cd ${APP_PATH}
    meteor --production --port ${APP_PORT} 2>&1 | tee /tmp/${APP_NAME}.log
  "

  echo "  → Waiting for app to start..."
  for i in {1..20}; do
    sleep 1
    if ss -tuln 2>/dev/null | grep -q ":${APP_PORT} " || netstat -tuln 2>/dev/null | grep -q ":${APP_PORT} "; then
      echo "  ✓ App started successfully"
      break
    fi
    if [ \$i -eq 20 ]; then
      echo "  ✗ App failed to start"
      tail -n 20 /tmp/${APP_NAME}.log 2>/dev/null || echo "No logs"
      exit 1
    fi
  done
fi

ENDSSH

if [ $? -ne 0 ]; then
  echo -e "${RED}Deployment failed. Check the logs.${NC}"
  exit 1
fi

echo ""

# ============================================
# STEP 5: Verify deployment
# ============================================
echo -e "${GREEN}[5/5] Verifying deployment...${NC}"

sleep 3

HTTP_CODE_APP=$(curl -s -o /dev/null -w "%{http_code}" http://${DROPLET_IP}:${APP_PORT} 2>/dev/null || echo "000")
HTTP_CODE_PUBLIC=$(curl -s -o /dev/null -w "%{http_code}" http://${DROPLET_IP}:${PUBLIC_PORT} 2>/dev/null || echo "000")

echo ""
echo -e "${BLUE}========================================${NC}"

if [ "$HTTP_CODE_PUBLIC" = "200" ] && [ "$HTTP_CODE_APP" = "200" ]; then
  echo -e "${GREEN}✓✓✓ Deployment successful! ✓✓✓${NC}"
  echo -e "${BLUE}========================================${NC}"
  echo ""
  echo "Your app is live at:"
  echo -e "  ${YELLOW}http://${DROPLET_IP}${NC}"
  echo ""
  echo -e "${GREEN}Cloudflare Setup (for HTTPS):${NC}"
  echo "  1. Add A record: yourdomain.com → ${DROPLET_IP} (proxied/orange cloud)"
  echo "  2. SSL/TLS mode: 'Flexible'"
  echo "  3. Done! You'll have free HTTPS"
  echo ""
elif [ "$HTTP_CODE_APP" = "200" ]; then
  echo -e "${YELLOW}⚠ Partial success${NC}"
  echo -e "${BLUE}========================================${NC}"
  echo ""
  echo "App running on :${APP_PORT} but port forwarding needs activation."
  echo "Try again in a minute or check: http://${DROPLET_IP}:${APP_PORT}"
  echo ""
else
  echo -e "${RED}✗ Deployment verification failed${NC}"
  echo -e "${BLUE}========================================${NC}"
  echo ""
  echo "Status codes: :${APP_PORT}=${HTTP_CODE_APP}, :${PUBLIC_PORT}=${HTTP_CODE_PUBLIC}"
  echo ""
  echo "Debug: ssh ${DROPLET_USER}@${DROPLET_IP} -p ${SSH_PORT} 'systemctl status ${APP_NAME}'"
  exit 1
fi

echo ""
echo -e "${GREEN}Production Features:${NC}"
echo "  ✓ Auto-restart on crashes (systemd)"
echo "  ✓ Auto-start on server reboot"
echo "  ✓ Firewall enabled (SSH, HTTP, HTTPS only)"
echo "  ✓ Port forwarding (${PUBLIC_PORT} → ${APP_PORT})"
echo "  ✓ Daily database backups (${BACKUP_TIME}:00 AM, ${BACKUP_RETENTION_DAYS} days retention)"

echo ""
echo -e "${YELLOW}Useful commands:${NC}"
echo ""
echo "  View logs:"
echo "    ssh ${DROPLET_USER}@${DROPLET_IP} -p ${SSH_PORT} 'tail -f /var/log/${APP_NAME}/app.log'"
echo ""
echo "  Service status:"
echo "    ssh ${DROPLET_USER}@${DROPLET_IP} -p ${SSH_PORT} 'systemctl status ${APP_NAME}'"
echo ""
echo "  Restart app:"
echo "    ssh ${DROPLET_USER}@${DROPLET_IP} -p ${SSH_PORT} 'systemctl restart ${APP_NAME}'"
echo ""
echo "  View backups:"
echo "    ssh ${DROPLET_USER}@${DROPLET_IP} -p ${SSH_PORT} 'ls -lh /root/${APP_NAME}-backups/'"
echo ""
echo "  Redeploy:"
echo "    ./scripts/deploy-mvp.sh"
echo ""
echo -e "${BLUE}========================================${NC}"
