# Campus Connect - College Social Platform

A full-featured campus social platform built with React, TypeScript, and Supabase. This project includes authentication, forums, messaging, events, clubs, expense tracking, timetables, and more.

## Features

- **User Authentication** - Secure login/signup with Supabase Auth
- **User Profiles** - Customizable profiles with bio, interests, and social links
- **Forum System** - Post discussions, comment, and vote on posts
- **Direct Messaging** - Real-time private messaging between users
- **Events & Clubs** - Create and manage campus events and clubs
- **Expense Tracker** - Track personal expenses with categories
- **Timetable Management** - Create and view weekly class schedules
- **Complaints System** - Submit and track campus complaints
- **Quizzes & Mock Tests** - Take quizzes and track scores
- **Senior Stories** - Read and share experiences from seniors
- **Transportation** - View campus transportation routes
- **Reminders** - Set and manage personal reminders

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router v7
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Icons**: Lucide React, Heroicons
- **Charts**: Recharts
- **Animations**: Framer Motion

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account (free tier works great!)

### Step 1: Clone the Repository

```bash
git clone <your-repo-url>
cd campus-connect
npm install
```

### Step 2: Set Up Supabase

1. Go to [https://supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Wait for the database to be provisioned (takes ~2 minutes)

### Step 3: Run Database Migrations

Once your Supabase project is ready:

1. Go to the SQL Editor in your Supabase dashboard
2. Run each migration file from the `supabase/migrations/` folder in order:
   - `create_profiles_and_auth.sql`
   - `create_forum_system.sql`
   - `create_messaging_system.sql`
   - `create_events_and_clubs.sql`
   - `create_additional_features.sql`
   - `create_quizzes_and_stories.sql`

Alternatively, if you have the Supabase CLI installed:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

### Step 4: Configure Environment Variables

1. Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

2. Get your Supabase credentials:
   - Go to Project Settings > API in your Supabase dashboard
   - Copy the Project URL and anon/public key

3. Update your `.env` file:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Step 5: Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
src/
├── components/         # Reusable UI components
├── contexts/          # React contexts (Auth, Theme, Notifications)
├── hooks/             # Custom React hooks
├── lib/               # Utilities and Supabase client
├── pages/             # Page components
│   ├── Dashboard.tsx
│   ├── Forum.tsx
│   ├── Messages.tsx
│   ├── Profile.tsx
│   ├── ClubsEvents.tsx
│   ├── ExpenseTracker.tsx
│   ├── Timetable.tsx
│   ├── Complaints.tsx
│   ├── QuizzesMockTests.tsx
│   ├── SeniorStories.tsx
│   ├── Transportation.tsx
│   └── Reminders.tsx
└── App.tsx            # Main app component
```

## Database Schema

The project uses the following main tables:

- `profiles` - User profile information
- `forum_posts`, `forum_comments`, `forum_votes` - Forum system
- `conversations`, `messages` - Direct messaging
- `clubs`, `events`, `club_members`, `event_attendees` - Events and clubs
- `expenses` - Personal expense tracking
- `timetable_entries` - Class schedules
- `complaints` - Complaint management
- `quizzes`, `quiz_attempts` - Quiz system
- `senior_stories`, `story_likes` - Senior stories
- `transportation_routes` - Transportation information
- `reminders` - Personal reminders

All tables have Row Level Security (RLS) enabled to ensure users can only access their own data or public data.

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com) and import your repository
3. Add your environment variables in the Vercel dashboard
4. Deploy!

### Deploy to Netlify

1. Push your code to GitHub
2. Go to [Netlify](https://netlify.com) and import your repository
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add your environment variables
6. Deploy!

## Customization

### Adding New Features

1. Create database tables using Supabase migrations
2. Add TypeScript interfaces in `src/lib/supabase.ts`
3. Create a new page component in `src/pages/`
4. Add route in `src/App.tsx`
5. Update navigation in `src/components/Navigation.tsx`

### Styling

The project uses Tailwind CSS. Customize the theme in `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: {...},
      secondary: {...}
    }
  }
}
```

## Security Notes

- Never commit your `.env` file to version control
- The `.env` file is already in `.gitignore`
- All database tables use Row Level Security (RLS)
- Authentication is handled securely by Supabase
- User passwords are never stored in plain text

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues or questions:
- Check existing GitHub issues
- Create a new issue with detailed information
- Include error messages and steps to reproduce

## Acknowledgments

- Built with [Vite](https://vitejs.dev/)
- Database and auth by [Supabase](https://supabase.com)
- Icons from [Lucide](https://lucide.dev/) and [Heroicons](https://heroicons.com)
- UI components inspired by modern design principles
