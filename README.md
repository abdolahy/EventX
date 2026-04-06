*This project has been created as part of the 42 curriculum by <login1>[, <login2>[, <login3>[...]]].*

# Ft_transcendence

## Description
Transcendence is a group project (4-5 people), which is intended to boost your
creativity, self-confidence, adaptability to new technologies, and teamwork skills.
You’ll create a real-world web application as a team that can move in many directions,
depending on the modules you choose and the choices you make. Make sure to think
things through together as a team before you start.
The project is divided into two parts:

• The mandatory part, which is the fixed core of the project to which every team
member must contribute.

• A set of modules, which you can choose and which count toward the final grade.

### Goal
- [To be completed]

### Brief Overview
- [To be completed]

### Key Features (High-Level)
- [Feature 1]
- [Feature 2]
- [Feature 3]

---

## Instructions

### Prerequisites
- **Docker** >= 20.x
- **Docker Compose** >= 2.x (the `docker compose` plugin)
- **Git**

No local Node.js, npm, or Python installation is required — everything runs inside Docker containers.

### Environment Configuration

1. Copy the example environment file to create your `.env`:
   ```bash
   cp .env.example .env
   ```
2. Edit `.env` and fill in the placeholder values:
   - **`POSTGRES_PASSWORD`** — choose a strong password (e.g. `openssl rand -hex 16`)
   - **`DATABASE_URL`** — replace `<your-strong-password-here>` with the same password:
     ```
     DATABASE_URL=postgresql://uniclubs:<password>@postgres:5432/uniclubs?schema=public
     ```
   - **`JWT_SECRET`** — generate a 64-char random string (e.g. `openssl rand -hex 32`)
   - **`JWT_REFRESH_SECRET`** — generate another 64-char random string

   All other values can be left at their defaults for development.

### Run the Project

1. **Clone the repository** (if not already done):
   ```bash
   git clone <repo-url> ft_transcendence
   cd ft_transcendence
   ```

2. **Create the `.env` file** as described above.

3. **Build and start all services**:
   ```bash
   docker compose build
   docker compose up -d
   ```
   On first start, the backend container will automatically:
   - Generate the Prisma client
   - Run database migrations (`prisma migrate deploy`)
   - Seed the database (if `RUN_SEED=true` in `.env`)

4. **Open the application**:
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:4000/api/v1
   - **Prisma Studio** (DB browser): http://localhost:5555

### Useful Commands

| Command | Description |
|---|---|
| `make up` | Start all containers in the background |
| `make down` | Stop and remove all containers |
| `make restart` | Restart all containers |
| `make docker-build` | Rebuild all Docker images |
| `make up-web` | Start only the web stack (postgres, redis, backend, frontend, prisma-studio) |
| `make down-web` | Stop the web stack |
| `make restart-web` | Restart the web stack |
| `make logs-web` | Tail backend and frontend logs |
| `make studio` | Open Prisma Studio in the browser |
| `make clean` | Remove build artifacts (dist, .next, __pycache__) |
| `docker compose logs -f <service>` | Tail logs for a specific service (e.g. `backend`, `frontend`) |
| `docker compose down -v` | Stop containers **and delete database volume** (full reset) |

---

## Team Information

### <login1>
- Role(s): [PO/PM/Tech Lead/Developer/...]
- Responsibilities: [To be completed]

### <login2>
- Role(s): [PO/PM/Tech Lead/Developer/...]
- Responsibilities: [To be completed]

### <login3>
- Role(s): [PO/PM/Tech Lead/Developer/...]
- Responsibilities: [To be completed]

---

## Project Management

### Work Organization
- Task distribution: [To be completed]
- Meeting rhythm: [To be completed]
- Planning/review process: [To be completed]

### Project Management Tools
- [GitHub Issues / Projects / Trello / Jira / ...]

### Communication Channels
- [Discord / Slack / Mattermost / ...]

---

## Technical Stack

### Frontend
- Technologies/frameworks: [To be completed]
- Major libraries: [To be completed]

### Backend
- Technologies/frameworks: [To be completed]
- Major libraries: [To be completed]

### Database
- System: [PostgreSQL/MySQL/MongoDB/...]
- Why it was chosen: [To be completed]

### Other Significant Technologies
- [To be completed]

### Technical Choices Justification
- Choice 1: [To be completed]
- Choice 2: [To be completed]
- Choice 3: [To be completed]

---

## Database Schema

### Structure Overview
- [Short description of overall schema]

### Tables/Collections and Relationships
- [Entity A] -> [Relation] -> [Entity B]
- [Entity C] -> [Relation] -> [Entity D]

### Key Fields and Data Types
- [Table/Collection Name]
  - [field_name]: [data_type]
  - [field_name]: [data_type]
  - [field_name]: [data_type]

### Visual Representation
- [Link or embedded image to schema diagram]

---

## Features List

| Feature | Description | Team Member(s) |
|---|---|---|
| [Feature name] | [Brief functionality] | [login(s)] |
| [Feature name] | [Brief functionality] | [login(s)] |
| [Feature name] | [Brief functionality] | [login(s)] |

---

## Modules

### Selected Modules

| Module Name | Type (Major/Minor) | Points | Justification | Implementation Summary | Team Member(s) |
|---|---|---:|---|---|---|
| [Module name] | [Major/Minor] | [2/1] | [Why selected] | [How implemented] | [login(s)] |
| [Module name] | [Major/Minor] | [2/1] | [Why selected] | [How implemented] | [login(s)] |
| [Module name] | [Major/Minor] | [2/1] | [Why selected] | [How implemented] | [login(s)] |

### Points Calculation
- Total Major modules: [N] x 2 = [X] points
- Total Minor modules: [N] x 1 = [Y] points
- Total module points: [X + Y]

---

## Individual Contributions

### <login1>
- Features/components implemented: [To be completed]
- Modules implemented/contributed to: [To be completed]
- Challenges faced: [To be completed]
- How challenges were overcome: [To be completed]

### <login2>
- Features/components implemented: [To be completed]
- Modules implemented/contributed to: [To be completed]
- Challenges faced: [To be completed]
- How challenges were overcome: [To be completed]

### <login3>
- Features/components implemented: [To be completed]
- Modules implemented/contributed to: [To be completed]
- Challenges faced: [To be completed]
- How challenges were overcome: [To be completed]

---

## Resources

### Classic References
- [Official documentation]
- [Article/tutorial/book]
- [Video/course]

### AI Usage Disclosure
- Tools used: [To be completed]
- Tasks where AI was used: [To be completed]
- Project parts affected: [To be completed]
- Validation/review process applied by team: [To be completed]

---

## Additional Information

### Usage Examples
- [To be completed]

### Known Limitations
- [To be completed]

### Future Improvements
- [To be completed]

### License
- [To be completed]

### Credits
- [To be completed]