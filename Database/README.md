# IT Catalyst Backend

Backend API server for the IT Catalyst recruitment platform built with Node.js, Express, and PostgreSQL.

## Prerequisites

Before you begin, make sure you have the following installed on your computer:

- **Node.js** (version 14 or higher) - [Download here](https://nodejs.org/)
- **PostgreSQL** (version 12 or higher) - [Download here](https://www.postgresql.org/download/)
- **pgAdmin** (optional but recommended) - [Download here](https://www.pgadmin.org/download/)

## Installation

### Step 1: Install Dependencies

Open your terminal, navigate to the `backend` folder, and run:

```bash
npm install
```

This will install all the required packages listed in `package.json`.

### Step 2: Set Up Environment Variables

1. Copy the `.env.example` file and create a new file named `.env`:

   ```bash
   copy .env.example .env
   ```

   (On Mac/Linux, use: `cp .env.example .env`)

2. Open the `.env` file and update the database credentials with your PostgreSQL settings:

   ```
   PORT=5000
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=it_catalyst_dev
   DB_USER=postgres
   DB_PASS=your_postgres_password
   ```

   **Important:** Replace `your_postgres_password` with your actual PostgreSQL password.

### Step 3: Create the Database in pgAdmin

1. **Open pgAdmin** (or use PostgreSQL command line)

2. **Connect to your PostgreSQL server:**
   - Right-click on "Servers" → "Create" → "Server"
   - In the "General" tab, enter a name (e.g., "Local PostgreSQL")
   - In the "Connection" tab:
     - Host: `localhost`
     - Port: `5432`
     - Username: `postgres`
     - Password: Your PostgreSQL password
   - Click "Save"

3. **Create the database:**
   - Expand your server → Right-click on "Databases" → "Create" → "Database"
   - Database name: `it_catalyst_dev`
   - Owner: `postgres`
   - Click "Save"

   **Alternative (using command line):**
   ```bash
   psql -U postgres
   CREATE DATABASE it_catalyst_dev;
   \q
   ```

### Step 4: Run Database Migrations (Optional)

If you have migrations set up, run:

```bash
npm run migrate
```

### Step 5: Start the Server

For development (with auto-reload on file changes):

```bash
npm run dev
```

For production:

```bash
npm start
```

You should see:
```
✅ Database connection established successfully
🚀 Server is running on port 5000
📍 Environment: development
```

### Step 6: Test the Server

Open your browser or use a tool like Postman and visit:

```
http://localhost:5000/health
```

You should see a JSON response:
```json
{
  "status": "OK",
  "message": "IT Catalyst Backend is running",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

## Project Structure

```
backend/
├── src/
│   ├── config/          # Database and app configuration
│   ├── controllers/     # Route controllers (business logic)
│   ├── routes/          # Express route definitions
│   ├── models/          # Sequelize database models
│   ├── middleware/      # Custom middleware (auth, validation, etc.)
│   ├── services/        # Business logic services
│   ├── validations/     # Input validation schemas
│   ├── utils/           # Utility functions
│   └── app.js           # Main Express application
├── scripts/             # Utility scripts
├── .env.example         # Environment variables template
├── package.json         # Project dependencies and scripts
├── server.js            # Server entry point
└── README.md            # This file
```

## Available Scripts

- `npm run dev` - Start development server with nodemon (auto-reload)
- `npm start` - Start production server
- `npm run migrate` - Run database migrations
- `npm run seed` - Seed the database with initial data

## Troubleshooting

### Database Connection Error

If you see "Unable to connect to the database":
1. Make sure PostgreSQL is running
2. Check your `.env` file has the correct credentials
3. Verify the database `it_catalyst_dev` exists
4. Ensure PostgreSQL is listening on port 5432

### Port Already in Use

If port 5000 is already in use:
1. Change `PORT` in your `.env` file to a different port (e.g., 5001)
2. Or stop the application using port 5000

### Module Not Found Errors

If you see module not found errors:
1. Delete `node_modules` folder
2. Delete `package-lock.json`
3. Run `npm install` again

## Next Steps

- Create your first model in `src/models/`
- Set up routes in `src/routes/`
- Add controllers in `src/controllers/`
- Implement authentication middleware in `src/middleware/`

## Support

For issues or questions, refer to the project documentation or contact the development team.

