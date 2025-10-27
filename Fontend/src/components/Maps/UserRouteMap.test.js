import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import UserRouteMap from './UserRouteMap';

// Mock the Google Maps API
jest.mock('@react-google-maps/api', () => ({
  GoogleMap: ({ children }) => <div data-testid="google-map">{children}</div>,
  Polyline: () => <div data-testid="polyline" />,
  InfoWindow: ({ children }) => <div data-testid="info-window">{children}</div>,
  OverlayView: ({ children }) => <div data-testid="overlay-view">{children}</div>,
  Circle: () => <div data-testid="circle" />,
}));

// Mock the fetch API
global.fetch = jest.fn();

describe('UserRouteMap', () => {
  const mockUserId = 'user123';
  const mockCurrentLocation = {
    lat: 25.5941,
    lng: 85.1376,
    timestamp: new Date().toISOString(),
    speed: 0,
    accuracy: 10
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock window.google
    global.window.google = {
      maps: {
        LatLng: jest.fn(),
        LatLngBounds: jest.fn().mockImplementation(() => ({
          extend: jest.fn(),
          getCenter: jest.fn().mockReturnValue({ lat: 25.5941, lng: 85.1376 })
        })),
        Map: jest.fn(),
        SymbolPath: {
          FORWARD_CLOSED_ARROW: 'forward_closed_arrow'
        }
      }
    };
  });

  test('should fetch user location data when timeRange changes', async () => {
    // Mock successful API response
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          locations: [
            {
              latitude: 25.5941,
              longitude: 85.1376,
              timestamp: new Date().toISOString(),
              speed: 0,
              accuracy: 10
            }
          ]
        }
      })
    });

    const { rerender } = render(
      <UserRouteMap 
        userId={mockUserId}
        currentLocation={mockCurrentLocation}
        timeRange="1h"
      />
    );

    // Wait for initial fetch
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    // Change time range
    rerender(
      <UserRouteMap 
        userId={mockUserId}
        currentLocation={mockCurrentLocation}
        timeRange="24h"
      />
    );

    // Wait for second fetch due to timeRange change
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    // Verify the API calls were made with correct parameters
    expect(global.fetch).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('/api/locations/admin/user-history/user123'),
      expect.any(Object)
    );
    
    expect(global.fetch).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('/api/locations/admin/user-history/user123'),
      expect.any(Object)
    );
  });

  test('should show loading state while fetching data', async () => {
    // Mock delayed API response
    global.fetch.mockImplementationOnce(() => new Promise(resolve => {
      setTimeout(() => {
        resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: { locations: [] }
          })
        });
      }, 100);
    }));

    render(
      <UserRouteMap 
        userId={mockUserId}
        currentLocation={mockCurrentLocation}
        timeRange="1h"
      />
    );

    // Should show loading state initially
    expect(screen.getByText('Loading route data...')).toBeInTheDocument();

    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.queryByText('Loading route data...')).not.toBeInTheDocument();
    });
  });
});