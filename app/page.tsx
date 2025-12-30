"use client";

import { useEffect, useState } from "react";

// ---------- helpers ----------

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

// Convert "PT8H23M" -> "8h 23m"
function formatDuration(isoDuration: string) {
  if (!isoDuration) return "";
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!match) return isoDuration;
  const hours = match[1] ? `${match[1]}h` : "";
  const mins = match[2] ? `${match[2]}m` : "";
  return [hours, mins].filter(Boolean).join(" ").trim();
}

// Airline logo from code (UA, F9, NK, etc)
function getAirlineLogoUrl(code: string) {
  const clean = (code || "").trim().toUpperCase();
  if (!clean) return "";
  // demo key – fine for development UI only
  return `https://content.airhex.com/content/logos/airlines_${clean}_50_50_s.png?md5apikey=demo`;
}

type FlightResult = {
  id: number;
  airline: string; // airline code, e.g. UA, F9
  from: string;
  to: string;
  departTime: string;
  arriveTime: string;
  duration: string; // PT8H23M etc.
  price: string;
  stops: string; // e.g. "1 stop(s)"
};

type RegionSettings = {
  country: string;
  currency: string;
  language: string;
};

export default function HomePage() {
  // search state
  const [from, setFrom] = useState("SFO");
  const [to, setTo] = useState("JFK");
  const [date, setDate] = useState(""); // departure
  const [returnDate, setReturnDate] = useState(""); // NEW: return
  const [passengers, setPassengers] = useState(1);
  const [tripType, setTripType] = useState<"round-trip" | "one-way">(
    "round-trip"
  ); // NEW: trip type

  // region / currency state (still used for currency label in cards)
  const [region, setRegion] = useState<RegionSettings>({
    country: "United States",
    currency: "USD - $",
    language: "English (United States)",
  });
  const [showRegionModal, setShowRegionModal] = useState(false);

  // results state
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<FlightResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState("");

  // how many results are currently visible
  const [visibleCount, setVisibleCount] = useState(10);

  // load saved region from localStorage (if any)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("regionSettings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setRegion(parsed);
      } catch {
        // ignore
      }
    }
  }, []);

  // save region when it changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("regionSettings", JSON.stringify(region));
  }, [region]);

  // handle call button
  const handleCallClick = () => {
    if (typeof window === "undefined") return;

    const phoneDisplay = "000 000 0000";
    const telLink = "tel:000 000 0000";

    const isMobile = /Mobi|Android/i.test(window.navigator.userAgent);

    if (isMobile) {
      window.location.href = telLink;
    } else {
      alert(`Please call this number from your phone: ${phoneDisplay}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    setHasSearched(true);
    setError("");
  
    try {
      // IMPORTANT: only send the params your API already expects
      const params = new URLSearchParams({
        from,
        to,
        date,
        passengers: String(passengers),
        currency: region.currency.split(" ")[0] || "USD",
      });
  
      const res = await fetch(`/api/flights?${params.toString()}`);
      if (!res.ok) throw new Error("Something went wrong while searching.");
  
      const data = await res.json();
      const flights: FlightResult[] = data.flights || [];
      setResults(flights);
  
      // show up to 10 initially (or fewer if there aren't that many)
      setVisibleCount(Math.min(10, flights.length || 0));
    } catch (err: any) {
      console.error(err);
      setError(
        err?.message || "Could not fetch flights. Please try again later."
      );
      setResults([]);
      setVisibleCount(0);
    } finally {
      setIsSearching(false);
    }
  };

  const visibleResults = results.slice(0, visibleCount);

  return (
    <main className="min-h-screen flex flex-col text-slate-900">
      {/* HEADER */}
      <header className="w-full bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Big company name */}
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Touch The Sky
          </h1>

          {/* Right-side nav */}
          <nav className="flex items-center gap-4 text-xs md:text-sm font-medium text-slate-700">
            <button className="px-3 py-1.5 rounded-full bg-slate-900 text-white">
              Flights
            </button>
            <button className="hidden md:inline opacity-50">
              Hotels (coming soon)
            </button>
            <button className="hidden md:inline opacity-50">
              Car rentals (coming soon)
            </button>
            {/* region button removed from header UI */}
          </nav>
        </div>
      </header>

      {/* HERO + SEARCH (new layout, same logic) */}
      <section className="relative text-white">
        {/* Background image */}
        <img
          src="/skyhero.jpeg"
          alt="Sunset sky above the clouds"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/35 to-black/10" />

        {/* Hero content + search card */}
        <div className="relative max-w-6xl mx-auto px-4 pt-16 pb-24">
          {/* Top row: slogan + call button */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.25em] text-white/90 mb-3">
                Flights · USA Focused
              </p>
              <h2 className="text-3xl md:text-5xl font-semibold leading-tight mb-3">
                Find Your Next <span className="font-bold">Sky.</span>
              </h2>
              <p className="text-sm md:text-base text-white/90">
                Discover the routes that fit your plans and budget, then book
                directly with the airline you trust.
              </p>
            </div>

            {/* Call button on the right */}
            <div className="w-full md:w-auto flex md:justify-end">
              <button
                type="button"
                onClick={handleCallClick}
                className="px-8 py-4 rounded-full bg-black text-white font-semibold
                           text-sm md:text-base shadow-xl hover:bg-gray-900
                           transition inline-flex items-center"
              >
                Call Us +1 (000) 000 0000
              </button>
            </div>
          </div>

          {/* Search card */}
          <div className="mt-10 bg-white rounded-2xl shadow-2xl border border-white/40 p-4 md:p-6 text-slate-900">
            <h2 className="text-base md:text-lg font-semibold mb-1 text-slate-800">
              Search flights
            </h2>
            <p className="text-[11px] text-slate-500 mb-4">
              Amadeus live data integration coming soon – for now, results are
              based on sample data.
            </p>

            {/* Trip type selector */}
            <div className="flex flex-wrap items-center gap-4 mb-4 text-xs md:text-sm">
              <div className="flex items-center gap-3">
                <span className="text-slate-600 font-medium">Trip</span>
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    className="h-3 w-3 text-primary"
                    checked={tripType === "round-trip"}
                    onChange={() => setTripType("round-trip")}
                  />
                  <span className="text-slate-700">Round-trip</span>
                </label>
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    className="h-3 w-3 text-primary"
                    checked={tripType === "one-way"}
                    onChange={() => {
                      setTripType("one-way");
                      setReturnDate("");
                    }}
                  />
                  <span className="text-slate-700">One-way</span>
                </label>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col md:flex-row md:flex-wrap md:items-end gap-4"
            >
              {/* From */}
              <div className="flex-1 min-w-[150px] flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-600">
                  From
                </label>
                <input
                  type="text"
                  placeholder="SFO"
                  value={from}
                  onChange={(e) => setFrom(e.target.value.toUpperCase())}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-slate-50"
                  required
                />
              </div>

              {/* To */}
              <div className="flex-1 min-w-[150px] flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-600">
                  To
                </label>
                <input
                  type="text"
                  placeholder="JFK"
                  value={to}
                  onChange={(e) => setTo(e.target.value.toUpperCase())}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-slate-50"
                  required
                />
              </div>

              {/* Departure date */}
              <div className="flex-1 min-w-[150px] flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-600">
                  Departure date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-slate-50"
                  required
                />
              </div>

              {/* Return date (only required for round-trip) */}
              <div className="flex-1 min-w-[150px] flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-600">
                  Return date
                </label>
                <input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-slate-50 disabled:bg-slate-100"
                  disabled={tripType === "one-way"}
                  required={tripType === "round-trip"}
                />
              </div>

              {/* Passengers */}
              <div className="flex-[0.7] min-w-[120px] flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-600">
                  Passengers
                </label>
                <input
                  type="number"
                  min={1}
                  value={passengers}
                  onChange={(e) => setPassengers(Number(e.target.value))}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-slate-50"
                />
              </div>

              {/* Button */}
              <div className="md:flex md:flex-none">
                <button
                  type="submit"
                  disabled={isSearching}
                  className="w-full md:w-auto md:px-6 md:py-2.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-[#4c4da0] text-sm font-semibold text-white shadow-md disabled:opacity-60 disabled:cursor-not-allowed transition flex-shrink-0"
                >
                  {isSearching ? "Searching…" : "Search flights"}
                </button>
              </div>
            </form>

            {/* status messages */}
            <div className="mt-3">
              {error && (
                <p className="text-xs text-red-500 text-center mb-2">{error}</p>
              )}
              {isSearching && (
                <p className="text-xs text-slate-500 text-center">
                  Looking for the best options…
                </p>
              )}
              {!isSearching && hasSearched && results.length === 0 && !error && (
                <p className="text-xs text-slate-500 text-center">
                  No flights from our test data yet. Once Amadeus is connected,
                  you’ll see live options here.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* RESULTS + TRENDING + FOOTER WRAPPER */}
      <section className="flex-1 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
          {/* RESULTS */}
          {results.length > 0 && (
            <section className="max-w-5xl mx-auto mt-4 mb-12">
              <h2 className="text-lg md:text-xl font-semibold text-slate-900 mb-3">
                Flight results
              </h2>

              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                {visibleResults.map((flight) => {
                  const logoUrl = getAirlineLogoUrl(flight.airline);
                  const niceDuration = formatDuration(flight.duration);

                  return (
                    <article
                      key={flight.id}
                      className="rounded-2xl bg-white shadow-md border border-slate-100 px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                    >
                      {/* Left: airline + stops/duration */}
                      <div className="flex items-center gap-3 md:min-w-[200px]">
                        <div className="h-12 w-12 rounded-md bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 flex-shrink-0">
                          {logoUrl ? (
                            <img
                              src={logoUrl}
                              alt={`${flight.airline} logo`}
                              className="h-10 w-10 object-contain"
                            />
                          ) : (
                            <span className="text-xs font-semibold text-slate-700">
                              {flight.airline}
                            </span>
                          )}
                        </div>
                        <div className="text-xs">
                          <div className="font-semibold text-slate-900">
                            {flight.stops} · {niceDuration || flight.duration}
                          </div>
                          <div className="text-slate-600 mt-0.5">
                            Airline code: {flight.airline}
                          </div>
                        </div>
                      </div>

                      {/* Middle: timeline with start/end time & airports */}
                      <div className="flex-1 flex items-center justify-center gap-8">
                        {/* departure */}
                        <div className="text-left">
                          <div className="text-lg font-semibold text-slate-900">
                            {formatTime(flight.departTime)}
                          </div>
                          <div className="text-xs text-slate-500">
                            {formatDate(flight.departTime)}
                          </div>
                          <div className="text-xs text-slate-700 mt-1">
                            {flight.from}
                          </div>
                        </div>

                        {/* timeline */}
                        <div className="flex flex-col items-center">
                          <div className="w-28 h-[1px] bg-slate-300 relative">
                            <div className="absolute left-1/2 -top-1 h-2 w-2 rounded-full bg-slate-500" />
                          </div>
                          <div className="mt-1 text-[11px] text-slate-500">
                            {niceDuration || flight.duration}
                          </div>
                        </div>

                        {/* arrival */}
                        <div className="text-right">
                          <div className="text-lg font-semibold text-slate-900">
                            {formatTime(flight.arriveTime)}
                          </div>
                          <div className="text-xs text-slate-500">
                            {formatDate(flight.arriveTime)}
                          </div>
                          <div className="text-xs text-slate-700 mt-1">
                            {flight.to}
                          </div>
                        </div>
                      </div>

                      {/* Right: price + button */}
                      <div className="flex flex-col items-end gap-1 min-w-[150px]">
                        <div className="text-[10px] uppercase tracking-wide text-slate-400">
                          From
                        </div>
                        <div className="text-lg md:text-xl font-bold text-indigo-700 leading-tight">
                          {flight.price}
                        </div>
                        <div className="text-[11px] text-slate-500 mb-1">
                          Prices shown in {region.currency}
                        </div>

                        <button
                          type="button"
                          onClick={handleCallClick}
                          className="inline-flex items-center justify-center gap-2 rounded-full
                              bg-indigo-600 px-5 py-2 text-xs md:text-sm font-semibold text-white
                               shadow-md hover:bg-indigo-700 hover:shadow-lg transition"
                        >
                          <span>BOOK</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Load more / no more message */}
              {results.length > visibleCount && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) =>
                        Math.min(prev + 10, results.length)
                      )
                    }
                    className="px-4 py-2 text-xs font-semibold rounded-full border border-slate-300 text-slate-700 hover:bg-slate-100"
                  >
                    Show more flights
                  </button>
                </div>
              )}

              {results.length > 0 && results.length <= visibleCount && (
                <p className="mt-4 text-center text-xs text-slate-500">
                  No more flights to show.
                </p>
              )}
            </section>
          )}

          {/* TRENDING DESTINATIONS */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base md:text-lg font-semibold">
                Trending destinations from the USA
              </h2>
              <p className="text-xs text-slate-500">
                Inspiration only – later this can come from live API data.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  title: "New York → Los Angeles",
                  tag: "Popular coast-to-coast route",
                  price: "From $220",
                },
                {
                  title: "San Francisco → New York",
                  tag: "Great for business trips",
                  price: "From $250",
                },
                {
                  title: "Chicago → Miami",
                  tag: "Winter sun getaway",
                  price: "From $180",
                },
                {
                  title: "Dallas → Seattle",
                  tag: "Scenic Pacific Northwest",
                  price: "From $210",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-indigo-700 text-white p-4 shadow-md"
                >
                  <p className="text-xs uppercase tracking-wide text-white/80 mb-1">
                    Trending route
                  </p>
                  <p className="text-sm font-semibold mb-1">{item.title}</p>
                  <p className="text-[11px] text-white/85 mb-3">{item.tag}</p>
                  <p className="text-xs font-semibold bg-white/15 inline-flex px-2 py-1 rounded-full">
                    {item.price}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* FOOTER */}
        <footer className="mt-10 border-t border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs text-slate-500">
            <div>
              <p className="font-semibold text-slate-700">
                TripLuum Air Services
              </p>
              <p>
                Planning-focused flight search portal. Built for US-based
                travelers with future Amadeus live data integration.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <a href="#" className="hover:text-slate-700">
                About
              </a>
              <a href="#" className="hover:text-slate-700">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-slate-700">
                Terms &amp; Conditions
              </a>
              <a href="#" className="hover:text-slate-700">
                Contact
              </a>
            </div>
            <p>
              © {new Date().getFullYear()} TripLuum Services &amp; Solutions.
            </p>
          </div>
        </footer>
      </section>

      {/* REGION MODAL (logic unchanged) */}
      {showRegionModal && (
        <RegionModal
          region={region}
          onClose={() => setShowRegionModal(false)}
          onSave={(newRegion) => {
            setRegion(newRegion);
            setShowRegionModal(false);
          }}
        />
      )}
    </main>
  );
}

// Region settings modal
function RegionModal({
  region,
  onClose,
  onSave,
}: {
  region: RegionSettings;
  onClose: () => void;
  onSave: (r: RegionSettings) => void;
}) {
  const [localRegion, setLocalRegion] = useState(region);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-5">
        <h2 className="text-base font-semibold mb-4">Regional settings</h2>

        <div className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Language
            </label>
            <select
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              value={localRegion.language}
              onChange={(e) =>
                setLocalRegion({ ...localRegion, language: e.target.value })
              }
            >
              <option>English (United States)</option>
              <option>English (United Kingdom)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Country / Region
            </label>
            <select
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              value={localRegion.country}
              onChange={(e) =>
                setLocalRegion({ ...localRegion, country: e.target.value })
              }
            >
              <option>United States</option>
              <option>Canada</option>
              <option>India</option>
              <option>United Kingdom</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Currency
            </label>
            <select
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              value={localRegion.currency}
              onChange={(e) =>
                setLocalRegion({ ...localRegion, currency: e.target.value })
              }
            >
              <option>USD - $</option>
              <option>EUR - €</option>
              <option>GBP - £</option>
              <option>INR - ₹</option>
            </select>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(localRegion)}
            className="px-4 py-1.5 rounded-full bg-primary text-white font-semibold hover:bg-[#4c4da0]"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}