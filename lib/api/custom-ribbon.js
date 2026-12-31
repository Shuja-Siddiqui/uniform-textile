import { publicRequest } from "../public-request";

export async function Create_custom_ribbon(
  ribbonType,
  country,
  width,
  length,
  material,
  finish,
  pattern,
  stripes,
) {
  return publicRequest("/api/custom-ribbons", {
    method: "POST",
    body: JSON.stringify({
      ribbonType,
      country,
      width,
      length,
      material,
      finish,
      pattern,
      stripes,
    }),
  });
}

