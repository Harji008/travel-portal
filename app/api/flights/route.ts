import { NextResponse } from "next/server";
// The 'amadeus' package has no TypeScript types, so we tell TS to ignore that.
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import Amadeus from "amadeus";

// Read env vars and make sure they exist
const clientId = process.env.AMADEUS_CLIENT_ID;
const clientSecret = process.env.AMADEUS_CLIENT_SECRET;

if (!clientId || !clientSecret) {
  // This will show clearly in the server log if env vars are missing
  throw new Error(
    "Missing AMADEUS_CLIENT_ID or AMADEUS_CLIENT_SECRET in .env.local"
  );
}

// Initialize Amadeus client with env vars (sandbox / test env)
const amadeus = new Amadeus({
  clientId,        // now definitely string
  clientSecret,    // now definitely string
  hostname: "test" // important: tells SDK to use test.api.amadeus.com
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const from = (searchParams.get("from") || "").toUpperCase();
    const to = (searchParams.get("to") || "").toUpperCase();
    const date = searchParams.get("date") || "";
    const passengers = searchParams.get("passengers") || "1";

    if (!from || !to || !date) {
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 }
      );
    }

    // Call Amadeus Flight Offers Search (test)
    const response = await amadeus.shopping.flightOffersSearch.get({
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: date, // YYYY-MM-DD
      adults: passengers,
      currencyCode: "USD",
      max: 10,
    });

    // Simplify result for the UI
    const flights = (response.data || []).map((offer: any, index: number) => {
      const itinerary = offer.itineraries[0];
      const segments = itinerary.segments;
      const first = segments[0];
      const last = segments[segments.length - 1];

      return {
        id: index + 1,
        airline: first.carrierCode,
        from,
        to,
        departTime: first.departure.at,
        arriveTime: last.arrival.at,
        duration: itinerary.duration,
        price: `${offer.price.currency} ${offer.price.total}`,
        stops:
          segments.length === 1
            ? "Non-stop"
            : `${segments.length - 1} stop(s)`,
      };
    });

    return NextResponse.json({ flights });
  } catch (error: any) {
    console.error("Amadeus error:", error);
    return NextResponse.json(
      { error: "Failed to fetch flights from Amadeus" },
      { status: 500 }
    );
  }
}
