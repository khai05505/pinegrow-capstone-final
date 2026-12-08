export const pageItems = (raw) => (Array.isArray(raw) ? raw : raw?.items ?? []);

const isStockImage = (url) =>
  typeof url === 'string' && /unsplash|picsum|placeholder|placehold|pexels|dummyimage/i.test(url);

/** Uses only the photo the farmer saved on their own farm profile. */
export const farmPhoto = (farm) => {
  if (!farm) return '';
  const candidates = [
    farm.banner_image_url,
    farm.cover_image,
    ...(farm.gallery_images || []).map((img) => (typeof img === 'string' ? img : img?.url)),
    ...(farm.virtual_tour_data || []).map((stop) => stop?.url),
  ];
  return (
    candidates.find(
      (url) => typeof url === 'string' && /^https?:\/\//.test(url) && !isStockImage(url)
    ) || ''
  );
};

export const farmArea = (farm) => farm?.area_ha ?? farm?.size_hectares ?? null;

export const farmAddress = (farm) => farm?.address || farm?.location || 'Malaysia';

export const hasVirtualTour = (farm) =>
  (farm?.virtual_tour_data?.length || 0) + (farm?.gallery_images?.length || 0) > 0;

const nameKey = (value) => String(value || '').trim().toLowerCase();

/** Groups approved (Grade A) batches by the farm name recorded on the harvest. */
export const batchesByFarmName = (batches = []) => {
  const map = new Map();
  batches.forEach((batch) => {
    const key = nameKey(batch.farm_name);
    if (!key) return;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(batch);
  });
  return map;
};

export const batchesForFarm = (map, farm) => map.get(nameKey(farm?.name)) || [];