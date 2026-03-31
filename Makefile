SHELL := /bin/bash

BACKEND_DIR := backend
FRONTEND_DIR := frontend
MODERATION_DIR := moderation
RECOMMENDATION_DIR := backend/recommendation_system

PYTHON ?= python3
NPM ?= npm

COMPOSE_CMD := $(shell if docker compose version >/dev/null 2>&1; then echo "docker compose"; else echo "docker-compose"; fi)

.PHONY: help all install install-backend install-frontend install-moderation install-recommendation \
	compile build build-backend build-frontend build-python docker-build up down restart up-web down-web restart-web logs-web studio clean

help:
	@echo "Available targets:"
	@echo "  make install              Install dependencies for all services"
	@echo "  make build                Build backend + frontend + compile python"
	@echo "  make compile              Alias of build"
	@echo "  make docker-build         Build all Docker images from docker-compose.yml"
	@echo "  make up                   Start all containers"
	@echo "  make down                 Stop all containers"
	@echo "  make restart              Restart all containers"
	@echo "  make up-web               Start website stack + Prisma Studio (postgres, redis, backend, frontend)"
	@echo "  make down-web             Stop website stack + Prisma Studio"
	@echo "  make restart-web          Restart website stack + Prisma Studio"
	@echo "  make logs-web             Tail backend/frontend logs"
	@echo "  make studio               Open Prisma Studio in browser (http://localhost:5555)"
	@echo "  make clean                Remove build artifacts"
	@echo "  make all                  install + build + docker-build"

all: install build docker-build

install: install-backend install-frontend install-moderation install-recommendation

install-backend:
	cd $(BACKEND_DIR) && $(NPM) ci

install-frontend:
	cd $(FRONTEND_DIR) && $(NPM) install

install-moderation:
	$(PYTHON) -m pip install -r $(MODERATION_DIR)/requirements.txt

install-recommendation:
	$(PYTHON) -m pip install -r $(RECOMMENDATION_DIR)/requirements.txt

compile: build

build: build-backend build-frontend build-python

build-backend:
	cd $(BACKEND_DIR) && $(NPM) run build

build-frontend:
	cd $(FRONTEND_DIR) && $(NPM) run build

build-python:
	$(PYTHON) -m compileall -q $(MODERATION_DIR) $(RECOMMENDATION_DIR)

docker-build:
	$(COMPOSE_CMD) build

up:
	$(COMPOSE_CMD) up -d

down:
	$(COMPOSE_CMD) down

restart: down up

up-web:
	$(COMPOSE_CMD) up -d postgres redis backend frontend prisma-studio

down-web:
	$(COMPOSE_CMD) stop frontend backend redis postgres prisma-studio

restart-web: down-web up-web

logs-web:
	$(COMPOSE_CMD) logs -f backend frontend

studio:
	@echo "Opening Prisma Studio at http://localhost:5555"
	@sleep 2 && open http://localhost:5555 2>/dev/null || xdg-open http://localhost:5555 2>/dev/null || echo "Open your browser to http://localhost:5555"

clean:
	rm -rf $(BACKEND_DIR)/dist
	rm -rf $(FRONTEND_DIR)/.next
	find $(MODERATION_DIR) $(RECOMMENDATION_DIR) -type d -name "__pycache__" -prune -exec rm -rf {} +
