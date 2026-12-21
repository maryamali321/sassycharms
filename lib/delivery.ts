export const SUPPORTED_CITIES = ['Lahore'] as const;

export type SupportedCity = (typeof SUPPORTED_CITIES)[number];

export function isCitySupported(city: string): boolean {
  return SUPPORTED_CITIES.some(
    (c) => c.toLowerCase() === city.trim().toLowerCase()
  );
}

export const DELIVERY_ERROR_MESSAGE =
  'Sorry, we currently deliver within Lahore only.';
