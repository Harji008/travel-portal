# travel-portal

A Next.js flight search portal built using the Amadeus API (test environment).  
This project demonstrates a modern flight search UI with real-time API integration (test data), clean UI, and deployment-ready setup.

---

## Features

- Search flights by origin, destination, departure date, return date, passengers, and currency
- Supports **one-way** and **round-trip** search
- Displays:
  - Airline logo
  - Departure & arrival times
  - Total duration
  - Number of stops
  - Price (USD)
- Pagination / “show more flights” behavior
- Call-to-book button:
  - Mobile: opens phone dialer
  - Desktop: shows call prompt
- Responsive and clean UI

---

## Tech Stack

- **Next.js** (App Router)
- **React**
- **TypeScript**
- **Tailwind CSS**
- **Amadeus Flight Offers API (test environment)**

---

## Project Structure (Important Files)

```text
app/
 ├── page.tsx            # Main UI (search + results)
 ├── layout.tsx          # App layout
 └── api/
     └── flights/
         └── route.ts    # Amadeus API integration

public/
 └── skyhero.jpeg        # Hero background image

.env.local               # Environment variables (NOT committed)