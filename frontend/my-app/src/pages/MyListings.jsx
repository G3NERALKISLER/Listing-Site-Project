import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatErrors } from "../api";
import { formatPrice } from "../utils";

const NEXT_ACTION = {
  draft: { label: "Publish", status: "active" },
  active: { label: "Mark as sold", status: "sold" },
  sold: { label: "Relist", status: "active" },
  expired: { label: "Relist", status: "active" },
};

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    api("/listings/mine/")
      .then(setListings)
      .catch((e) => setErrors(formatErrors(e)))
      .finally(() => setLoading(false));
  }, []);

  const changeStatus = async (listing, status) => {
    setErrors([]);
    try {
      const updated = await api(`/listings/${listing.id}/`, { method: "PATCH", body: { status } });
      setListings((all) => all.map((l) => (l.id === updated.id ? updated : l)));
    } catch (err) {
      setErrors(formatErrors(err));
    }
  };

  const remove = async (listing) => {
    if (!window.confirm(`Delete "${listing.title}"? This cannot be undone.`)) return;
    setErrors([]);
    try {
      await api(`/listings/${listing.id}/`, { method: "DELETE" });
      setListings((all) => all.filter((l) => l.id !== listing.id));
    } catch (err) {
      setErrors(formatErrors(err));
    }
  };

  if (loading) return <p className="page">Loading...</p>;

  return (
    <div className="page">
      <div className="row-between">
        <h1>My listings</h1>
        <Link className="btn" to="/sell">+ New listing</Link>
      </div>
      {errors.map((m, i) => <p key={i} className="error">{m}</p>)}

      {listings.length === 0 ? (
        <p>You have no listings yet. <Link to="/sell">Post your first car.</Link></p>
      ) : (
        listings.map((l) => {
          const next = NEXT_ACTION[l.status];
          return (
            <div key={l.id} className="my-row">
              {l.images[0] ? <img src={l.images[0].image} alt="" /> : <div className="no-image thumb-box">No photo</div>}
              <div className="my-info">
                <Link to={`/listings/${l.id}`}><strong>{l.title}</strong></Link>
                <p className="price">{formatPrice(l.price)}</p>
                <span className={`badge ${l.status}`}>{l.status}</span>
              </div>
              <div className="my-actions">
                <Link to={`/listings/${l.id}/edit`}>Edit</Link>
                <button onClick={() => changeStatus(l, next.status)}>{next.label}</button>
                <button className="danger" onClick={() => remove(l)}>Delete</button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}