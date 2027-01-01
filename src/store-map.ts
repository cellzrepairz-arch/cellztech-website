// Use the same Google business pin for the profile and directions. The address
// alone can resolve to the building on Harlem instead of the shop in Suite A.
const placeId = 'ChIJGS1P6qjLD4gRoTFIPPzkoUQ';
const shop = 'Cellz Repairz, 3412 N Harlem Ave Suite A, Chicago, IL 60634';

export const storeDirections = 'https://www.google.com/maps/dir/?' + new URLSearchParams({
  api: '1', destination: shop, destination_place_id: placeId
});

export const storeProfile = 'https://www.google.com/maps/search/?' + new URLSearchParams({
  api: '1', query: shop, query_place_id: placeId
});
