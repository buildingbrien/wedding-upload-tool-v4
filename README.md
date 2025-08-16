# Wedding Venue File Upload Backend

A secure Node.js API for uploading wedding venue files (photos, menus, pricing) to Supabase storage with automatic organization and public URL generation.

## 🚀 One-Click Deployment

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/wedding-venue-tools/backend)

## ⚙️ Environment Variables

After deployment, add these environment variables in your Render dashboard:

```
SUPABASE_URL=https://fetfteauumdjpadxzqri.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZldGZ0ZWF1dW1kanBhZHh6cXJpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0OTgzNDEzMCwiZXhwIjoyMDY1NDEwMTMwfQ.oYe1iJsY8vfeIZANrJ5NBiZ9r45mviKovJvvrNvMo94
ACCESS_TOKEN=venue-upload-2024
MAX_FILE_SIZE=10485760
PHOTOS_BUCKET=photos
MENUS_BUCKET=menus
PRICING_BUCKET=pricing
```

## 📋 API Endpoints

- `POST /api/upload/photos` - Upload venue photos
- `POST /api/upload/menus` - Upload menu documents  
- `POST /api/upload/pricing` - Upload pricing documents
- `GET /health` - Health check endpoint

## 🔒 Authentication

All upload endpoints require Bearer token authentication:
```
Authorization: Bearer venue-upload-2024
```

## 🏗️ Features

- ✅ Secure file uploads to Supabase Storage
- ✅ Automatic file organization by venue name and category
- ✅ Public URL generation for database entry
- ✅ File type validation per bucket
- ✅ Rate limiting and security middleware
- ✅ CORS configured for frontend integration
- ✅ Comprehensive error handling

## 🧪 Testing

After deployment, test your API:

```bash
# Health check
curl https://your-app-name.onrender.com/health

# Upload test
curl -X POST https://your-app-name.onrender.com/api/upload/photos \
  -H "Authorization: Bearer venue-upload-2024" \
  -F "venueName=Test Venue" \
  -F "category=exterior" \
  -F "files=@test-image.jpg"
```

## 📁 File Organization

Files are organized in Supabase storage as:
```
photos/
  venue-name/
    category/
      venue-name_category_timestamp_uuid.ext
menus/
  venue-name/
    venue-name_timestamp_uuid.ext
pricing/
  venue-name/
    venue-name_timestamp_uuid.ext
```

## 🔧 Local Development

```bash
npm install
cp .env.example .env
# Add your environment variables to .env
npm start
```

## 📝 License

MIT License - Feel free to use for your wedding venue projects!

