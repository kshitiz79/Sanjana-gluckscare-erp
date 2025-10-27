import React, { useEffect, useRef, useState } from 'react';

const ModernPlaceAutocomplete = ({ 
  onPlaceSelect, 
  value, 
  onChange, 
  placeholder = "Search for a place...",
  className = ""
}) => {
  const containerRef = useRef(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if Google Maps Places library is loaded
    if (!window.google || !window.google.maps || !window.google.maps.places) {
      setError('Google Maps Places library not loaded. Please check your API key and enabled APIs.');
      console.warn('Google Maps Places library not loaded');
      return;
    }

    // Check if the PlaceAutocompleteElement is available
    if (typeof window.google.maps.places.PlaceAutocompleteElement === 'undefined') {
      setError('PlaceAutocompleteElement not available. You may be using an older version of the Google Maps API.');
      console.warn('PlaceAutocompleteElement not available');
      return;
    }

    // Create container for the new PlaceAutocompleteElement
    if (containerRef.current && !containerRef.current.hasChildNodes()) {
      try {
        // Create the PlaceAutocompleteElement
        const autocompleteElement = document.createElement('gmp-place-autocomplete');
        
        // Set attributes
        autocompleteElement.setAttribute('placeholder', placeholder);
        
        // Add CSS classes
        if (className) {
          autocompleteElement.className = className;
        }
        
        // Style the element
        autocompleteElement.style.width = '100%';
        autocompleteElement.style.padding = '0.75rem';
        autocompleteElement.style.backgroundColor = '#f9fafb';
        autocompleteElement.style.border = '1px solid #d1d5db';
        autocompleteElement.style.borderRadius = '0.5rem';
        autocompleteElement.style.fontSize = '1rem';
        autocompleteElement.style.boxSizing = 'border-box';
        
        // Add focus styles
        autocompleteElement.addEventListener('focus', () => {
          autocompleteElement.style.borderColor = '#3b82f6';
          autocompleteElement.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.2)';
        });
        
        autocompleteElement.addEventListener('blur', () => {
          autocompleteElement.style.borderColor = '#d1d5db';
          autocompleteElement.style.boxShadow = 'none';
        });

        // Add event listener for place selection
        autocompleteElement.addEventListener('gmp-place-change', () => {
          const place = autocompleteElement.value;
          if (place && onPlaceSelect) {
            // Get place details
            place.fetchFields({
              fields: ['displayName', 'formattedAddress', 'location']
            }).then(({ place }) => {
              onPlaceSelect({
                name: place.displayName,
                formatted_address: place.formattedAddress,
                geometry: {
                  location: place.location
                }
              });
            }).catch(error => {
              console.error('Error fetching place details:', error);
              setError('Error fetching place details. Please try again.');
            });
          }
        });

        // Handle errors in the autocomplete element
        autocompleteElement.addEventListener('gmp-error', (event) => {
          console.error('PlaceAutocompleteElement error:', event);
          setError('Error with place autocomplete. Please check your API key and enabled APIs.');
        });

        // Append to container
        containerRef.current.appendChild(autocompleteElement);
      } catch (e) {
        console.error('Error creating PlaceAutocompleteElement:', e);
        setError('Failed to initialize place autocomplete. Please check your API key and enabled APIs.');
      }
    }

    // Cleanup function
    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [onPlaceSelect, placeholder, className]);

  // If there's an error, show a fallback input
  if (error) {
    return (
      <div className="w-full">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange && onChange(e)}
          placeholder={placeholder}
          className={className}
        />
        <div className="text-red-500 text-sm mt-1">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full">
      {/* Fallback input if PlaceAutocompleteElement is not supported */}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange && onChange(e)}
        placeholder={placeholder}
        className={className}
        style={{ display: 'none' }} // Hidden by default, shown only if web component fails
      />
    </div>
  );
};

export default ModernPlaceAutocomplete;