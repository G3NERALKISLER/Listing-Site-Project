export const FUEL = [["petrol", "Petrol"], ["diesel", "Diesel"], ["hybrid", "Hybrid"], ["electric", "Electric"]];
export const TRANSMISSION = [["automatic", "Automatic"], ["manual", "Manual"]];
export const BODY_TYPE = [
  ["sedan", "Sedan"], ["suv", "SUV"], ["hatchback", "Hatchback"], ["wagon", "Station wagon"],
  ["pickup", "Pickup"], ["van", "Van / Minibus"], ["coupe", "Coupe"], ["other", "Other"],
];
export const CONDITION = [["new", "New"], ["used", "Kenyan used"], ["imported", "Foreign used"]];

export const labelOf = (options, value) => options.find(([v]) => v === value)?.[1] ?? value;
export const COUNTIES = [
  "Baringo", "Bomet", "Bungoma", "Busia", "Elgeyo-Marakwet", "Embu", "Garissa", "Homa Bay",
  "Isiolo", "Kajiado", "Kakamega", "Kericho", "Kiambu", "Kilifi", "Kirinyaga", "Kisii",
  "Kisumu", "Kitui", "Kwale", "Laikipia", "Lamu", "Machakos", "Makueni", "Mandera",
  "Marsabit", "Meru", "Migori", "Mombasa", "Murang'a", "Nairobi", "Nakuru", "Nandi",
  "Narok", "Nyamira", "Nyandarua", "Nyeri", "Samburu", "Siaya", "Taita-Taveta", "Tana River",
  "Tharaka-Nithi", "Trans Nzoia", "Turkana", "Uasin Gishu", "Vihiga", "Wajir", "West Pokot",
];