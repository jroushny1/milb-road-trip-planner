'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import TripPlanner from '@/components/TripPlanner';
import TripResults from '@/components/TripResults';
import TripSuggestions from '@/components/TripSuggestions';
import VisitedVenuesManager from '@/components/VisitedVenuesManager';
import { optimizeTrip, generateTripSuggestions } from '@/lib/optimizer';
import { loadVisitedVenues, saveVisitedVenues, clearAllVisitedVenues } from '@/lib/visitedVenues';
import { Venue, Game, TripResult, TripParams, TripSuggestion, SuggestionParams } from '@/lib/types';
import venuesData from '@/lib/venues.json';
import gamesData from '@/lib/games.json';

// Dynamically import map to avoid SSR issues with Leaflet
const TripMap = dynamic(() => import('@/components/TripMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[400px] bg-gray-200 rounded-lg flex items-center justify-center">
      <div className="text-gray-500">Loading map...</div>
    </div>
  ),
});

export default function Home() {
  const [tripResult, setTripResult] = useState<TripResult | null>(null);
  const [selectedVenue, setSelectedVenue] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Suggestions state
  const [suggestions, setSuggestions] = useState<TripSuggestion[] | null>(null);
  const [selectedSuggestionId, setSelectedSuggestionId] = useState<string | null>(null);

  // Visited venues state
  const [visitedVenues, setVisitedVenues] = useState<Set<string>>(new Set());
  const [showVisitedManager, setShowVisitedManager] = useState(false);

  // Load visited venues from localStorage on mount
  useEffect(() => {
    setVisitedVenues(loadVisitedVenues());
  }, []);

  // Convert data to usable formats
  const venues = useMemo(() => venuesData as Venue[], []);
  const games = useMemo(() => gamesData as Game[], []);
  const venuesMap = useMemo(() => {
    const map = new Map<string, Venue>();
    venues.forEach((v) => map.set(v.team, v));
    return map;
  }, [venues]);

  // Handle toggling visited status
  const handleToggleVisited = useCallback((team: string) => {
    setVisitedVenues((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(team)) {
        newSet.delete(team);
      } else {
        newSet.add(team);
      }
      saveVisitedVenues(newSet);
      return newSet;
    });
  }, []);

  // Handle clearing all visited
  const handleClearAllVisited = useCallback(() => {
    clearAllVisitedVenues();
    setVisitedVenues(new Set());
  }, []);

  // Handle planning from a specific venue
  const handlePlanTrip = useCallback(
    (params: TripParams, excludeVenues?: Set<string>) => {
      setIsLoading(true);
      setSuggestions(null);
      setSelectedSuggestionId(null);

      setTimeout(() => {
        const result = optimizeTrip(venuesMap, games, params, excludeVenues);
        setTripResult(result);
        setIsLoading(false);

        if (result.route.length > 0) {
          setSelectedVenue(result.route[0].game.homeTeam);
        }
      }, 100);
    },
    [venuesMap, games]
  );

  // Handle generating trip suggestions
  const handleSuggestTrips = useCallback(
    (params: SuggestionParams) => {
      setIsLoading(true);
      setTripResult(null);
      setSelectedSuggestionId(null);

      setTimeout(() => {
        const result = generateTripSuggestions(venuesMap, games, params);
        setSuggestions(result);
        setIsLoading(false);

        // Auto-select the top suggestion
        if (result.length > 0) {
          setSelectedSuggestionId(result[0].id);
          setTripResult(result[0].result);
          if (result[0].result.route.length > 0) {
            setSelectedVenue(result[0].result.route[0].game.homeTeam);
          }
        }
      }, 100);
    },
    [venuesMap, games]
  );

  // Handle selecting a suggestion
  const handleSelectSuggestion = useCallback((suggestion: TripSuggestion) => {
    setSelectedSuggestionId(suggestion.id);
    setTripResult(suggestion.result);
    if (suggestion.result.route.length > 0) {
      setSelectedVenue(suggestion.result.route[0].game.homeTeam);
    }
  }, []);

  const handleVenueSelect = useCallback((team: string) => {
    setSelectedVenue(team);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-milb-navy text-white shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="text-2xl sm:text-3xl">⚾</div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">MiLB Road Trip Planner</h1>
              <p className="text-xs sm:text-sm text-gray-300 hidden sm:block">
                Plan your perfect Minor League Baseball adventure
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        <div className="flex flex-col lg:grid lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Trip Planner - Full width on mobile, sidebar on desktop */}
          <div className="lg:col-span-1 order-1 lg:order-1">
            <TripPlanner
              venues={venues}
              visitedVenues={visitedVenues}
              onPlanTrip={handlePlanTrip}
              onSuggestTrips={handleSuggestTrips}
              onManageVisited={() => setShowVisitedManager(true)}
              isLoading={isLoading}
            />

            {/* Legend - Hidden on mobile, visible on desktop */}
            <div className="hidden lg:block mt-4 bg-white rounded-lg shadow-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Map Legend</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-purple-600 border-2 border-white shadow" />
                  <span>Triple-A</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow" />
                  <span>Double-A</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-green-600 border-2 border-white shadow" />
                  <span>High-A</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-orange-500 border-2 border-white shadow" />
                  <span>Single-A</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-red-600 border-2 border-white shadow" />
                  <span>Independent</span>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t">
                  <div className="w-4 h-4 rounded-full bg-yellow-400 border-2 border-milb-navy shadow" />
                  <span className="font-medium">On Your Route</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-gray-300 border-2 border-white shadow opacity-50" />
                  <span className="text-gray-500">Already Visited</span>
                </div>
              </div>
            </div>
          </div>

          {/* Map & Results - Order 2 on mobile (after planner) */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6 order-2 lg:order-2">
            {/* Map */}
            <div className="bg-white rounded-lg shadow-lg p-3 sm:p-4">
              <div className="h-[300px] sm:h-[400px] lg:h-[500px]">
                <TripMap
                  venues={venues}
                  route={tripResult?.route || []}
                  selectedVenue={selectedVenue}
                  onVenueSelect={handleVenueSelect}
                  visitedVenues={visitedVenues}
                />
              </div>
            </div>

            {/* Trip Suggestions (shown when in suggest mode) */}
            {(suggestions || isLoading) && (
              <TripSuggestions
                suggestions={suggestions}
                isLoading={isLoading && !tripResult}
                onSelectSuggestion={handleSelectSuggestion}
                selectedSuggestionId={selectedSuggestionId}
                venues={venuesMap}
              />
            )}

            {/* Results Table */}
            <TripResults
              result={tripResult}
              venues={venuesMap}
              onStopSelect={handleVenueSelect}
              visitedVenues={visitedVenues}
            />
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-6 sm:mt-8 bg-white rounded-lg shadow-lg p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">2026 Season Coverage</h2>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 sm:gap-4 text-center">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-milb-navy">{venues.length}</div>
              <div className="text-xs sm:text-sm text-gray-600">Ballparks</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-milb-navy">{games.length.toLocaleString()}</div>
              <div className="text-xs sm:text-sm text-gray-600">Games</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-milb-navy">5</div>
              <div className="text-xs sm:text-sm text-gray-600">Levels</div>
            </div>
            <div className="hidden sm:block">
              <div className="text-2xl sm:text-3xl font-bold text-milb-navy">30</div>
              <div className="text-xs sm:text-sm text-gray-600">MLB Affiliates</div>
            </div>
            <div className="hidden sm:block">
              <div className="text-2xl sm:text-3xl font-bold text-milb-navy">4</div>
              <div className="text-xs sm:text-sm text-gray-600">Indy Leagues</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-6 mt-8 sm:mt-12">
        <div className="max-w-7xl mx-auto px-4">
          {/* Data freshness indicator */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm text-gray-300">Schedule data updated January 24, 2026</span>
          </div>
          <div className="text-center">
            <p className="text-xs sm:text-sm text-gray-400">
              MiLB data from MLB Stats API. American Association from PointStreak. Other independent leagues pending schedule release.
            </p>
            <p className="text-xs sm:text-sm text-gray-500 mt-2">
              Game times shown in local venue time zones. This is a fan project and is not affiliated with MiLB or any league.
            </p>
          </div>
        </div>
      </footer>

      {/* Visited Venues Manager Modal */}
      <VisitedVenuesManager
        venues={venues}
        visitedVenues={visitedVenues}
        onToggle={handleToggleVisited}
        onClearAll={handleClearAllVisited}
        onClose={() => setShowVisitedManager(false)}
        isOpen={showVisitedManager}
      />
    </div>
  );
}
