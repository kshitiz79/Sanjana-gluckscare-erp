# Live GPS Tracking Component

## Overview
This is a refactored Live GPS Tracking component for React applications that provides real-time location tracking, route visualization, and playback controls.

## Required Environment Variables

Add these to your `.env` file:

```env
VITE_GOOGLE_MAPS_KEY=your_google_maps_api_key
VITE_GOOGLE_ROADS_KEY=your_google_roads_api_key
```

## Installation

```bash
npm install @react-google-maps/api socket.io-client react-toastify
```

## Running the Development Server

```bash
npm run dev
```

## Running Tests

```bash
npm test
```

## Features

- Real-time location tracking via WebSocket
- Interactive map using Google Maps API
- Route snapping to roads using Google Roads API
- Playback controls for route visualization
- Auto-refresh toggle
- Export functionality
- Responsive design
- Error handling and user feedback

## Google Roads API Notes

- The Google Roads API has a quota of 10,000 requests per day
- Route snapping is automatically chunked into batches of 100 points to comply with API limits
- Fallback smoothing is used when Roads API is unavailable or quota is exceeded

## File Structure

```
src/
├── pages/AdminDashboard/LiveGPSTracking.jsx  # Main component
├── services/
│   ├── api.js                                # API service wrapper
│   └── roads.js                              # Route snapping and smoothing
└── __tests__/
    └── roads.test.js                         # Unit tests for roads service
```

## Dependencies

- `@react-google-maps/api` - For Google Maps integration
- `socket.io-client` - For real-time WebSocket communication
- `react-toastify` - For user notifications
- `react-icons` - For UI icons

## Security

- API keys are stored in environment variables
- Authentication tokens are retrieved from localStorage
- Error messages are user-friendly while detailed logs are only shown in development