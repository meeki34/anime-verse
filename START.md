AnimeVerse - Anime Community Platform
=====================================

🚀 Quick Start

1. Navigate to the project directory:
   cd animeverse

2. Install dependencies:
   npm install

3. Configure environment:
   - Open .env.local file
   - Add your MyAnimeList OAuth credentials:
     MAL_CLIENT_ID=your-client-id
     MAL_CLIENT_SECRET=your-client-secret
   - For demo purposes, you can use demo credentials

4. Run development server:
   npm run dev

5. Open browser:
   Visit http://localhost:3000

📋 Pages Available
-----------------
- /              - Homepage with trending anime
- /anime         - Anime discovery & search
- /anime/[id]    - Anime details with reviews
- /news          - Anime news & updates
- /community     - Discussion forums
- /my-list       - Personal anime list
- /profile       - User profile

🔐 Environment Variables Required
--------------------------------
MAL_CLIENT_ID=your-mal-client-id
MAL_CLIENT_SECRET=your-mal-client-secret
CALLBACK_URL=http://localhost:3000/api/auth/mal/callback

📝 Demo Login (for development)
-------------------------------
Email: demo@example.com
Password: demo123

🎨 Theme
-------
Dark theme with violet/indigo accents
Fully responsive (mobile-friendly)

📚 Dependencies
--------------
- Next.js 16.2.4 (App Router)
- TypeScript
- Tailwind CSS
- Axios (API calls)
- next-auth (authentication)

🌐 APIs Used
-----------
- MyAnimeList OAuth2 API
- Jikan API (unofficial MAL API)
- Local API routes

🔧 Project Structure
-------------------
animeverse/
├── src/
│   ├── app/
│   │   ├── api/          - Next.js API routes
│   │   │   ├── auth/     - Authentication (MAL OAuth)
│   │   │   ├── anime/    - Anime endpoints
│   │   │   ├── news/     - News endpoints
│   │   │   └── user/     - User profile endpoints
│   │   ├── components/   - React components
│   │   ├── layout.tsx    - Root layout
│   │   └── page.tsx      - Homepage
│   └── app/              - App router pages
│       ├── anime/        - Anime pages
│       ├── news/         - News pages
│       ├── community/    - Discussion pages
│       └── ...

📝 Next Steps
-----------
1. Add your MAL OAuth credentials to .env.local
2. Run the development server
3. Test all pages and APIs
4. Customize branding and colors if needed
5. Deploy to Vercel or your hosting provider

📚 Learn More
------------
- Next.js Docs: https://nextjs.org/docs
- MAL API: https://myanimelist.net/apiconfig
- Tailwind CSS: https://tailwindcss.com/docs
