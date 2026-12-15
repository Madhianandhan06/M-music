# M Music

A private Next.js music streaming application backed by MongoDB and Backblaze B2.

## Configuration

Copy `.env.example` to `.env.local` and configure:

- `MONGODB_URI`: MongoDB connection string.
- `B2_APPLICATION_KEY_ID` and `B2_APPLICATION_KEY`: Backblaze application key credentials with read/write access to the bucket.
- `B2_BUCKET_ID`: the bucket ID shown in the Backblaze dashboard.
- `B2_BUCKET_NAME`: destination bucket.
- `B2_REGION`: the bucket's S3 region (`us-east-005` for this bucket).
- `B2_ENDPOINT`: the bucket's S3-compatible endpoint (`s3.us-east-005.backblazeb2.com` for this bucket).
- `B2_ALLOWED_ORIGINS`: comma-separated production origins allowed to upload and stream, such as `https://music.example.com`.
- `APP_ORIGIN`: the deployed application origin, such as `https://m-music-xi.vercel.app`.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: credentials for the single administrator.
- `AUTH_SECRET`: a long random value used to sign the admin session cookie.

The bucket can remain private. Playback requests are redirected to short-lived, server-generated presigned URLs. An administrator can configure the bucket's CORS rules from the dashboard. The application key must allow bucket updates. The resulting rule is equivalent to:

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000", "https://your-domain.example"],
    "AllowedMethods": ["GET", "PUT", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag", "Content-Length", "Content-Range", "Accept-Ranges"],
    "MaxAgeSeconds": 3600
  }
]
```

The S3 endpoint must permit GET and HTTP byte-range requests for seeking. Audio objects are never sent through the Next.js server or stored in MongoDB.

## Run

```bash
npm install
npm run dev
```

Open `/admin`, sign in with the configured admin credentials, and upload actual audio files. Public pages are available at `/`.
