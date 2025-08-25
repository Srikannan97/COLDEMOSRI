#!/bin/bash

# HeartConnect ML API Deployment Script
# Phase 2: Production deployment with monitoring and scaling

set -e

# Configuration
PROJECT_NAME="heartconnect-ml"
API_IMAGE="heartconnect/ml-api"
VERSION="2.0.0"
REGISTRY="gcr.io/heartconnect-prod"  # Update with your registry

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    command -v docker >/dev/null 2>&1 || error "Docker is not installed"
    command -v docker-compose >/dev/null 2>&1 || error "Docker Compose is not installed"
    
    # Check if we're in the right directory
    if [ ! -f "api/main.py" ]; then
        error "Please run this script from the ml-training directory"
    fi
    
    log "Prerequisites check passed"
}

# Build Docker images
build_images() {
    log "Building Docker images..."
    
    # Build ML API image
    docker build -t ${API_IMAGE}:${VERSION} -t ${API_IMAGE}:latest ./api
    
    # Build Jupyter image for development
    cat > Dockerfile.jupyter << EOF
FROM python:3.11

WORKDIR /workspace

COPY requirements.txt .
RUN pip install -r requirements.txt

RUN pip install jupyter jupyterlab matplotlib seaborn plotly

EXPOSE 8888

CMD ["bash"]
EOF
    
    docker build -t ${PROJECT_NAME}/jupyter:latest -f Dockerfile.jupyter .
    rm Dockerfile.jupyter
    
    log "Docker images built successfully"
}

# Create monitoring configuration
setup_monitoring() {
    log "Setting up monitoring configuration..."
    
    mkdir -p monitoring/grafana/dashboards monitoring/grafana/datasources
    
    # Prometheus configuration
    cat > monitoring/prometheus.yml << EOF
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'ml-api'
    static_configs:
      - targets: ['ml-api:8000']
    metrics_path: /metrics
    scrape_interval: 10s

  - job_name: 'redis'
    static_configs:
      - targets: ['redis:6379']

rule_files: []

alerting:
  alertmanagers:
    - static_configs:
        - targets: []
EOF

    # Grafana datasource configuration
    cat > monitoring/grafana/datasources/datasource.yml << EOF
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
EOF

    # Grafana dashboard configuration
    cat > monitoring/grafana/dashboards/dashboard.yml << EOF
apiVersion: 1

providers:
  - name: 'default'
    orgId: 1
    folder: ''
    type: file
    disableDeletion: false
    updateIntervalSeconds: 10
    allowUiUpdates: true
    options:
      path: /etc/grafana/provisioning/dashboards
EOF

    log "Monitoring configuration created"
}

# Deploy locally
deploy_local() {
    log "Deploying locally with Docker Compose..."
    
    setup_monitoring
    
    # Create necessary directories
    mkdir -p checkpoints logs cache
    
    # Start services
    docker-compose up -d
    
    log "Waiting for services to be ready..."
    sleep 30
    
    # Health checks
    check_service_health "ML API" "http://localhost:8000/health"
    check_service_health "Prometheus" "http://localhost:9090/-/ready"
    check_service_health "Grafana" "http://localhost:3000/api/health"
    
    log "Local deployment completed successfully!"
    log "Services available at:"
    log "  - ML API: http://localhost:8000"
    log "  - API Docs: http://localhost:8000/docs"
    log "  - Prometheus: http://localhost:9090"
    log "  - Grafana: http://localhost:3000 (admin/admin)"
    log "  - Jupyter: http://localhost:8888"
}

# Check service health
check_service_health() {
    local service_name="$1"
    local health_url="$2"
    local max_attempts=30
    local attempt=1
    
    log "Checking ${service_name} health..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -f -s "$health_url" > /dev/null 2>&1; then
            log "${service_name} is healthy"
            return 0
        fi
        
        sleep 5
        ((attempt++))
    done
    
    error "${service_name} failed to start"
}

# Deploy to production (placeholder)
deploy_production() {
    warn "Production deployment not implemented yet"
    warn "This would typically involve:"
    warn "  - Pushing images to container registry"
    warn "  - Deploying to Kubernetes/ECS"
    warn "  - Setting up load balancers"
    warn "  - Configuring auto-scaling"
    warn "  - Setting up monitoring and alerting"
}

# Run tests
run_tests() {
    log "Running API tests..."
    
    # Start test environment
    docker-compose -f docker-compose.yml -f docker-compose.test.yml up -d ml-api redis
    
    # Wait for services
    sleep 20
    
    # Run tests
    docker run --rm --network heartconnect_ml \
        -v "$(pwd):/workspace" \
        python:3.11 bash -c "
            cd /workspace/api
            pip install -r requirements.txt pytest httpx
            pytest tests/ -v
        "
    
    # Cleanup
    docker-compose -f docker-compose.yml -f docker-compose.test.yml down
    
    log "Tests completed"
}

# Show logs
show_logs() {
    local service="$1"
    if [ -z "$service" ]; then
        docker-compose logs -f
    else
        docker-compose logs -f "$service"
    fi
}

# Stop services
stop_services() {
    log "Stopping services..."
    docker-compose down
    log "Services stopped"
}

# Clean up
cleanup() {
    log "Cleaning up..."
    docker-compose down -v --remove-orphans
    docker system prune -f
    log "Cleanup completed"
}

# Main function
main() {
    case "${1:-help}" in
        "build")
            check_prerequisites
            build_images
            ;;
        "deploy")
            check_prerequisites
            build_images
            deploy_local
            ;;
        "prod")
            check_prerequisites
            build_images
            deploy_production
            ;;
        "test")
            check_prerequisites
            build_images
            run_tests
            ;;
        "logs")
            show_logs "$2"
            ;;
        "stop")
            stop_services
            ;;
        "clean")
            cleanup
            ;;
        "health")
            check_service_health "ML API" "http://localhost:8000/health"
            ;;
        "help"|*)
            echo "HeartConnect ML API Deployment Script"
            echo ""
            echo "Usage: $0 {build|deploy|prod|test|logs|stop|clean|health}"
            echo ""
            echo "Commands:"
            echo "  build     Build Docker images"
            echo "  deploy    Deploy locally with Docker Compose"
            echo "  prod      Deploy to production (placeholder)"
            echo "  test      Run API tests"
            echo "  logs      Show logs (optionally specify service)"
            echo "  stop      Stop all services"
            echo "  clean     Clean up containers and volumes"
            echo "  health    Check API health"
            echo "  help      Show this help message"
            ;;
    esac
}

# Run main function with all arguments
main "$@"