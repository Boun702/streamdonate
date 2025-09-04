#!/bin/bash

# StreamDonate Platform - Production Deployment Script
# This script builds and deploys the application for production

set -e

echo "🚀 StreamDonate Platform - Production Deployment"
echo "==============================================="

# Configuration
COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE=".env"
BACKUP_DIR="backups"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check if Docker is installed and running
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! docker info > /dev/null 2>&1; then
        log_error "Docker is not running. Please start Docker first."
        exit 1
    fi
    
    # Check if Docker Compose is installed
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    # Check if .env file exists
    if [ ! -f "$ENV_FILE" ]; then
        log_error ".env file not found!"
        log_info "Creating .env from .env.example..."
        cp .env.example .env
        log_warning "Please edit .env file with your production values before continuing."
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

# Backup current deployment
backup_current() {
    log_info "Creating backup of current deployment..."
    
    # Create backup directory if it doesn't exist
    mkdir -p "$BACKUP_DIR"
    
    # Backup database if running
    if docker-compose -f "$COMPOSE_FILE" ps db | grep -q "Up"; then
        local backup_file="$BACKUP_DIR/db_backup_$(date +%Y%m%d_%H%M%S).sql"
        log_info "Backing up database to $backup_file..."
        docker-compose -f "$COMPOSE_FILE" exec -T db pg_dump -U user streamdonate > "$backup_file"
        log_success "Database backup created: $backup_file"
    fi
    
    # Backup .env file
    cp "$ENV_FILE" "$BACKUP_DIR/.env.backup.$(date +%Y%m%d_%H%M%S)"
    
    log_success "Backup completed"
}

# Build images
build_images() {
    log_info "Building Docker images..."
    
    # Build with no cache to ensure fresh build
    docker-compose -f "$COMPOSE_FILE" build --no-cache
    
    log_success "Images built successfully"
}

# Deploy application
deploy() {
    log_info "Deploying application..."
    
    # Stop current services
    log_info "Stopping current services..."
    docker-compose -f "$COMPOSE_FILE" down
    
    # Start new services
    log_info "Starting new services..."
    docker-compose -f "$COMPOSE_FILE" up -d
    
    # Wait for services to be ready
    log_info "Waiting for services to start..."
    sleep 30
    
    log_success "Deployment completed"
}

# Health check
health_check() {
    log_info "Performing health checks..."
    
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -f http://localhost/health > /dev/null 2>&1; then
            log_success "Health check passed"
            return 0
        fi
        
        log_info "Health check attempt $attempt/$max_attempts failed, retrying in 10 seconds..."
        sleep 10
        ((attempt++))
    done
    
    log_error "Health check failed after $max_attempts attempts"
    return 1
}

# Show deployment status
show_status() {
    log_info "Deployment Status:"
    echo ""
    
    # Show running containers
    docker-compose -f "$COMPOSE_FILE" ps
    echo ""
    
    # Show resource usage
    log_info "Resource Usage:"
    docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}"
    echo ""
    
    # Show logs (last 20 lines)
    log_info "Recent Logs:"
    docker-compose -f "$COMPOSE_FILE" logs --tail=20
}

# Rollback function
rollback() {
    log_warning "Rolling back deployment..."
    
    # Stop current services
    docker-compose -f "$COMPOSE_FILE" down
    
    # Restore from backup if available
    local latest_backup=$(ls -t "$BACKUP_DIR"/db_backup_*.sql 2>/dev/null | head -n1)
    if [ -n "$latest_backup" ]; then
        log_info "Restoring database from $latest_backup..."
        # Start only database for restore
        docker-compose -f "$COMPOSE_FILE" up -d db
        sleep 10
        docker-compose -f "$COMPOSE_FILE" exec -T db psql -U user -d streamdonate < "$latest_backup"
    fi
    
    log_warning "Rollback completed. Please check your previous deployment manually."
}

# Main deployment process
main() {
    case "${1:-deploy}" in
        "deploy")
            check_prerequisites
            backup_current
            build_images
            deploy
            if health_check; then
                show_status
                log_success "🎉 Deployment completed successfully!"
                echo ""
                log_info "Access your application at:"
                log_info "  Frontend: https://yourdomain.com"
                log_info "  API: https://yourdomain.com/health"
            else
                log_error "Deployment failed health check"
                log_warning "Consider rolling back with: $0 rollback"
                exit 1
            fi
            ;;
        "rollback")
            rollback
            ;;
        "status")
            show_status
            ;;
        "logs")
            docker-compose -f "$COMPOSE_FILE" logs -f
            ;;
        "stop")
            log_info "Stopping all services..."
            docker-compose -f "$COMPOSE_FILE" down
            log_success "All services stopped"
            ;;
        "restart")
            log_info "Restarting all services..."
            docker-compose -f "$COMPOSE_FILE" restart
            log_success "All services restarted"
            ;;
        *)
            echo "Usage: $0 {deploy|rollback|status|logs|stop|restart}"
            echo ""
            echo "Commands:"
            echo "  deploy   - Deploy the application (default)"
            echo "  rollback - Rollback to previous deployment"
            echo "  status   - Show deployment status"
            echo "  logs     - Show and follow logs"
            echo "  stop     - Stop all services"
            echo "  restart  - Restart all services"
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"

