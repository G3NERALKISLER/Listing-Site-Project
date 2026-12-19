import { Link } from "react-router-dom";
import { formatPrice } from "../utils";

export default function ListingCard({ listing }) {
  const cover = listing.images[0]?.image; // the backend returns the primary image first
  return (
    <Link to={`/listings/${listing.id}`} className="card">
      <div className="card-photo">
        {cover ? <img src={cover} alt="" loading="lazy" /> : <div className="no-image">No photo</div>}
      </div>
      <div className="card-body">
        <h3>{listing.title}</h3>
        <span className="price-plate">{formatPrice(listing.price)}</span>
        <ul className="spec-row">
          <li>{listing.year}</li>
          <li>{listing.mileage_km.toLocaleString()} km</li>
          <li>{listing.county}</li>
        </ul>
      </div>
    </Link>
  );
}