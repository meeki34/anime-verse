import { createUser, getDatabase } from "./db";

export async function seedDemoUsers() {
  const database = getDatabase();
  console.log("Seeding demo users...");

  const userResult = await createUser(
    "user@animeverse.com",
    "demouser",
    "user123",
    "user"
  );

  let userId = userResult.userId;
  if (userResult.success) {
    console.log("✓ Demo user created: user@animeverse.com / user123");
  } else {
    console.log("Demo user already exists or failed:", userResult.error);
    const existing = database.prepare(`SELECT id FROM users WHERE email = 'user@animeverse.com'`).get() as { id: string } | undefined;
    if (existing) userId = existing.id;
  }

  const adminResult = await createUser(
    "admin@animeverse.com",
    "admin",
    "admin123",
    "admin"
  );

  if (adminResult.success) {
    console.log("✓ Demo admin created: admin@animeverse.com / admin123");
  } else {
    console.log("Demo admin already exists or failed:", adminResult.error);
  }

  // Seed demo anime list entries
  if (userId) {
    const existingEntries = database.prepare(
      `SELECT COUNT(*) as count FROM anime_list WHERE user_id = ?`
    ).get(userId) as { count: number };

    if (existingEntries.count === 0) {
      const demoAnime = [
        { mal_id: 5114, title: "Fullmetal Alchemist: Brotherhood", status: "completed", score: 10, episodes: 64 },
        { mal_id: 1535, title: "Death Note", status: "completed", score: 9, episodes: 37 },
        { mal_id: 16498, title: "Attack on Titan", status: "completed", score: 9, episodes: 25 },
        { mal_id: 9253, title: "Steins;Gate", status: "completed", score: 10, episodes: 24 },
        { mal_id: 41467, title: "Bleach: Thousand-Year Blood War", status: "watching", score: 9, episodes: 13 },
        { mal_id: 52736, title: "Dandadan", status: "planning", score: 0, episodes: 0 },
      ];

      const insert = database.prepare(
        `INSERT INTO anime_list (user_id, mal_id, title, image, status, episodes_watched, score)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      );

      for (const anime of demoAnime) {
        insert.run(userId, anime.mal_id, anime.title, null, anime.status, anime.episodes, anime.score);
      }
      console.log(`✓ Added ${demoAnime.length} demo anime to user's list`);
    }
  }

  // Seed demo discussions
  const existingDiscussions = database.prepare(
    `SELECT COUNT(*) as count FROM discussions`
  ).get() as { count: number };

  if (existingDiscussions.count === 0) {
    const demoDiscussions = [
      {
        title: "What are your top 5 anime of all time?",
        content: "I've been watching anime for years and my list keeps changing! Currently my top 5 are: Fullmetal Alchemist Brotherhood, Steins;Gate, Attack on Titan, Death Note, and Cowboy Bebop. What about everyone else?",
        author: "demouser",
        category: "Recommendations",
        is_pinned: 1,
        user_id: userId || "seed",
        replies: 45,
        views: 1230,
        votes: 89,
      },
      {
        title: "Dandadan Episode Discussion - Season 1",
        content: "Just watched the latest episode and I'm absolutely blown away! The animation quality is incredible and the story is getting really intense. What did everyone think about that cliffhanger ending?",
        author: "animefan42",
        category: "Episode Discussions",
        is_pinned: 0,
        user_id: userId || "seed",
        replies: 28,
        views: 890,
        votes: 56,
      },
      {
        title: "Best anime soundtracks to study to",
        content: "Looking for some good anime OSTs to listen to while studying. I already have Your Lie in April, Violet Evergarden, and Nausicaa on my playlist. Any hidden gems I should check out?",
        author: "studious_weeb",
        category: "Recommendations",
        is_pinned: 0,
        user_id: userId || "seed",
        replies: 34,
        views: 567,
        votes: 23,
      },
      {
        title: "Spoiler Warning: Latest One Piece Chapter Discussion",
        content: "⚠️ SPOILERS AHEAD! I can't believe what just happened in chapter 1120. The implications for the final saga are huge. Let's discuss theories about Joy Boy's true identity and what it means for Luffy.",
        author: "pirate_king_fan",
        category: "Spoiler-free",
        is_pinned: 0,
        user_id: userId || "seed",
        replies: 67,
        views: 2100,
        votes: 145,
      },
      {
        title: "Character Analysis: The Growth of Shoyo Hinata",
        content: "I wanted to do a deep dive on Hinata's character arc throughout Haikyuu. From a short kid with a dream to an Olympic-level player - his journey is one of the most inspiring in all of anime. Let's break down key moments.",
        author: "volleyball_nerd",
        category: "Character Analysis",
        is_pinned: 0,
        user_id: userId || "seed",
        replies: 19,
        views: 445,
        votes: 67,
      },
      {
        title: "What anime are you watching this season?",
        content: "There are so many great shows airing this season! I'm currently watching Dandadan, Re:Zero S3, Blue Lock S2, and the new Bleach arc. What's on your watchlist?",
        author: "seasonal_watcher",
        category: "Recent Discussions",
        is_pinned: 0,
        user_id: userId || "seed",
        replies: 52,
        views: 1567,
        votes: 34,
      },
      {
        title: "Hot take: Isekai is the most creative genre right now",
        content: "Unpopular opinion but I think isekai gets too much hate. Shows like Re:Zero, Mushoku Tensei, and Konosuba are pushing creative boundaries in ways traditional fantasy doesn't. Change my mind!",
        author: "isekai_lover",
        category: "Theories",
        is_pinned: 0,
        user_id: userId || "seed",
        replies: 89,
        views: 3200,
        votes: 112,
      },
    ];

    const insert = database.prepare(
      `INSERT INTO discussions (title, content, author, category, is_pinned, user_id, replies, views, votes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const d of demoDiscussions) {
      insert.run(d.title, d.content, d.author, d.category, d.is_pinned, d.user_id, d.replies, d.views, d.votes);
    }
    console.log(`✓ Added ${demoDiscussions.length} demo discussions`);
  }

  console.log("Seeding complete!");
}
