# Pinterest Images Integration Guide

## Overview
AnimeVerse now integrates Pinterest images with proper attribution to image owners. All images are credited on each page and in a dedicated credits page.

## Image Sources

### Pinterest Images
All Pinterest images used in AnimeVerse are credited with:
- **Credit name**: The Pinterest user/board name
- **Pinterest URL**: Direct link to the pin or board
- **Usage location**: Where the image appears on the site

### API Images
- **MyAnimeList (Jikan API)**: Anime cover art and promotional images
- All API images are credited with "MyAnimeList via Jikan API"

## Image Credit Component

The `ImageCredit` component (`src/app/component/ImageCredit.tsx`) provides:
- Expandable credit information
- Direct links to Pinterest sources
- Consistent styling across all pages

### Usage Example
```tsx
<ImageCredit 
  credit="Anime Art Collection"
  pinterestUrl="https://pinterest.com/pin/example"
/>
```

## Current Pinterest Images

| Page | Image Credit | Pinterest URL |
|------|-------------|---------------|
| Homepage Hero | Anime Art Collection | https://pinterest.com/pin/example |
| News Featured | Studio Ghibli Fans | https://pinterest.com/pin/example1 |
| News Thumbnails | Anime Aesthetics | https://pinterest.com/pin/example2 |
| Community Header | Anime Community Art | https://pinterest.com/pin/example3 |
| News Page Header | Anime News Network | https://pinterest.com/pin/example4 |
| Profile Avatar | Anime Avatar Collection | https://pinterest.com/pin/avatar-example |

## How to Add New Pinterest Images

1. **Find the image on Pinterest**
   - Navigate to the desired image
   - Copy the pin URL

2. **Update the images config** (`src/config/images.ts`):
```ts
export const images: Record<string, ImageCredit> = {
  yourNewImage: {
    url: "https://i.pinimg.com/736x/...",
    credit: "Credit Name",
    pinterestUrl: "https://pinterest.com/pin/..."
  }
};
```

3. **Add the ImageCredit component** to your page:
```tsx
import ImageCredit from "../component/ImageCredit";

<ImageCredit 
  credit="Credit Name"
  pinterestUrl="https://pinterest.com/pin/..."
/>
```

4. **Update the credits page** (`src/app/credits/page.tsx`) to include the new image

## Credits Page

A dedicated credits page is available at `/credits` that lists:
- All Pinterest images used
- Their respective owners
- Direct links to Pinterest
- API image sources

## Best Practices

✅ **Always credit image owners**
- Use the ImageCredit component consistently
- Provide direct links to Pinterest sources
- Include credits on every page that uses images

✅ **Use high-quality images**
- Prefer 736x or larger images from Pinterest
- Use appropriate image formats (JPG, PNG, WebP)

✅ **Respect copyright**
- Only use images that allow sharing
- Provide clear attribution
- Include contact information for takedown requests

## Contact for Image Removal

If you are an image owner and want your content removed:
- Email: credits@animeverse.com
- Include the image URL and proof of ownership
