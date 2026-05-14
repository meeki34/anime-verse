# AnimeVerse - Anime Community Platform

A dynamic website for anime fans to discuss shows, share news, rate content, and integrate with MyAnimeList (MAL) API.

## 🚀 Features

- 🎭 **Anime Discovery & Search** - Search and browse anime with filters
- 💬 **Discussion Forums** - Share thoughts and discuss shows
- 📊 **Rate & Reviews** - Rate anime and write community reviews
- 📰 **News & Updates** - Get the latest anime news and release schedules
- 🔗 **MyAnimeList Integration** - Sync your anime list and ratings
- 👤 **User Profiles** - View your statistics and anime library

## 🛠 Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **APIs**: MyAnimeList OAuth2, Jikan API
- **Styling**: Tailwind CSS with custom dark theme

## 📦 Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file:
```env
MAL_CLIENT_ID=your-mal-client-id
MAL_CLIENT_SECRET=your-mal-client-secret
CALLBACK_URL=http://localhost:3000/api/auth/mal/callback
```

4. Run development server:
```bash
npm run dev
```

## 📁 Project Structure

```
animeverse/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── mal/
│   │   │   │   │   ├── callback/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── demo/
│   │   │   │   └── email/
│   │   │   ├── anime/
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── reviews/
│   │   │   │   │   └── route.ts
│   │   │   │   └── route.ts
│   │   │   ├── news/
│   │   │   ├── status/
│   │   │   └── user/
│   │   │       ├── list/
│   │   │       │   ├── update/
│   │   │       │   └── route.ts
│   │   │       └── profile/
│   │   │           └── route.ts
│   │   ├── anime/
│   │   │   ├── [id]/
│   │   │   └── page.tsx
│   │   ├── community/
│   │   ├── news/
│   │   ├── my-list/
│   │   ├── profile/
│   │   ├── api/
│   │   ├── components/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
```

## 🎨 Dark Theme

The app uses a dark theme optimized for anime fans:
- Deep black background (#0f0f0f)
- Violet accent colors
- Gray-900 panels
- Smooth transitions between states

## 🔑 Environment Variables

- `MAL_CLIENT_ID` - Your MyAnimeList OAuth client ID
- `MAL_CLIENT_SECRET` - Your MyAnimeList OAuth client secret
- `CALLBACK_URL` - OAuth callback URL

## 📱 Pages

- `/` - Homepage with trending anime and news
- `/anime` - Anime discovery with search
- `/anime/[id]` - Anime details with reviews
- `/news` - Anime news and release schedule
- `/community` - Discussion forums
- `/my-list` - Your personal anime list
- `/profile` - User profile and statistics

## 🔄 API Endpoints

- `GET /api/anime` - Search anime
- `GET /api/anime/[id]` - Anime details
- `GET /api/news` - Latest anime news
- `GET /api/user/profile` - User statistics
- `POST /api/user/list/update` - Update anime status
- `POST /api/anime/[id]/reviews` - Post reviews
- `GET /api/anime/[id]/reviews` - Get reviews

## 🎯 Future Enhancements

- Real-time notifications
- Discord/Telegram bot
- Anime streaming integration
- AI recommendations
- Mobile app
- Social features (following, friend requests)
