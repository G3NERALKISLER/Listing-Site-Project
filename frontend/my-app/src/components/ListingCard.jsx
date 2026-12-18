import { Link } from "react-router-dom";
import { formatPrice } from "../utils";

export default function ListingCard({ listing }) {
  const cover = listing.images[0]?.image; // the backend returns the primary image first
  return (
    <Link to={`/listings/${listing.id}`} className="card">
      {cover ? <img src={cover} alt={listing.title} /> : <div className="no-image">No photo</div>}
      <div className="card-body">
        <h3>{listing.title}</h3>
        <p className="price">{formatPrice(listing.price)}</p>
        <p className="muted">
          {listing.year} · {listing.mileage_km.toLocaleString()} km · {listing.county}
        </p>
      </div>
    </Link>
  );
}