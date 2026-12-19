# CarList

A full-stack car marketplace for Kenya, where sellers post vehicles with photos and buyers browse, search and filter listings, then contact sellers by phone or WhatsApp.

Built with **Django REST Framework** and **React**.

> **Live demo:** _add link after deployment_
> **Screenshots:** _add 3-4 images here (home grid with filters, listing detail, sell form, seller dashboard)_

---

## Features

**Accounts**
- Register, log in, log out with email and password
- Session-based authentication with CSRF protection
- Two roles: buyers (browse) and sellers (post)

**Listings**
- Sellers create listings with make, model, year, mileage, fuel, transmission, body type, condition, county, town, price and description
- Upload up to 10 photos per listing (5 MB each), with a cover photo and previews
- Drafts are saved if publishing fails part-way, and retrying resumes the same draft
- Listing lifecycle: draft, active, sold, expired
- A listing needs at least one photo before it can be published

**Seller dashboard**
- "My listings" page showing all of a seller's listings with status badges
- Edit listings, add or remove photos, mark as sold, relist, delete

**Browse and search**
- Filters: make, model, price range, year range, max mileage, county, fuel, transmission, body type, condition
- Keyword search across title, description, make, model and location
- Sorting by newest, price, year and mileage
- Pagination
- All search state lives in the URL, so searches can be bookmarked and shared, and the back button works

**Contact**
- One-tap Call and WhatsApp buttons (Kenyan phone numbers are converted to international format)

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Backend | Python, Django, Django REST Framework |
| Filtering | django-filter, DRF SearchFilter and OrderingFilter |
| Database | SQLite (development), PostgreSQL planned for production |
| Auth | Django session authentication, CSRF, `django-cors-headers` |
| Images | Pillow, local file storage (cloud storage planned for production) |
| Frontend | React, Vite, React Router |
| State | React Context for auth, URL query parameters for search state |

---

## Project structure

```
carlist_project/
├── backend/
│   ├── config/          # Django project settings and root URLs
│   ├── accounts/        # Custom user model (email login), auth endpoints
│   ├── listings/        # Make, CarModel, Listing, ListingImage, API, filters, permissions
│   ├── manage.py
│   └── requirements.txt
└── frontend/
    └── my-app/
        └── src/
            ├── api.js              # fetch wrapper: cookies, CSRF, error formatting
            ├── AuthContext.jsx     # logged-in user state
            ├── components/         # ListingCard, ListingForm, ImageUploader,
            │                       # FilterSidebar, Pagination, ProtectedRoute
            └── pages/              # Home, ListingDetail, CreateListing, EditListing,
                                    # MyListings, Login, Register
```

---

## Getting started

### Prerequisites
- Python 3.11 or newer
- Node.js 18 or newer

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser  # log in with an email address
python manage.py runserver
```

The API runs at `http://localhost:8000`.

### 2. Add some data

Open `http://localhost:8000/admin/` and add a few **Makes** (e.g. Toyota, Subaru) and their **Car models** (e.g. Prado, Forester). Listing forms use these for the make and model dropdowns.

### 3. Frontend

In a second terminal:

```bash
cd frontend/my-app
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

### 4. Try it

1. Register an account with the **seller** role
2. Click **Sell a car**, fill in the form, add photos, and publish
3. Browse the home page, filter, and open the listing
4. Use **My listings** to edit, mark as sold, or delete

---

## API overview

All endpoints are under `/api/`.

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/auth/csrf/` | Sets the CSRF cookie (called on app load) |
| POST | `/auth/register/` | Create an account |
| POST | `/auth/login/` | Log in (sets session cookie) |
| POST | `/auth/logout/` | Log out |
| GET | `/auth/me/` | Current user |

### Listings

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/listings/` | Public | Active listings, paginated, filterable |
| POST | `/listings/` | Seller | Create a listing (starts as draft) |
| GET | `/listings/{id}/` | Public (active) / owner (any status) | Listing detail |
| PATCH | `/listings/{id}/` | Owner | Update fields or status |
| DELETE | `/listings/{id}/` | Owner | Delete a listing |
| GET | `/listings/mine/` | Logged in | All of the user's listings, including drafts |
| POST | `/listings/{id}/images/` | Owner | Upload a photo (multipart form) |
| DELETE | `/listings/{id}/images/{image_id}/` | Owner | Remove a photo |
| GET | `/makes/` | Public | Makes with nested models |

### Query parameters for `GET /listings/`

`search`, `make`, `car_model`, `min_price`, `max_price`, `min_year`, `max_year`, `max_mileage`, `county`, `fuel`, `transmission`, `body_type`, `condition`, `ordering` (`created_at`, `price`, `year`, `mileage_km`, prefix `-` for descending), `page`

Example: `/api/listings/?make=1&min_price=1000000&max_price=5000000&fuel=diesel&ordering=price&page=2`

---

## Design decisions

- **Session authentication over JWT.** Django's built-in sessions with httpOnly cookies avoid storing tokens in `localStorage`, where an XSS bug could expose them. CSRF protection is enforced on all state-changing requests.
- **Separate `Make` and `CarModel` tables** instead of free text. This keeps data clean ("Toyota" is never also "toyota"), and makes dependent dropdowns and reliable filtering possible.
- **Permissions enforced on the server.** Only sellers can create listings, and only owners can edit or delete them. The React UI hides buttons for convenience, but Django is the real gatekeeper. Non-owners also cannot see other users' drafts (they get a 404).
- **Price stored as an integer** (KES has no practical need for decimals), which avoids floating-point rounding issues.
- **The URL is the source of truth for search.** Filters, sorting, search text and page number live in query parameters, which makes searches shareable and the back button behave correctly.
- **A stable sort tie-breaker.** Results are always ordered by `-id` as a last key, so pagination never shows duplicates or skips items when many listings share a price or date.
- **Database indexes** on the fields used by common filters (status, price, year, make and model, newest first).
- **Model and make consistency validated** in both the model and the serializer, because `Model.clean()` does not run on API saves.

---

## Known limitations

- Search uses simple case-insensitive matching. It does not rank by relevance or tolerate typos.
- Images are stored locally and are not resized or compressed.
- Settings such as `DEBUG`, the secret key, and allowed origins are not yet loaded from environment variables.
- There are no automated tests yet.
- The single-page React app is not optimised for search engines.
- The stylesheet is intentionally minimal.

## Roadmap

- [ ] Automated tests for auth, permissions, and filters, plus CI
- [ ] Environment-based settings, PostgreSQL, and Docker
- [ ] Image resizing and thumbnails, with cloud storage (S3 or Cloudinary)
- [ ] Deployment with HTTPS, and cross-domain cookie and CORS configuration
- [ ] SEO: per-listing page titles and meta tags, sitemap, prerendering
- [ ] Favorites and saved searches
- [ ] Report-listing flow with admin moderation
- [ ] Automatic listing expiry (scheduled job)
- [ ] M-Pesa (Daraja API) payments for featured listings
- [ ] Better search (PostgreSQL full-text search or Meilisearch)

---



## Author

JAMES NG'ANG'A KAMAU
[GitHub](https://github.com/JAMEZCODEZ) · [LinkedIn](https://linkedin.com/in/your-profile) · jnk13576@gmail.com

## License

_Choose a license (for example MIT) or remove this section._