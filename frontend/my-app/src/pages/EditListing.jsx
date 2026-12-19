import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, formatErrors } from "../api";
import { useAuth } from "../AuthContext";
import ImageUploader from "../components/ImageUploader";
import ListingForm from "../components/ListingForm";
import { toPayload } from "../utils";

const FIELDS = [
  "title", "description", "price", "make", "car_model", "year", "mileage_km",
  "fuel", "transmission", "body_type", "condition", "county", "town",
];

export default function EditListing() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [makes, setMakes] = useState([]);
  const [values, setValues] = useState(null);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api(`/listings/${id}/`), api("/makes/")])
      .then(([l, m]) => {
        setListing(l);
        setMakes(m);
        setValues(Object.fromEntries(FIELDS.map((k) => [k, l[k] ?? ""])));
      })
      .catch((e) => setLoadError(e.status === 404 ? "Listing not found." : "Could not load listing."));
  }, [id]);

  const deleteImage = async (img) => {
    setErrors([]);
    try {
      await api(`/listings/${id}/images/${img.id}/`, { method: "DELETE" });
      setListing(await api(`/listings/${id}/`));
    } catch (err) {
      setErrors(formatErrors(err));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSaving(true);
    try {
      await api(`/listings/${id}/`, { method: "PATCH", body: toPayload(values) });
      const pending = [...files];
      while (pending.length) {
        const form = new FormData();
        form.append("image", pending[0]);
        await api(`/listings/${id}/images/`, { method: "POST", form });
        pending.shift();
        setFiles([...pending]); // a retry won't re-upload finished photos
      }
      navigate("/my-listings");
    } catch (err) {
      setErrors(formatErrors(err));
    } finally {
      setSaving(false);
    }
  };

  if (loadError) return <p className="page error">{loadError}</p>;
  if (!listing || !values) return <p className="page">Loading...</p>;
  if (listing.seller.id !== user?.id) {
    return <p className="page error">You can only edit your own listings.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="page form">
      <h1>Edit listing</h1>
      {errors.map((m, i) => <p key={i} className="error">{m}</p>)}

      <ListingForm values={values} setValues={setValues} makes={makes} />

      <div>
        <label>Current photos</label>
        <div className="thumbs">
          {listing.images.map((img) => (
            <div key={img.id} className="thumb">
              <img src={img.image} alt="" />
              <button type="button" onClick={() => deleteImage(img)}>×</button>
            </div>
          ))}
          {listing.images.length === 0 && <p className="muted">No photos yet.</p>}
        </div>
      </div>

      <ImageUploader files={files} setFiles={setFiles} max={10 - listing.images.length} />

      <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
      <Link to="/my-listings">Cancel</Link>
    </form>
  );
}