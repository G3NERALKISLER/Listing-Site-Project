import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, formatErrors } from "../api";
import ImageUploader from "../components/ImageUploader";
import ListingForm from "../components/ListingForm";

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
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api("/makes/").then(setMakes).catch(() => setErrors(["Could not load makes."]));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    if (files.length === 0) {
      setErrors(["Add at least one photo."]);
      return;
    }

    setSubmitting(true);
    let created = null;
    try {
      // 1. create the listing as a draft
      created = await api("/listings/", {
        method: "POST",
        body: {
          ...values,
          price: Number(values.price),
          make: Number(values.make),
          car_model: Number(values.car_model),
          year: Number(values.year),
          mileage_km: Number(values.mileage_km || 0),
        },
      });

      // 2. upload the photos one by one (the first becomes the cover)
      for (const file of files) {
        const form = new FormData();
        form.append("image", file);
        await api(`/listings/${created.id}/images/`, { method: "POST", form });
      }

      // 3. publish (the backend only allows this once there is at least one image)
      await api(`/listings/${created.id}/`, { method: "PATCH", body: { status: "active" } });
      navigate(`/listings/${created.id}`);
    } catch (err) {
      const msgs = formatErrors(err);
      setErrors(
        created
          ? [...msgs, "Your listing was saved as a draft. You can finish it later."]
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
      <ListingForm values={values} setValues={setValues} makes={makes} />
      <ImageUploader files={files} setFiles={setFiles} />
      <button type="submit" disabled={submitting}>
        {submitting ? "Publishing..." : "Publish listing"}
      </button>
    </form>
  );
}