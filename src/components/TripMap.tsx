'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Venue, TripStop } from '@/lib/types';

interface TripMapProps {
  venues: Venue[];
  route: TripStop[];
  selectedVenue: string | null;
  onVenueSelect: (team: string) => void;
  visitedVenues: Set<string>;
}

// Level colors
const levelColors: Record<string, string> = {
  'Triple-A': '#9333ea', // purple
  'Double-A': '#2563eb', // blue
  'High-A': '#16a34a',   // green
  'Single-A': '#ea580c', // orange
  'Independent': '#dc2626', // red - Partner Leagues
};

export default function TripMap({ venues, route, selectedVenue, onVenueSelect, visitedVenues }: TripMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Map<string, L.CircleMarker>>(new Map());
  const routeLineRef = useRef<L.Polyline | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Create map centered on US
    mapRef.current = L.map(mapContainerRef.current, {
      center: [39.8283, -98.5795],
      zoom: 4,
      scrollWheelZoom: true,
    });

    // Add tile layer (OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(mapRef.current);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Add venue markers
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current.clear();

    // Get teams on route
    const routeTeams = new Set(route.map((stop) => stop.game.homeTeam));

    // Add markers for all venues
    venues.forEach((venue) => {
      const isOnRoute = routeTeams.has(venue.team);
      const isSelected = venue.team === selectedVenue;
      const isVisited = visitedVenues.has(venue.team);

      const color = isOnRoute ? '#FFB81C' : levelColors[venue.level] || '#666';
      const radius = isOnRoute ? 10 : isSelected ? 9 : 7;
      const weight = isOnRoute || isSelected ? 3 : 2;
      const borderColor = isOnRoute ? '#041E42' : isSelected ? '#FFB81C' : '#fff';
      // Dim visited venues that are not on the route
      const fillOpacity = isVisited && !isOnRoute ? 0.4 : 0.9;

      const marker = L.circleMarker([venue.lat, venue.lon], {
        radius,
        fillColor: color,
        color: borderColor,
        weight,
        opacity: isVisited && !isOnRoute ? 0.6 : 1,
        fillOpacity,
      });

      // Find route stop info if on route
      const routeStop = route.find((stop) => stop.game.homeTeam === venue.team);

      // Create popup content
      const popupContent = `
        <div class="p-3">
          <div class="font-bold text-lg">${venue.team}</div>
          <div class="text-sm text-gray-600">${venue.stadium}</div>
          <div class="text-sm text-gray-500">${venue.city}, ${venue.state}</div>
          <div class="mt-2 flex gap-2 flex-wrap">
            <span class="level-badge ${venue.level.toLowerCase().replace('-', '-').replace(' ', '-')}">${venue.level}</span>
            ${isVisited ? '<span style="background-color: #dcfce7; color: #166534; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 500;">Visited</span>' : ''}
          </div>
          <div class="text-xs text-gray-500 mt-1">${venue.affiliate}</div>
          ${routeStop ? `
            <div class="mt-3 pt-2 border-t border-gray-200">
              <div class="text-sm font-semibold text-green-700">On Your Route!</div>
              <div class="text-sm">${routeStop.date} (${routeStop.day})</div>
              <div class="text-sm">vs ${routeStop.game.awayTeam}</div>
              <div class="text-sm font-medium">${routeStop.localTime || routeStop.game.timeUtc}</div>
            </div>
          ` : ''}
        </div>
      `;

      marker.bindPopup(popupContent);
      marker.on('click', () => onVenueSelect(venue.team));
      marker.addTo(mapRef.current!);
      markersRef.current.set(venue.team, marker);
    });
  }, [venues, route, selectedVenue, onVenueSelect, visitedVenues]);

  // Draw route line
  useEffect(() => {
    if (!mapRef.current) return;

    // Remove existing route line
    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }

    if (route.length < 2) return;

    // Build coordinates array including the starting venue
    const coordinates: [number, number][] = [];

    // Add starting point
    const startVenue = venues.find((v) => v.team === route[0].from);
    if (startVenue) {
      coordinates.push([startVenue.lat, startVenue.lon]);
    }

    // Add each stop
    route.forEach((stop) => {
      const venue = venues.find((v) => v.team === stop.game.homeTeam);
      if (venue) {
        coordinates.push([venue.lat, venue.lon]);
      }
    });

    if (coordinates.length >= 2) {
      routeLineRef.current = L.polyline(coordinates, {
        color: '#C8102E',
        weight: 3,
        opacity: 0.8,
        dashArray: '10, 5',
      }).addTo(mapRef.current);

      // Fit bounds to show entire route
      mapRef.current.fitBounds(routeLineRef.current.getBounds(), {
        padding: [50, 50],
      });
    }
  }, [route, venues]);

  // Fly to selected venue
  useEffect(() => {
    if (!mapRef.current || !selectedVenue) return;

    const venue = venues.find((v) => v.team === selectedVenue);
    if (venue) {
      mapRef.current.flyTo([venue.lat, venue.lon], 8, {
        duration: 0.5,
      });

      // Open popup
      const marker = markersRef.current.get(selectedVenue);
      if (marker) {
        marker.openPopup();
      }
    }
  }, [selectedVenue, venues]);

  return (
    <div ref={mapContainerRef} className="w-full h-full min-h-[400px] rounded-lg shadow-lg" />
  );
}
