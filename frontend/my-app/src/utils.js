export const formatPrice = (n) => `KES ${Number(n).toLocaleString("en-KE")}`;

// Turns 0712345678 into a wa.me link (Kenyan numbers: 0 -> 254)
export function whatsappLink(phone, text = "") {
  let digits = (phone || "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "254" + digits.slice(1);
  else if (digits.length === 9) digits = "254" + digits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export const toPayload = (v) => ({
  ...v,
  price: Number(v.price),
  make: Number(v.make),
  car_model: Number(v.car_model),
  year: Number(v.year),
  mileage_km: Number(v.mileage_km || 0),
});