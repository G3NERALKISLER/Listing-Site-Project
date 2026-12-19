import { useEffect, useState } from "react";
import { BODY_TYPE, CONDITION, COUNTIES, FUEL, TRANSMISSION } from "../constants";

export const FILTER_KEYS = [
  "make", "car_model", "min_price", "max_price", "min_year", "max_year",
  "max_mileage", "county", "fuel", "transmission", "body_type", "condition",
];

const fromParams = (params) =>
  Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) ?? ""]));

function SelectField({ label, name, value, onChange, options }) {
  return (
    <label>
      {label}
      <select name={name} value={value} onChange={onChange}>
        <option value="">Any</option>
        {options.map(([v, text]) => (
          <option key={v} value={v}>{text}</option>
        ))}
      </select>
    </label>
  );
}

export default function FilterSidebar({ params, makes, onApply, onClose, className = "" }) {
  const query = params.toString();
  const [draft, setDraft] = useState(() => fromParams(params));

  // Keep the form in sync when the URL changes (back button, "clear all", shared links)
  useEffect(() => {
    setDraft(fromParams(params));
  }, [query]);

  const models = makes.find((m) => String(m.id) === draft.make)?.models ?? [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDraft((d) => ({ ...d, [name]: value, ...(name === "make" ? { car_model: "" } : {}) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onApply(draft);
  };

  const clear = () => onApply(Object.fromEntries(FILTER_KEYS.map((k) => [k, ""])));

  return (
    <form className={`filters ${className}`} onSubmit={handleSubmit}>
      <div className="filters-head">
  <strong>Filters</strong>
  <button type="button" onClick={onClose}>Close</button>
</div>
      <SelectField label="Make" name="make" value={draft.make} onChange={handleChange}
                   options={makes.map((m) => [m.id, m.name])} />
      <SelectField label="Model" name="car_model" value={draft.car_model} onChange={handleChange}
                   options={models.map((m) => [m.id, m.name])} />

      <fieldset>
        <legend>Price (KES)</legend>
        <div className="pair">
          <input name="min_price" type="number" min="0" placeholder="Min" value={draft.min_price} onChange={handleChange} />
          <input name="max_price" type="number" min="0" placeholder="Max" value={draft.max_price} onChange={handleChange} />
        </div>
      </fieldset>

      <fieldset>
        <legend>Year</legend>
        <div className="pair">
          <input name="min_year" type="number" min="1980" placeholder="From" value={draft.min_year} onChange={handleChange} />
          <input name="max_year" type="number" min="1980" placeholder="To" value={draft.max_year} onChange={handleChange} />
        </div>
      </fieldset>

      <label>Max mileage (km)
        <input name="max_mileage" type="number" min="0" value={draft.max_mileage} onChange={handleChange} />
      </label>

      <SelectField label="County" name="county" value={draft.county} onChange={handleChange}
                   options={COUNTIES.map((c) => [c, c])} />
      <SelectField label="Fuel" name="fuel" value={draft.fuel} onChange={handleChange} options={FUEL} />
      <SelectField label="Transmission" name="transmission" value={draft.transmission} onChange={handleChange} options={TRANSMISSION} />
      <SelectField label="Body type" name="body_type" value={draft.body_type} onChange={handleChange} options={BODY_TYPE} />
      <SelectField label="Condition" name="condition" value={draft.condition} onChange={handleChange} options={CONDITION} />

      <div className="filters-actions">
  <button type="button" onClick={clear}>Clear</button>
  <button type="submit">Show results</button>
</div>
    </form>
  );
}