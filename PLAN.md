# AnimeVerse — Enhancement Plan

## 1. Authentication & User System
- [ ] **OAuth providers**: Add GitHub, Google, Discord login (next-auth already in deps)
- [ ] **Email verification**: Send verification link on signup
- [ ] **Password reset**: "Forgot password" flow with email token
- [ ] **Profile avatars**: Allow custom avatar uploads (or Gravatar)
- [ ] **Two-factor auth**: TOTP-based 2FA for admin accounts

## 2. Real-Time Features (SSE / WebSocket)
- [ ] **Live notifications**: New replies, mentions, upvotes — push via SSE
- [ ] **Real-time discussion updates**: Auto-refresh when new reply posted
- [ ] **Live news ticker**: Scrolling latest headlines in header
- [ ] **Online presence indicator**: Show who's currently viewing a discussion

## 3. Community & Social
- [ ] **Reply threads**: Nested comments on discussions (not just flat)
- [ ] **User follow system**: Follow users, feed of followed activity
- [ ] **Private messaging**: Direct messages between users
- [ ] **Reputation / karma**: Award points for helpful posts
- [ ] **Reporting system**: Flag inappropriate content for moderation
- [ ] **Achievements / badges**: Award badges for milestones (100 anime rated, etc.)

## 4. Anime Features
- [ ] **Seasonal anime calendar**: Schedule view of upcoming/airing shows
- [ ] **Character pages**: Pull character data from Jikan API
- [ ] **Recommendation engine**: "Users who liked X also liked Y"
- [ ] **Custom lists**: "Plan to Watch", "Completed", "On Hold" — already partially done
- [ ] **Anime comparison**: Side-by-side rating/stats comparison
- [ ] **Watch party**: Sync watch status with friends

## 5. Admin & Moderation
- [ ] **Moderation queue**: Reported content review dashboard
- [ ] **Ban/unban users**: IP + account ban system
- [ ] **Content management**: Edit/delete any discussion or review
- [ ] **Site announcements**: Banner announcements broadcast to all users
- [ ] **Analytics dashboard**: User growth, active users, popular anime — partially done
- [ ] **Audit log**: Track admin actions (who deleted what, when)

## 6. Performance & Infrastructure
- [ ] **Database indexing**: Add indexes on `user_id`, `mal_id`, `created_at`
- [ ] **API caching**: Cache Jikan API responses (in-memory or SQLite)
- [ ] **Rate limiting**: Protect API routes from abuse (e.g., 100 req/min per IP)
- [ ] **Image optimization**: Proxy + resize external images through `/api/image-proxy`
- [ ] **Pagination**: Add pagination to discussions, anime list, user list
- [ ] **SSR for public pages**: Improve SEO with server rendering where possible

## 7. UI/UX
- [ ] **Dark/light theme toggle**: Persist preference in localStorage
- [ ] **Responsive mobile nav**: Hamburger menu improvements
- [ ] **Infinite scroll**: Replace pagination buttons with auto-load
- [ ] **Search filters**: Genre, year, score range, status filters on /anime
- [ ] **Animations**: page transitions, skeleton loading states
- [ ] **Keyboard shortcuts**: "j/k" to navigate, "Enter" to select

## 8. Integrations
- [ ] **AniList sync**: Dual MAL + AniList list sync
- [ ] **Discord bot**: Query anime, show trending, post new discussions
- [ ] **Webhook notifications**: Discord/Telegram on new discussion/reply
- [ ] **RSS feed**: Public RSS for news and new discussions
- [ ] **PWA support**: Offline mode, install prompt, push notifications

## 9. Content & Pages
- [ ] **Legal pages**: Privacy Policy, Terms of Service, Cookie Policy — *in progress*
- [ ] **About / Contact pages**: Team info, contact form
- [ ] **Help center**: FAQ, guides, API docs
- [ ] **Changelog**: Public release notes page
- [ ] **Sitemap**: XML for search engines
- [ ] **Open Graph tags**: Proper preview cards for social sharing
