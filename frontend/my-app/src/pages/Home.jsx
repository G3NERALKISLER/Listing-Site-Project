import { useEffect, useState } from "react";
import { api } from "../api";
import ListingCard from "../components/ListingCard";

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/listings/")
      .then((data) => setListings(data.results)) // the API is paginated: {count, results}
      .catch(() => setError("Could not load listings."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="page">Loading...</p>;
  if (error) return <p className="page error">{error}</p>;

  return (
    <div className="page">
      <h1>Cars for sale</h1>
      {listings.length === 0 ? (
        <p>No listings yet.</p>
      ) : (
        <div className="grid">
          {listings.map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}