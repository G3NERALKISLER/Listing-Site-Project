import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, formatErrors } from "../api";
import ImageUploader from "../components/ImageUploader";
import ListingForm from "../components/ListingForm";
import { toPayload } from "../utils";

const EMPTY = {
  title: "", description: "", price: "", make: "", car_model: "", year: "",
  mileage_km: "", fuel: "petrol", transmission: "automatic", body_type: "sedan",
  condition: "used", county: "", town: "",
};

export default function CreateListing() {
  const navigate = useNavigate();
  const [makes, setMakes] = useState([]);
  const [values, setValues] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [draftId, setDraftId] = useState(null);
  const [uploaded, setUploaded] = useState(0);
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api("/makes/").then(setMakes).catch(() => setErrors(["Could not load makes."]));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    if (files.length + uploaded === 0) {
      setErrors(["Add at least one photo."]);
      return;
    }

    setSubmitting(true);
    let id = draftId;
    try {
      if (id) {
        await api(`/listings/${id}/`, { method: "PATCH", body: toPayload(values) });
      } else {
        const created = await api("/listings/", { method: "POST", body: toPayload(values) });
        id = created.id;
        setDraftId(id);
      }

      const pending = [...files];
      while (pending.length) {
        const form = new FormData();
        form.append("image", pending[0]);
        await api(`/listings/${id}/images/`, { method: "POST", form });
        pending.shift();
        setFiles([...pending]);
        setUploaded((n) => n + 1);
      }

      await api(`/listings/${id}/`, { method: "PATCH", body: { status: "active" } });
      navigate(`/listings/${id}`);
    } catch (err) {
      const msgs = formatErrors(err);
      setErrors(
        id
          ? [...msgs, "Your listing is saved as a draft. Fix the issue and press Publish again, or finish it later from My listings."]
          : msgs
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="page form">
      <h1>Sell your car</h1>
      {errors.map((m, i) => <p key={i} className="error">{m}</p>)}
      {uploaded > 0 && <p className="muted">{uploaded} photo(s) already uploaded.</p>}
      <ListingForm values={values} setValues={setValues} makes={makes} />
      <ImageUploader files={files} setFiles={setFiles} max={10 - uploaded} />
      <button type="submit" disabled={submitting}>
        {submitting ? "Publishing..." : "Publish listing"}
      </button>
    </form>
  );
}