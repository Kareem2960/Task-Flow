<<<<<<< HEAD
# Task Management System

A modern web application for managing tasks, projects, and team collaboration.

## Features

- User authentication (login, registration, password reset)
- Dashboard with task overview
- Task creation and management
- Task details view
- Responsive design

## Prerequisites

- Node.js (v18+ recommended)
- npm (v9+ recommended)
- .NET SDK (9.0) ([download](https://aka.ms/dotnet-download))
- A SQL Server instance:
  - Option A: Local SQL Server / SQL Express
  - Option B (recommended): Docker Desktop (to run SQL Server in a container)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd task-management-system
```

2. Install frontend dependencies:
```bash
npm install
```

3. Start the database (Docker option):

```bash
docker compose up -d
```

This starts SQL Server on `localhost:1433`.

4. Configure backend database connection (choose one):

- **Local SQL Server** (default in `TASKFLOW/TASKFLOW/appsettings.json`)

```text
Server=.;Database=TaskFlowDB;Trusted_Connection=True;TrustServerCertificate=True
```

- **Docker SQL Server** (PowerShell example for current session):

```powershell
$env:ConnectionStrings__Default="Server=localhost,1433;Database=TaskFlowDB;User Id=sa;Password=Your_strong_password123!;TrustServerCertificate=True"
```

5. Run backend migrations and start the API (choose ONE backend folder):

- Option A: `TASKFLOW/TASKFLOW`
- Option B: `TASKFLOW Done/TASKFLOW/TASKFLOW` (your “Done” backend)

```bash
cd TASKFLOW/TASKFLOW
dotnet restore
dotnet tool install --global dotnet-ef
dotnet ef database update
dotnet run
```

Backend runs on `http://localhost:5150` (Swagger at `/swagger`).

Seeded users (username / password):
- `admin` / `123456`
- `manager` / `123456`
- `member` / `123456`

6. Start the frontend:
```bash
npm start
```

The application will be available at `http://localhost:3000`.

## Frontend ↔ Backend Link

The frontend is configured to call the backend through the CRA dev proxy:

- `package.json` includes `"proxy": "http://localhost:5150"`
- API calls use `/api/...` paths (no CORS issues in dev)

If you want to call the API directly (no proxy), set `REACT_APP_API_URL` in `.env` (then restart `npm start`):

```env
REACT_APP_API_URL=http://localhost:5150
```

## Project Structure

```
src/
  ├── components/     # Reusable components
  ├── context/       # React context providers
  ├── pages/         # Page components
  ├── styles/        # CSS styles
  ├── App.js         # Main application component
  └── index.js       # Application entry point
```

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App

## Technologies Used

- React
- React Router
- ASP.NET Core Web API (.NET 9)
- Entity Framework Core (SQL Server)
- CSS3
- HTML5

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.
=======
# Task-Flow
>>>>>>> 4b878f30dbde0b4341463703ad4e63b42d689430
