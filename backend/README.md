# 🌸 NexoOtaku Backend API v2.0

The engine of the social network for anime lovers. Built with **Spring Boot 3**, **Spring Security (JWT)**, and **JPA/Hibernate**.

---

## 🚀 Frontend Integration Guide

| Concept          | Detail                                                                  |
| ---------------- | ----------------------------------------------------------------------- |
| **Auth**         | All protected endpoints require `Authorization: Bearer <token>`         |
| **Pagination**   | Feeds and walls return `content`, `hasNext`, `totalPages`               |
| **Base URL**     | Local: `http://<YOUR_LOCAL_IP>:8080` · Production: your deployed domain |
| **Content-Type** | Always `application/json` unless otherwise specified                    |

---

## 📑 Table of Contents

1. [🔐 Authentication & Users](#-authentication--users)
2. [👥 Follow System](#-follow-system)
3. [🏘️ Communities](#️-communities)
4. [📅 Events](#-events)
5. [🛠️ Posts & Publications](#️-posts--publications)
6. [💬 Comments](#-comments)
7. [❤️ Likes System](#️-likes-system)
8. [📺 Anime (Jikan Sync)](#-anime-jikan-sync)
9. [👤 User Profile](#-user-profile)
10. [⚙️ Environment Variables](#️-environment-variables)

---

## 🔐 Authentication & Users

Base path: `/api/users`

### `POST /api/users/register` — Register

Creates a new account. A verification code will be sent to the email.

**Auth:** Not required

**Request Body:**

```json
{
  "username": "Kirito99",
  "email": "kirito@nexootaku.com",
  "password": "MyPassword123"
}
```

**Response `200 OK`:**

```json
{
  "id": 1,
  "username": "Kirito99",
  "email": "kirito@nexootaku.com",
  "verified": false
}
```

---

### `POST /api/users/verify` — Verify Code

Verifies the code received by email and returns the definitive token.

**Auth:** Not required

**Request Body:**

```json
{
  "email": "kirito@nexootaku.com",
  "code": "482910"
}
```

**Response `200 OK`:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIiwiaWF0Ijo..."
}
```

---

### `POST /api/users/login` — Login

Logs in and receives a JWT token.

**Auth:** Not required

**Request Body:**

```json
{
  "email": "kirito@nexootaku.com",
  "password": "MyPassword123"
}
```

**Response `200 OK`:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIiwiaWF0Ijo..."
}
```

---

### `GET /api/users/me` — My Data

Returns the fully authenticated user profile, including follower counters.

**Auth:** 🔒 Required

**Response `200 OK`:**

```json
{
  "id": 1,
  "username": "Kirito99",
  "normalisedUsername": "kirito99",
  "avatar": "https://res.cloudinary.com/.../profile.jpg",
  "bannerUrl": "https://res.cloudinary.com/.../banner.jpg",
  "description": "Otaku since 2010 🎌",
  "joinDate": "2026-01-15T10:30:00",
  "role": "user",
  "followersCount": 120,
  "followingCount": 45,
  "isFollowing": false
}
```

---

### `PUT /api/users/me` — Edit Profile

Updates the profile data using JSON.

**Auth:** 🔒 Required

**Request Body** (all fields optional):

```json
{
  "username": "KiritoSAO",
  "description": "New isekai fan 🌀",
  "profileImage": "https://res.cloudinary.com/.../new-avatar.jpg",
  "bannerImage": "https://res.cloudinary.com/.../new-banner.jpg"
}
```

**Response `200 OK`:**

```json
{
  "id": 1,
  "username": "KiritoSAO",
  "email": "kirito@nexootaku.com",
  "description": "New isekai fan 🌀",
  "profileImage": "https://res.cloudinary.com/.../new-avatar.jpg",
  "bannerImage": "https://res.cloudinary.com/.../new-banner.jpg"
}
```

---

### `DELETE /api/users/me` — Delete Account

Anonymizes the authenticated user's account. The email is freed up for a new registration.

**Auth:** 🔒 Required

**Response `200 OK`:**

```json
{
  "message": "Account deleted successfully. You can now register again with your email."
}
```

---

### `GET /api/users/{id}` — View Public Profile

Returns the public profile of any user with follower counters and `isFollowing` flag.

**Auth:** Optional (if token is sent, it includes a real `isFollowing`)

**Example:** `GET /api/users/12`

**Response `200 OK`:**

```json
{
  "id": 12,
  "username": "Goku2026",
  "normalisedUsername": "goku2026",
  "avatar": "https://res.cloudinary.com/.../avatar.jpg",
  "bannerUrl": "https://res.cloudinary.com/.../banner.jpg",
  "description": "Kakarot!",
  "joinDate": "2026-01-01T00:00:00",
  "role": "user",
  "followersCount": 250,
  "followingCount": 30,
  "isFollowing": true
}
```

---

### `GET /api/users/me/agenda` — My Agenda

Returns filtered events and anime premieres (excludes `DROPPED` / `COMPLETED`).

**Auth:** 🔒 Required

**Response `200 OK`:**

```json
[
  {
    "id": 5,
    "type": "EVENT",
    "title": "Otaku Meetup Valencia",
    "description": "Monthly meetup for anime fans",
    "date": "2026-04-10",
    "hora": "18:30",
    "image": "https://res.cloudinary.com/.../event.jpg",
    "theme": "social",
    "location": "Central Park, Valencia"
  },
  {
    "id": 1001,
    "type": "ANIME",
    "title": "One Piece - Ep. 1120",
    "description": "New weekly episode",
    "date": "2026-02-22",
    "hora": "11:00",
    "image": "https://cdn.myanimelist.net/.../onepiece.jpg",
    "theme": "anime",
    "location": null
  }
]
```

---

## 👥 Follow System

Base path: `/api/users`

### `POST /api/users/follow` — Follow / Unfollow

Toggle system: if you already follow the user, it unfollows them, and vice versa.

**Auth:** 🔒 Required

**Request Body:**

```json
{
  "followedId": 12
}
```

**Response `200 OK`** (now you follow them):

```json
{
  "isFollowing": true,
  "message": "You are now following this user"
}
```

**Response `200 OK`** (unfollowed):

```json
{
  "isFollowing": false,
  "message": "You have unfollowed this user"
}
```

**Error `400 Bad Request`** (cannot follow yourself):

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "You cannot follow yourself"
}
```

---

### `GET /api/users/me/followers` — My Followers

Lists the users who follow you.

**Auth:** 🔒 Required

**Response `200 OK`:**

```json
[
  {
    "id": 12,
    "username": "Goku2026",
    "avatar": "https://res.cloudinary.com/.../avatar.jpg"
  },
  {
    "id": 5,
    "username": "Admin",
    "avatar": "https://res.cloudinary.com/.../avatar.jpg"
  }
]
```

---

### `GET /api/users/me/following` — Users I Follow

Lists the users you are following.

**Auth:** 🔒 Required

**Response `200 OK`:**

```json
[
  {
    "id": 3,
    "username": "NarutoFan",
    "avatar": "https://res.cloudinary.com/.../avatar.jpg"
  }
]
```

---

### `GET /api/users/{userId}/followers` — User's Followers

Lists the followers of any user by their ID.

**Auth:** Not required

**Example:** `GET /api/users/12/followers`

**Response `200 OK`:**

```json
[
  {
    "id": 1,
    "username": "Kirito99",
    "avatar": "https://res.cloudinary.com/.../avatar.jpg"
  }
]
```

---

### `GET /api/users/{userId}/following` — User's Followed

Lists the users followed by a specific user.

**Auth:** Not required

**Example:** `GET /api/users/12/following`

**Response `200 OK`:**

```json
[
  {
    "id": 7,
    "username": "SakuraHaruno",
    "avatar": "https://res.cloudinary.com/.../avatar.jpg"
  }
]
```

---

## 🏘️ Communities

Base path: `/api/communities`

### `GET /api/communities` — List Communities

Returns all communities with optional filters. Each result includes `isJoined` and `isOwner` flags.

**Auth:** Optional (enriches with flags for the logged-in user)

**Query Params:**

| Param       | Type     | Description                                     |
| ----------- | -------- | ----------------------------------------------- |
| `name`      | `String` | Filters by name (partial)                       |
| `memberId`  | `Long`   | Filters communities where this user is a member |
| `creatorId` | `Long`   | Filters communities created by this user        |

**Example:** `GET /api/communities?name=naruto`

**Response `200 OK`:**

```json
[
  {
    "id": 1,
    "name": "Naruto Fans",
    "description": "Community for Naruto lovers",
    "imageUrl": "https://res.cloudinary.com/.../naruto.jpg",
    "memberCount": 128,
    "isJoined": true,
    "isOwner": false
  }
]
```

---

### `GET /api/communities/{id}` — Community Details

Returns the complete information of a specific community.

**Auth:** Optional

**Example:** `GET /api/communities/1`

**Response `200 OK`:**

```json
{
  "id": 1,
  "name": "Naruto Fans",
  "description": "Community for Naruto lovers",
  "imageUrl": "https://res.cloudinary.com/.../naruto.jpg",
  "memberCount": 128,
  "isJoined": true,
  "isOwner": false,
  "creator": {
    "id": 5,
    "username": "Admin"
  }
}
```

---

### `POST /api/communities` — Create Community

Creates a new community and assigns the authenticated user as the owner.

**Auth:** 🔒 Required

**Request Body:**

```json
{
  "name": "Attack on Titan Club",
  "description": "For Shingeki no Kyojin fans",
  "imageUrl": "https://res.cloudinary.com/.../aot.jpg",
  "malId": 16498
}
```

**Response `201 Created`:**

```json
{
  "message": "Community created successfully",
  "id": 15
}
```

---

### `PUT /api/communities/{id}` — Update Community

Updates a community's information. Only the creator can do this.

**Auth:** 🔒 Required (Owner only)

**Example:** `PUT /api/communities/15`

**Request Body:**

```json
{
  "name": "AoT Ultimate Club",
  "description": "Updated description",
  "imageUrl": "https://res.cloudinary.com/.../aot-v2.jpg"
}
```

**Response `200 OK`:**

```json
{
  "id": 15,
  "name": "AoT Ultimate Club",
  "description": "Updated description",
  "imageUrl": "https://res.cloudinary.com/.../aot-v2.jpg"
}
```

---

### `POST /api/communities/{id}/join` — Join Community

Registers the authenticated user as a member of the community.

**Auth:** 🔒 Required

**Example:** `POST /api/communities/1/join`

**Response `200 OK`:**

```json
{
  "message": "Successfully joined the community"
}
```

---

### `DELETE /api/communities/{id}/leave` — Leave Community

Removes the member relationship and clears the agenda for that anime.

**Auth:** 🔒 Required

**Example:** `DELETE /api/communities/1/leave`

**Response `200 OK`:**

```json
{
  "message": "Successfully left the community"
}
```

---

### `DELETE /api/communities/{id}` — Delete Community

Permanently deletes a community. Only the creator can do this.

**Auth:** 🔒 Required (Owner only)

**Example:** `DELETE /api/communities/15`

**Response `200 OK`:**

```json
{
  "message": "Community deleted successfully"
}
```

---

## 📅 Events

Base path: `/api/events`

### `GET /api/events` — Search Events

Advanced search with optional filters. Supports **Calendar** mode (with `month` + `year`) and standard **Search** mode.

**Auth:** Optional

**Query Params:**

| Param       | Type        | Description                         |
| ----------- | ----------- | ----------------------------------- |
| `month`     | `Integer`   | Month for calendar mode (1-12)      |
| `year`      | `Integer`   | Year for calendar mode              |
| `title`     | `String`    | Search by title                     |
| `authorId`  | `Long`      | Filter by creator                   |
| `eventDate` | `LocalDate` | Filter by exact date (`2026-04-10`) |
| `category`  | `String`    | Filter by category                  |
| `lat`       | `Double`    | Latitude for geo search             |
| `lng`       | `Double`    | Longitude for geo search            |
| `radius`    | `Double`    | Radius in km                        |

#### Calendar Mode

**Example:** `GET /api/events?month=4&year=2026`

**Response `200 OK`:**

```json
[
  {
    "id": 11,
    "titulo": "Otaku Meetup Valencia",
    "image": "https://res.cloudinary.com/.../event.jpg",
    "categoria": "Social",
    "location_name": "Central Park",
    "event_date": "2026-04-10T18:30:00",
    "author_id": 12,
    "author_name": "Goku2026",
    "isJoined": false,
    "isOwner": true
  }
]
```

#### Search Mode

**Example:** `GET /api/events?title=anime&category=Social`

**Response `200 OK`:**

```json
[
  {
    "id": 11,
    "title": "Otaku Meetup Valencia",
    "description": "Monthly meetup",
    "imageUrl": "https://res.cloudinary.com/.../event.jpg",
    "category": "Social",
    "locationName": "Central Park",
    "eventDate": "2026-04-10T18:30:00",
    "author": {
      "id": 12,
      "username": "Goku2026"
    },
    "isJoined": false,
    "isOwner": true
  }
]
```

---

### `GET /api/events/upcoming` — Upcoming Events

Returns the closest future events.

**Auth:** Optional

**Response `200 OK`:**

```json
[
  {
    "id": 11,
    "title": "Otaku Meetup Valencia",
    "eventDate": "2026-04-10T18:30:00",
    "locationName": "Central Park",
    "category": "Social",
    "isJoined": false,
    "isOwner": true
  }
]
```

---

### `GET /api/events/{id}` — Event Details

Returns full information for a specific event.

**Auth:** Optional

**Example:** `GET /api/events/11`

**Response `200 OK`:**

```json
{
  "id": 11,
  "title": "Otaku Meetup Valencia",
  "description": "Monthly anime fan meetup in Valencia",
  "imageUrl": "https://res.cloudinary.com/.../event.jpg",
  "category": "Social",
  "eventDate": "2026-04-10T18:30:00",
  "locationName": "Central Park",
  "latitude": 39.4699,
  "longitude": -0.3763,
  "attendeesCount": 25,
  "isJoined": true,
  "isOwner": false,
  "author": {
    "id": 12,
    "username": "Goku2026",
    "avatar": "https://res.cloudinary.com/.../avatar.jpg"
  }
}
```

---

### `POST /api/events/attend` — Attend Event

Registers the user's attendance for the event.

**Auth:** 🔒 Required

**Request Body:**

```json
{
  "eventId": 11
}
```

**Response `200 OK`:**

```json
{
  "message": "You have joined the event!"
}
```

---

### `POST /api/events/unattend` — Cancel Attendance

Cancels the user's attendance for the event.

**Auth:** 🔒 Required

**Request Body:**

```json
{
  "eventId": 11
}
```

**Response `200 OK`:**

```json
{
  "message": "Assistance cancelled successfully"
}
```

---

## 🛠️ Posts & Publications

Base path: `/api/posts`

### `POST /api/posts` — Create Post (Forum)

Creates a `FORUM` type post in a community.

**Auth:** 🔒 Required

**Request Body:**

```json
{
  "title": "Epic debate",
  "description": "What did you think of the latest chapter?",
  "type": "FORUM",
  "imageUrl": "https://res.cloudinary.com/.../debate.jpg",
  "category": "Discussion",
  "community": {
    "id": 1
  }
}
```

**Response `201 Created`:**

```json
{
  "message": "Post created successfully",
  "id": 25,
  "type": "FORUM"
}
```

---

### `POST /api/posts/event` — Create Independent Event

Creates an event without associating it to a community.

**Auth:** 🔒 Required

**Request Body:**

```json
{
  "title": "Anime Expo Madrid 2026",
  "description": "The biggest otaku event of the year",
  "type": "EVENT",
  "imageUrl": "https://res.cloudinary.com/.../expo.jpg",
  "category": "Convention",
  "eventDate": "2026-06-15T10:00:00",
  "locationName": "IFEMA Madrid",
  "latitude": 40.4655,
  "longitude": -3.6163
}
```

**Response `201 Created`:**

```json
{
  "message": "Independent event created successfully",
  "id": 30,
  "type": "EVENT"
}
```

---

### `GET /api/posts/{id}` — Post Details

Returns complete details of a specific post, including observer user metadata.

**Auth:** Optional (if token sent, includes `isLiked`, `isOwner`)

**Example:** `GET /api/posts/15`

**Response `200 OK`:**

```json
{
  "id": 15,
  "title": "My first post",
  "description": "Hello Otaku world",
  "imageUrl": "https://res.cloudinary.com/.../post.jpg",
  "type": "FORUM",
  "category": "General",
  "createdAt": "2026-02-18T14:30:00",
  "likesCount": 5,
  "commentsCount": 2,
  "isLiked": true,
  "isOwner": false,
  "author": {
    "id": 2,
    "username": "Kirito99",
    "avatar": "https://res.cloudinary.com/.../avatar.jpg"
  }
}
```

---

### `PUT /api/posts/{id}` — Update Post/Event

Updates an existing post or event. Only the author can do this.

**Auth:** 🔒 Required (Author only)

**Example:** `PUT /api/posts/15`

**Request Body:**

```json
{
  "title": "Corrected title",
  "description": "Updated description with more info"
}
```

**Response `200 OK`:**

```json
{
  "id": 15,
  "title": "Corrected title",
  "description": "Updated description with more info",
  "type": "FORUM",
  "imageUrl": "https://res.cloudinary.com/.../post.jpg"
}
```

**Error `403 Forbidden`** (if you aren't the author):

```json
{
  "status": 403,
  "error": "Forbidden",
  "message": "You do not have permission to edit this post"
}
```

---

### `DELETE /api/posts/{id}` — Delete Post

Permanently deletes a post. Only the author can do this.

**Auth:** 🔒 Required (Author only)

**Example:** `DELETE /api/posts/15`

**Response `200 OK`:**

```json
{
  "message": "Post deleted successfully"
}
```

---

### `GET /api/posts/community/{communityId}` — Community Wall (Paginated)

Fetches posts from a community, paginated by 10 posts per page.

**Auth:** Not required

**Query Params:**

| Param  | Type  | Default | Description             |
| ------ | ----- | ------- | ----------------------- |
| `page` | `int` | `0`     | Page number (0-indexed) |

**Example:** `GET /api/posts/community/1?page=0`

**Response `200 OK`:**

```json
{
  "content": [
    {
      "id": 15,
      "title": "Epic debate",
      "description": "What did you think?",
      "author": {
        "id": 2,
        "username": "Kirito99",
        "avatar": "https://res.cloudinary.com/.../avatar.jpg"
      },
      "likesCount": 5,
      "createdAt": "2026-02-18T14:30:00"
    }
  ],
  "hasNext": true,
  "nextPageUrl": "/api/posts/community/1?page=1",
  "totalPages": 5
}
```

---

### `GET /api/posts/feed` — Home Feed ("For You") (Paginated)

Returns a customized feed: prioritizes `FORUM` posts from followed communities.

**Auth:** Optional (better experience when authenticated)

**Query Params:**

| Param  | Type  | Default | Description             |
| ------ | ----- | ------- | ----------------------- |
| `page` | `int` | `0`     | Page number (0-indexed) |

**Example:** `GET /api/posts/feed?page=0`

**Response `200 OK`:**

```json
{
  "content": [
    {
      "id": 25,
      "title": "New AoT opening",
      "description": "It's amazing!",
      "type": "FORUM",
      "author": {
        "id": 5,
        "username": "Admin",
        "avatar": "https://res.cloudinary.com/.../avatar.jpg"
      },
      "likesCount": 42,
      "commentsCount": 8,
      "createdAt": "2026-02-19T09:00:00"
    }
  ],
  "hasNext": true,
  "totalPages": 10
}
```

---

### `GET /api/posts` — General Search

Search for posts and events with optional filters.

**Auth:** Not required

**Query Params:**

| Param      | Type     | Description               |
| ---------- | -------- | ------------------------- |
| `type`     | `String` | Type: `FORUM` or `EVENT`  |
| `userId`   | `Long`   | Filter by author          |
| `title`    | `String` | Search by title           |
| `date`     | `String` | Event date (`2026-04-10`) |
| `category` | `String` | Filter by category        |
| `lat`      | `Double` | Latitude                  |
| `lng`      | `Double` | Longitude                 |
| `radius`   | `Double` | Radius in km              |

**Example:** `GET /api/posts?type=EVENT&category=Social`

**Response `200 OK`:**

```json
[
  {
    "id": 11,
    "title": "Otaku Meetup Valencia",
    "description": "Monthly meetup",
    "type": "EVENT",
    "category": "Social",
    "eventDate": "2026-04-10T18:30:00",
    "locationName": "Central Park",
    "latitude": 39.4699,
    "longitude": -0.3763
  }
]
```

---

## 💬 Comments

Base path: `/api/posts`

### `POST /api/posts/comments` — Add Comment

Adds a comment to a publication.

**Auth:** 🔒 Required

**Request Body:**

```json
{
  "postId": 15,
  "content": "Great post! Totally agree with your review."
}
```

**Response `201 Created`:**

```json
{
  "id": 101,
  "content": "Great post! Totally agree with your review.",
  "postId": 15,
  "createdAt": "2026-02-22T15:45:00",
  "author": {
    "id": 1,
    "username": "Kirito99"
  }
}
```

**Error `400 Bad Request`** (empty fields):

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Fields 'postId' and 'content' are required"
}
```

**Error `404 Not Found`** (post doesn't exist):

```json
{
  "status": 404,
  "error": "Not Found",
  "message": "The post you are trying to comment on does not exist"
}
```

---

### `GET /api/posts/{postId}/comments` — Get Comments

Lists all comments of a specific post, from the most recent to oldest.

**Auth:** Not required

**Example:** `GET /api/posts/15/comments`

**Response `200 OK`:**

```json
[
  {
    "id": 101,
    "content": "Great post!",
    "authorId": 1,
    "authorName": "Kirito99",
    "authorAvatar": "https://res.cloudinary.com/.../avatar.jpg",
    "createdAt": "2026-02-22T15:45:00"
  },
  {
    "id": 100,
    "content": "Interesting perspective",
    "authorId": 3,
    "authorName": "NarutoFan",
    "authorAvatar": "https://res.cloudinary.com/.../avatar2.jpg",
    "createdAt": "2026-02-22T14:20:00"
  }
]
```

---

## ❤️ Likes System

### `POST /api/posts/like` — Toggle Like

Adds or removes a like on a post (toggle system).

**Auth:** 🔒 Required

**Request Body:**

```json
{
  "postId": 15
}
```

**Response `200 OK`** (like added):

```json
{
  "liked": true,
  "message": "Like added"
}
```

**Response `200 OK`** (like removed):

```json
{
  "liked": false,
  "message": "Like removed"
}
```

---

### `GET /api/posts/liked` — My Likes (Paginated)

Returns all posts the user has liked. Ideal for the "Favorites" section.

**Auth:** 🔒 Required

**Query Params:**

| Param  | Type  | Default | Description             |
| ------ | ----- | ------- | ----------------------- |
| `page` | `int` | `0`     | Page number (0-indexed) |

**Example:** `GET /api/posts/liked?page=0`

**Response `200 OK`:**

```json
{
  "content": [
    {
      "id": 15,
      "title": "My first post",
      "likesCount": 5,
      "isLiked": true,
      "author": {
        "username": "Kirito99",
        "avatar": "https://res.cloudinary.com/.../avatar.jpg"
      }
    },
    {
      "id": 22,
      "title": "Anime Expo Event",
      "likesCount": 12,
      "isLiked": true,
      "author": {
        "username": "Admin",
        "avatar": "https://res.cloudinary.com/.../avatar.jpg"
      }
    }
  ],
  "hasNext": false,
  "totalPages": 1
}
```

---

## 📺 Anime (Jikan Sync)

Base path: `/api/anime`

### `GET /api/anime/search` — Search Anime

Proxy towards Jikan API v4. Searches series by name.

**Auth:** Not required

**Query Params:**

| Param   | Type     | Description            |
| ------- | -------- | ---------------------- |
| `query` | `String` | Search term (required) |

**Example:** `GET /api/anime/search?query=naruto`

**Response `200 OK`:**

```json
[
  {
    "malId": 20,
    "title": "Naruto",
    "imageUrl": "https://cdn.myanimelist.net/.../naruto.jpg",
    "status": "Finished Airing",
    "episodes": 220,
    "startDate": "2002-10-03",
    "endDate": "2007-02-08",
    "synopsis": "Moments prior to Naruto Uzumaki's birth...",
    "score": 8.0,
    "nextEpisodeDate": null
  },
  {
    "malId": 1735,
    "title": "Naruto: Shippuuden",
    "imageUrl": "https://cdn.myanimelist.net/.../shippuuden.jpg",
    "status": "Finished Airing",
    "episodes": 500,
    "startDate": "2007-02-15",
    "endDate": "2017-03-23",
    "synopsis": "It has been two and a half years since...",
    "score": 8.27,
    "nextEpisodeDate": null
  }
]
```

---

### `GET /api/anime/{id}` — Anime Details

Obtains detailed info for an anime by its MAL ID.

**Auth:** Not required

**Example:** `GET /api/anime/5114`

**Response `200 OK`:**

```json
{
  "malId": 5114,
  "title": "Fullmetal Alchemist: Brotherhood",
  "imageUrl": "https://cdn.myanimelist.net/.../fmab.jpg",
  "status": "Finished Airing",
  "episodes": 64,
  "startDate": "2009-04-05",
  "endDate": "2010-07-04",
  "synopsis": "After a horrific alchemy experiment goes wrong...",
  "score": 9.1,
  "nextEpisodeDate": null
}
```

---

### `POST /api/anime/track` — Track Anime

Saves or updates the tracking state of an anime in the user's personal list.

**Auth:** 🔒 Required

**Request Body:**

```json
{
  "malId": 5114,
  "status": "WATCHING"
}
```

**Valid states:** `WATCHING`, `COMPLETED`, `ON_HOLD`, `DROPPED`, `PLAN_TO_WATCH`

**Response `200 OK`:**

```json
{
  "id": 1,
  "malId": 5114,
  "title": "Fullmetal Alchemist: Brotherhood",
  "imageUrl": "https://cdn.myanimelist.net/.../fmab.jpg",
  "status": "WATCHING",
  "updatedAt": "2026-02-20T15:30:00"
}
```

---

### `GET /api/anime/list/{userId}` — User's Anime List

Returns the personal anime list for a user.

**Auth:** Not required

**Example:** `GET /api/anime/list/1`

**Response `200 OK`:**

```json
[
  {
    "id": 1,
    "malId": 5114,
    "title": "Fullmetal Alchemist: Brotherhood",
    "imageUrl": "https://cdn.myanimelist.net/.../fmab.jpg",
    "status": "WATCHING",
    "updatedAt": "2026-02-20T15:30:00"
  },
  {
    "id": 2,
    "malId": 20,
    "title": "Naruto",
    "imageUrl": "https://cdn.myanimelist.net/.../naruto.jpg",
    "status": "COMPLETED",
    "updatedAt": "2026-02-18T10:00:00"
  }
]
```

---

## 👤 User Profile

Base path: `/api/profile`

> **Note:** If `{userId}` is not provided, the API uses the authenticated user's JWT. The `isOwner`/`isJoined` flags reflect the relation of the `targetId` with each resource.

### `GET /api/profile/events` / `GET /api/profile/events/{userId}` — User's Events

Lists the events created or joined by the user.

**Auth:** 🔒 Required (without `userId`) · Public (with `userId`)

**Example 1 — My profile:** `GET /api/profile/events`
**Example 2 — Other's profile:** `GET /api/profile/events/12`

**Response `200 OK`:**

```json
[
  {
    "id": 11,
    "title": "Otaku Meetup Valencia",
    "description": "Monthly meetup",
    "type": "EVENT",
    "eventDate": "2026-04-10T18:30:00",
    "locationName": "Central Park",
    "isOwner": true,
    "isJoined": true,
    "author": {
      "id": 12,
      "username": "Goku2026",
      "avatar": "https://res.cloudinary.com/.../avatar.jpg"
    }
  }
]
```

---

### `GET /api/profile/communities` / `GET /api/profile/communities/{userId}` — User's Communities

Lists the communities created by or joined by the user.

**Auth:** 🔒 Required (without `userId`) · Public (with `userId`)

**Example:** `GET /api/profile/communities/12`

**Response `200 OK`:**

```json
[
  {
    "id": 1,
    "name": "Naruto Fans",
    "description": "Community for Naruto lovers",
    "imageUrl": "https://res.cloudinary.com/.../naruto.jpg",
    "memberCount": 128,
    "isOwner": false,
    "isJoined": true
  }
]
```

---

### `GET /api/profile/posts` / `GET /api/profile/posts/{userId}` — User's Posts (Paginated)

Lists all publications from a user's wall, paginated.

**Auth:** 🔒 Required (without `userId`) · Public (with `userId`)

**Query Params:**

| Param  | Type  | Default | Description             |
| ------ | ----- | ------- | ----------------------- |
| `page` | `int` | `0`     | Page number (0-indexed) |

**Example:** `GET /api/profile/posts/12?page=0`

**Response `200 OK`:**

```json
{
  "content": [
    {
      "id": 25,
      "title": "My AoT review",
      "description": "Complete breakdown of the final season",
      "type": "FORUM",
      "category": "Reviews",
      "createdAt": "2026-02-18T14:30:00",
      "likesCount": 15,
      "isOwner": true,
      "isJoined": false,
      "author": {
        "id": 12,
        "username": "Goku2026",
        "avatar": "https://res.cloudinary.com/.../avatar.jpg"
      }
    }
  ],
  "hasNext": false,
  "totalPages": 1
}
```

---

## ⚙️ Environment Variables

Mandatory configuration in `application.properties`:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/nexootaku
spring.datasource.username=root
spring.datasource.password=your_password

# Cloudinary (image upload)
cloudinary.cloud_name=your_name
cloudinary.api_key=your_key
cloudinary.api_secret=your_secret

# JWT (minimum 32 characters)
jwt.secret=your_minimum_32_character_secret_key
```

---

## 🗂️ Endpoints Summary

| Method   | Endpoint                             | Auth  | Description                |
| -------- | ------------------------------------ | ----- | -------------------------- |
| `POST`   | `/api/users/register`                | ❌    | User registration          |
| `POST`   | `/api/users/verify`                  | ❌    | Verify email code          |
| `POST`   | `/api/users/login`                   | ❌    | Login (returns JWT)        |
| `GET`    | `/api/users/me`                      | 🔒    | My data                    |
| `PUT`    | `/api/users/me`                      | 🔒    | Edit profile               |
| `DELETE` | `/api/users/me`                      | 🔒    | Delete account             |
| `GET`    | `/api/users/{id}`                    | ❌    | Public profile             |
| `GET`    | `/api/users/me/agenda`               | 🔒    | My agenda                  |
| `POST`   | `/api/users/follow`                  | 🔒    | Follow/Unfollow user       |
| `GET`    | `/api/users/me/followers`            | 🔒    | My followers               |
| `GET`    | `/api/users/me/following`            | 🔒    | Users I follow             |
| `GET`    | `/api/users/{id}/followers`          | ❌    | User's followers           |
| `GET`    | `/api/users/{id}/following`          | ❌    | Users a user follows       |
| `GET`    | `/api/communities`                   | ❌    | List communities           |
| `GET`    | `/api/communities/{id}`              | ❌    | Community details          |
| `POST`   | `/api/communities`                   | 🔒    | Create community           |
| `PUT`    | `/api/communities/{id}`              | 🔒    | Update community           |
| `POST`   | `/api/communities/{id}/join`         | 🔒    | Join community             |
| `DELETE` | `/api/communities/{id}/leave`        | 🔒    | Leave community            |
| `DELETE` | `/api/communities/{id}`              | 🔒    | Delete community           |
| `GET`    | `/api/events`                        | ❌    | Search events              |
| `GET`    | `/api/events/upcoming`               | ❌    | Upcoming events            |
| `GET`    | `/api/events/{id}`                   | ❌    | Event details              |
| `POST`   | `/api/events/attend`                 | 🔒    | Attend event               |
| `POST`   | `/api/events/unattend`               | 🔒    | Cancel attendance          |
| `POST`   | `/api/posts`                         | 🔒    | Create post                |
| `POST`   | `/api/posts/event`                   | 🔒    | Create independent event   |
| `GET`    | `/api/posts/{id}`                    | ❌    | Post details               |
| `PUT`    | `/api/posts/{id}`                    | 🔒    | Update post                |
| `DELETE` | `/api/posts/{id}`                    | 🔒    | Delete post                |
| `GET`    | `/api/posts/community/{id}`          | ❌    | Community wall (paginated) |
| `GET`    | `/api/posts/feed`                    | ❌    | Home Feed (paginated)      |
| `GET`    | `/api/posts`                         | ❌    | General search             |
| `POST`   | `/api/posts/comments`                | 🔒    | Add comment                |
| `GET`    | `/api/posts/{id}/comments`           | ❌    | List comments for a post   |
| `POST`   | `/api/posts/like`                    | 🔒    | Toggle like                |
| `GET`    | `/api/posts/liked`                   | 🔒    | My likes (paginated)       |
| `GET`    | `/api/anime/search`                  | ❌    | Search anime               |
| `GET`    | `/api/anime/{id}`                    | ❌    | Anime details              |
| `POST`   | `/api/anime/track`                   | 🔒    | Track anime                |
| `GET`    | `/api/anime/list/{userId}`           | ❌    | User's anime list          |
| `GET`    | `/api/profile/events/{userId}?`      | ❌/🔒 | User's events              |
| `GET`    | `/api/profile/communities/{userId}?` | ❌/🔒 | User's communities         |
| `GET`    | `/api/profile/posts/{userId}?`       | ❌/🔒 | User's posts (paginated)   |

> **Legend:** 🔒 = Requires `Authorization: Bearer <token>` · ❌ = Public

---

**Made with 💜 by the NexoOtaku Team**
