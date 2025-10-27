// services/roads.js
// Service for snapping routes to roads using Google Roads API or fallback smoothing

// Chunk array into smaller arrays of specified size
const chunkArray = (array, chunkSize) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize));
  }
  return chunks;
};

// Smooth route using moving average (fallback when Roads API is unavailable)
export const smoothRoute = (route, windowSize = 3) => {
  if (!route || route.length === 0) return [];
  
  return route.map((point, index) => {
    // For points at the beginning or end, use fewer points
    const start = Math.max(0, index - Math.floor(windowSize / 2));
    const end = Math.min(route.length, index + Math.ceil(windowSize / 2));
    
    let latSum = 0;
    let lngSum = 0;
    let count = 0;
    
    for (let i = start; i < end; i++) {
      latSum += parseFloat(route[i].lat);
      lngSum += parseFloat(route[i].lng);
      count++;
    }
    
    return {
      ...point,
      lat: latSum / count,
      lng: lngSum / count
    };
  });
};

// Snap route to roads using Google Roads API
export const snapRouteToRoads = async (route, apiKey) => {
  // Validate inputs
  if (!route || route.length === 0) {
    return [];
  }
  
  if (!apiKey) {
    console.warn('Google Roads API key not provided, using smoothing fallback');
    return smoothRoute(route);
  }
  
  try {
    // Google Roads API has a limit of 100 points per request
    const maxPoints = 100;
    const chunks = chunkArray(route, maxPoints);
    let snappedPoints = [];
    
    // Process each chunk
    for (const chunk of chunks) {
      // Format points for Google Roads API
      const path = chunk
        .map(point => `${point.lat},${point.lng}`)
        .join('|');
      
      // Skip if no valid points
      if (!path) continue;
      
      // Call Google Roads API
      const url = `https://roads.googleapis.com/v1/snapToRoads?path=${encodeURIComponent(path)}&interpolate=true&key=${apiKey}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Roads API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Map snapped points back to original structure with timestamps
      if (data.snappedPoints) {
        // For simplicity, we distribute snapped points evenly across original points in this chunk
        // In a real implementation, you might want to use the originalIndex from the API response
        const snappedWithTimestamps = data.snappedPoints.map((snappedPoint, index) => {
          // Find the closest original point for timestamp
          const originalIndex = Math.min(
            Math.floor((index / data.snappedPoints.length) * chunk.length),
            chunk.length - 1
          );
          const originalPoint = chunk[originalIndex];
          
          return {
            lat: snappedPoint.location.latitude,
            lng: snappedPoint.location.longitude,
            originalIndex: snappedPoint.originalIndex,
            placeId: snappedPoint.placeId,
            timestamp: originalPoint.timestamp
          };
        });
        
        snappedPoints = snappedPoints.concat(snappedWithTimestamps);
      }
    }
    
    return snappedPoints;
  } catch (error) {
    console.error('Error snapping route to roads:', error);
    // Fallback to smoothing if Roads API fails
    return smoothRoute(route);
  }
};

export default {
  snapRouteToRoads,
  smoothRoute
};