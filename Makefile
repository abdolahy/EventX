COMPOSE = docker compose

.DEFAULT_GOAL := help

.PHONY: help up down build rebuild clean fclean re start stop restart logs ps pull prune

help: ## Show available commands
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage: make <target>\n\nTargets:\n"} /^[a-zA-Z_-]+:.*##/ {printf "  %-12s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

up: ## Start containers in detached mode
	$(COMPOSE) up -d

down: ## Stop and remove containers (keep volumes/images)
	$(COMPOSE) down

build: ## Build or rebuild service images
	$(COMPOSE) build

rebuild: ## Rebuild images without cache
	$(COMPOSE) build --no-cache

start: ## Start existing stopped containers
	$(COMPOSE) start

stop: ## Stop running containers
	$(COMPOSE) stop

restart: ## Restart running containers
	$(COMPOSE) restart

logs: ## Follow logs for all services
	$(COMPOSE) logs -f --tail=150

ps: ## List container status
	$(COMPOSE) ps

pull: ## Pull latest images from registries
	$(COMPOSE) pull

clean: ## Alias of down
	$(COMPOSE) down

fclean: ## Down + remove volumes, local images and orphans
	$(COMPOSE) down --volumes --remove-orphans --rmi local

prune: ## Remove unused Docker resources
	docker system prune -f

re: fclean build up ## Full reset: clean, build, then up
