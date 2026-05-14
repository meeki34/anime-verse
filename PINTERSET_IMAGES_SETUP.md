# Pinterest Images Setup - AnimeVerse

## ✅ What Was Added

### 1. Image Credit Component
- **Location**: `src/app/component/ImageCredit.tsx`
- **Features**:
  - Expandable credit information
  - Click to reveal full attribution
  - Direct links to Pinterest sources
  - Consistent styling across all pages

### 2. Image Credits Page
- **URL**: `/credits`
- **Location**: `src/app/credits/page.tsx`
- **Features**:
  - Lists all Pinterest images used
  - Shows image owners and credits
  - Links to original Pinterest pins
  - Documents API image sources

### 3. Updated Pages with Credits

#### Homepage (`/`)
- Hero section with expandable image credits
- Footer link to Image Credits page

#### Community Page (`/community`)
- Pinterest banner image
- Credit: "Anime Community Art"

#### News Page (`/news`)
- Pinterest banner image
- Featured story with credited image
- Thumbnail images with credits
- Credits: "Anime News Network", "Studio Ghibli Fans", "Anime Aesthetics"

#### Anime Detail Page (`/anime/[id]`)
- Credit under anime cover images
- Credits: "MyAnimeList via Jikan API"

#### Profile Page (`/profile`)
- Avatar image with credit
- Recently watched thumbnails
- Credit: "Anime Avatar Collection"

### 4. Configuration Files
- **`src/config/images.ts`**: Central image configuration (optional, for future use)
- **`IMAGE_CREDITS.md`**: Documentation for image credit policies
- **`PINTERSET_IMAGES_SETUP.md`**: This setup guide

## 📸 Current Pinterest Images

| Page | Credit | Pinterest URL |
|------|--------|---------------|
| Homepage | Anime Art Collection | https://pinterest.com/pin/example |
| Community | Anime Community Art | https://pinterest.com/pin/example3 |
| News Featured | Studio Ghibli Fans | https://pinterest.com/pin/example1 |
| News Thumbnails | Anime Aesthetics | https://pinterest.com/pin/example2 |
| News Header | Anime News Network | https://pinterest.com/pin/example4 |
| Profile Avatar | Anime Avatar Collection | https://pinterest.com/pin/avatar-example |

## 🎯 How to Use

### View Credits on Any Page
1. Look for the 📌 icon with "Image credit: [Owner Name]"
2. Click the credit to expand full attribution
3. Click "View on Pinterest →" to see the original

### View All Credits
- Navigate to: `http://localhost:3000/credits`
- See all images with their owners and Pinterest links

### Add New Pinterest Images

1. **Add ImageCredit component to your page**:
```tsx
import ImageCredit from "../component/ImageCredit";

<ImageCredit 
  credit="Owner Name"
  pinterestUrl="https://pinterest.com/pin/your-pin-id"
/>
```

2. **Place it near the image**:
```tsx
<div className="relative">
  <img src="https://i.pinimg.com/736x/..." alt="Description" />
  <div className="absolute bottom-2 right-2">
    <ImageCredit credit="Owner" pinterestUrl="..." />
  </div>
</div>
```

3. **Update the credits page** (`/credits/page.tsx`) to document the new image

## 🔧 Running the Project

```bash
cd animeverse
npm run dev
```

Open: http://localhost:3000

## 📋 Testing Checklist

- [ ] Homepage loads with hero image credit
- [ ] Community page shows banner with credit
- [ ] News page displays images with credits
- [ ] Anime detail pages credit MyAnimeList
- [ ] Profile page shows avatar credit
- [ ] Credits page (`/credits`) lists all images
- [ ] Clicking credits expands attribution
- [ ] Pinterest links open in new tabs
- [ ] Footer has "Image Credits" link

## 📝 Notes

- All Pinterest URLs are placeholders - replace with real pins
- Images will show placeholders if Pinterest URLs are invalid
- Credits are expandable to avoid visual clutter
- API images (MyAnimeList) are also credited properly

## 🎨 Styling

The ImageCredit component uses:
- Small text size (`text-xs`)
- Gray text with violet hover
- Expandable panel with dark background
- Pinterest pin icon (📌)

## 📞 Contact

For image removal requests: credits@animeverse.com
