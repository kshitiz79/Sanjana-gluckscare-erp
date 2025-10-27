export const validateCoordinates = (lat, lng) => {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    
    return !isNaN(latitude) && 
           !isNaN(longitude) && 
           latitude >= -90 && 
           latitude <= 90 && 
           longitude >= -180 && 
           longitude <= 180;
};

export const cleanPathForPolyline = (locations) => {
    if (!Array.isArray(locations)) return [];

    return locations
        .filter(location => {
            const lat = location.lat || location.latitude;
            const lng = location.lng || location.longitude;
            return validateCoordinates(lat, lng);
        })
        .map(location => ({
            lat: parseFloat(location.lat || location.latitude),
            lng: parseFloat(location.lng || location.longitude)
        }));
};

export const createPolylineOptions = (color = '#FF0000', weight = 6) => {
    return {
        geodesic: true,
        strokeColor: color,
        strokeOpacity: 1.0,
        strokeWeight: weight,
        zIndex: 2,
        icons: window.google?.maps ? [{
            icon: {
                path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                scale: 3,
                strokeColor: color,
                fillColor: color,
                fillOpacity: 1
            },
            offset: '0',
            repeat: '100px'
        }] : []
    };
};

export const createBackgroundPolylineOptions = (weight = 8) => {
    return {
        geodesic: true,
        strokeColor: '#ffffff',
        strokeOpacity: 0.8,
        strokeWeight: weight,
        zIndex: 1
    };
};
