import { BODY_TYPE, CONDITION, COUNTIES, FUEL, TRANSMISSION } from "../constants";
function Select({ label, name, value, onChange, options, placeholder }) {
  return (
    <label>
      {label}
      <select name={name} value={value} onChange={onChange} required>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(([v, text]) => (
          <option key={v} value={v}>{text}</option>
        ))}
      </select>
    </label>
  );
}

export default function ListingForm({ values, setValues, makes }) {
  const models = makes.find((m) => String(m.id) === String(values.make))?.models ?? [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Changing the make invalidates the chosen model
    setValues((v) => ({ ...v, [name]: value, ...(name === "make" ? { car_model: "" } : {}) }));
  };

  return (
    <>
      <label>Title
        <input name="title" value={values.title} onChange={handleChange}
               placeholder="Toyota Prado TX 2019" maxLength={120} required />
      </label>

      <Select label="Make" name="make" value={values.make} onChange={handleChange}
              placeholder="Select make" options={makes.map((m) => [m.id, m.name])} />
      <Select label="Model" name="car_model" value={values.car_model} onChange={handleChange}
              placeholder={values.make ? "Select model" : "Select a make first"}
              options={models.map((m) => [m.id, m.name])} />

      <label>Year
        <input name="year" type="number" min="1980" value={values.year} onChange={handleChange} required />
      </label>
      <label>Mileage (km)
        <input name="mileage_km" type="number" min="0" value={values.mileage_km} onChange={handleChange} />
      </label>
      <label>Price (KES)
        <input name="price" type="number" min="1" value={values.price} onChange={handleChange} required />
      </label>

      <Select label="Fuel" name="fuel" value={values.fuel} onChange={handleChange} options={FUEL} />
      <Select label="Transmission" name="transmission" value={values.transmission} onChange={handleChange} options={TRANSMISSION} />
      <Select label="Body type" name="body_type" value={values.body_type} onChange={handleChange} options={BODY_TYPE} />
      <Select label="Condition" name="condition" value={values.condition} onChange={handleChange} options={CONDITION} />

      <Select label="County" name="county" value={values.county} onChange={handleChange}
        placeholder="Select county" options={COUNTIES.map((c) => [c, c])} />
      <label>Town / area
        <input name="town" value={values.town} onChange={handleChange} placeholder="Westlands" />
      </label>

      <label>Description
        <textarea name="description" rows={5} value={values.description} onChange={handleChange} />
      </label>
    </>
  );
}