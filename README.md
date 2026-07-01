# AcaMetric

A comprehensive academic workload management tool for students. Import your Moodle calendar, track assignments, visualize your workload, and stay on top of your academic life.

## Features

### Core Functionality
- **ICS File Import**: Upload Moodle calendar exports (.ics files) with drag-and-drop support
- **Server-side Parsing**: Robust ICS parsing using ical.js library via Express API
- **Task Management**: View, add, edit, and complete tasks
- **Progress Tracking**: Visual progress indicators and completion statistics

### Analytics & Visualization
- **Workload Charts**: Stacked bar chart showing daily task distribution by discipline
- **Discipline Breakdown**: Pie chart showing task distribution across subjects
- **Stress Detection**: Automatic alerts when workload exceeds healthy thresholds (>2 tasks/day)
- **Real-time Stats**: Total tasks, active disciplines, completion percentage

### Task Organization
- **Filtering**: Filter tasks by discipline, completion status, or search by title
- **Priorities**: Set task priorities (High/Medium/Low) with color-coded indicators
- **Manual Entry**: Add tasks manually that aren't from Moodle
- **Task Editing**: Modify any task's details after import

### User Experience
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Real-time Sync**: All changes sync instantly with Supabase
- **Authentication**: Secure user authentication via Supabase Auth

## Tech Stack

### Frontend
- **React 19** with TypeScript
- **Vite** for build tooling
- **TailwindCSS** for styling
- **Recharts** for data visualization
- **Lucide React** for icons
- **Supabase JS** for authentication and database

### Backend
- **Express** server with TypeScript
- **ical.js** for ICS file parsing
- **CORS** enabled for API access

### Database
- **Supabase** (PostgreSQL) for data persistence
- Row Level Security (RLS) for data isolation

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- A Supabase project

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd AcaMetric
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor in your Supabase dashboard
3. Run the migration script from `supabase-migration.sql`:
```sql
-- Add completed field
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS completed BOOLEAN DEFAULT false;

-- Add priority field
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low'));

-- Add description field
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS description TEXT;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
```

4. Create the `tasks` table with the following schema:
```sql
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  due_date DATE NOT NULL,
  discipline TEXT,
  completed BOOLEAN DEFAULT false,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own tasks" ON tasks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tasks" ON tasks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tasks" ON tasks
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tasks" ON tasks
  FOR DELETE USING (auth.uid() = user_id);
```

5. Get your Supabase credentials:
   - Project URL: Settings → API → Project URL
   - Anon Key: Settings → API → anon/public key

### 3. Configure Environment Variables

Create a `.env` file in the `client` directory:
```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Install Dependencies

#### Server
```bash
cd server
npm install
```

#### Client
```bash
cd client
npm install
```

### 5. Run the Application

#### Start the Server (Terminal 1)
```bash
cd server
npm run dev
```
The server will run on `http://localhost:3001`

#### Start the Client (Terminal 2)
```bash
cd client
npm run dev
```
The client will run on `http://localhost:5173`

### 6. Access the Application

Open your browser and navigate to `http://localhost:5173`

## Usage

### Importing Moodle Calendar

1. Export your calendar from Moodle as an `.ics` file
2. In AcaMetric, either:
   - Click the upload area and select your file
   - Drag and drop the file onto the upload area
3. Tasks will be automatically parsed and saved

### Managing Tasks

- **Complete a Task**: Click the checkmark icon on any task card
- **Edit a Task**: Click the edit icon (dashboard) to modify task details
- **Change Priority**: Use the priority dropdown on the task card
- **Add Manual Task**: Click "Adicionar Tarefa" button in the filter bar

### Filtering & Search

- **Search**: Use the search bar to find tasks by title or discipline
- **Filter by Discipline**: Select a specific discipline from the dropdown
- **Filter by Status**: Show only pending or completed tasks

### Dark Mode

Toggle dark mode using the moon/sun icon in the navigation bar.

## Project Structure

```
AcaMetric/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   │   └── Login.tsx
│   │   ├── lib/          # Utilities
│   │   │   └── supabase.ts
│   │   ├── App.tsx       # Main application
│   │   └── main.tsx      # Entry point
│   ├── public/           # Static assets
│   └── package.json
├── server/                # Express backend
│   ├── index.ts          # Server entry point
│   ├── parser.ts         # ICS parsing logic
│   └── package.json
├── supabase-migration.sql # Database migration script
└── README.md
```

## API Endpoints

### Server (localhost:3001)

- `GET /health` - Health check endpoint
- `POST /api/parse-ics` - Parse ICS file content
  - Body: `{ "icsData": "string" }`
  - Returns: `{ "success": true, "tasks": [...], "count": N }`

## Development

### Adding New Features

1. **Frontend**: Add components in `client/src/components/`
2. **Backend**: Add routes in `server/index.ts`
3. **Database**: Create migration scripts and update Supabase schema

### Code Style

- TypeScript for type safety
- TailwindCSS for styling
- Functional React components with hooks
- Async/await for database operations

## Troubleshooting

### Server Not Starting
- Ensure port 3001 is not in use
- Check that all server dependencies are installed
- Verify TypeScript compilation is successful

### ICS Parsing Errors
- Ensure the server is running on localhost:3001
- Check that the ICS file is valid Moodle export format
- Verify CORS is enabled on the server

### Supabase Connection Issues
- Verify environment variables are set correctly
- Check that Supabase project is active
- Ensure RLS policies are correctly configured
- Verify the anon key has proper permissions

### Tasks Not Saving
- Check browser console for errors
- Verify Supabase connection
- Ensure user is authenticated
- Check RLS policies allow writes

## Future Enhancements

- [ ] Calendar view (monthly/weekly)
- [ ] Email notifications for upcoming deadlines
- [ ] Export tasks to CSV or ICS
- [ ] Bulk task operations
- [ ] Task reminders
- [ ] Collaborative features for group projects
- [ ] Mobile app (React Native)
- [ ] Data export/import functionality

## License

ISC

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
