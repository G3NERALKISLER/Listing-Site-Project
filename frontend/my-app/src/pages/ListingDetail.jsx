import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api";
import { BODY_TYPE, CONDITION, FUEL, TRANSMISSION, labelOf } from "../constants";
import { formatPrice, whatsappLink } from "../utils";

export default function ListingDetail() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    setListing(null);
    setError("");
    setActive(0);
    api(`/listings/${id}/`)
      .then(setListing)
      .catch((e) => setError(e.status === 404 ? "Listing not found." : "Could not load listing."));
  }, [id]);

  if (error) return <p className="page error">{error}</p>;
  if (!listing) return <p className="page">Loading...</p>;

  const { seller, images } = listing;
  const specs = [
    ["Make", listing.make_name],
    ["Model", listing.model_name],
    ["Year", listing.year],
    ["Mileage", `${listing.mileage_km.toLocaleString()} km`],
    ["Fuel", labelOf(FUEL, listing.fuel)],
    ["Transmission", labelOf(TRANSMISSION, listing.transmission)],
    ["Body type", labelOf(BODY_TYPE, listing.body_type)],
    ["Condition", labelOf(CONDITION, listing.condition)],
    ["Location", [listing.town, listing.county].filter(Boolean).join(", ")],
  ];

  return (
    <div className="page detail">
      {listing.status !== "active" && (
        <p className="banner">This listing is {listing.status} and not visible to the public.</p>
      )}

      <div className="gallery">
        {images.length > 0 ? (
          <>
            <img className="main-photo" src={images[active].image} alt={listing.title} />
            <div className="thumbs">
              {images.map((img, i) => (
                <img
                  key={img.id}
                  src={img.image}
                  alt=""
                  className={i === active ? "selected" : ""}
                  onClick={() => setActive(i)}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="no-image big">No photos</div>
        )}
      </div>

      <div className="info">
        <h1>{listing.title}</h1>
       <p><span className="price-plate big">{formatPrice(listing.price)}</span></p>
        <table className="specs">
          <tbody>
            {specs.map(([k, v]) => (
              <tr key={k}><th>{k}</th><td>{v}</td></tr>
            ))}
          </tbody>
        </table>

        {listing.description && (
          <>
            <h3>Description</h3>
            <p style={{ whiteSpace: "pre-line" }}>{listing.description}</p>
          </>
        )}

        <div className="contact">
          <h3>Contact seller{seller.first_name ? `: ${seller.first_name}` : ""}</h3>
          {seller.phone ? (
            <div className="actions">
              <a className="btn" href={`tel:${seller.phone}`}>Call</a>
              <a
                className="btn whatsapp"
                href={whatsappLink(seller.phone, `Hi, I'm interested in your ${listing.title} on CarList.`)}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
            </div>
          ) : (
            <p className="muted">The seller has not added a phone number.</p>
          )}
        </div>
      </div>
    </div>
  );
}