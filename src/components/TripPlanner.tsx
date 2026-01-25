'use client';

import { useState, useMemo } from 'react';
import { Venue, TripParams, SuggestionParams, PlannerMode } from '@/lib/types';

interface TripPlannerProps {
  venues: Venue[];
  visitedVenues: Set<string>;
  onPlanTrip: (params: TripParams, excludeVenues?: Set<string>) => void;
  onSuggestTrips: (params: SuggestionParams) => void;
  onManageVisited: () => void;
  isLoading: boolean;
}

export default function TripPlanner({
  venues,
  visitedVenues,
  onPlanTrip,
  onSuggestTrips,
  onManageVisited,
  isLoading,
}: TripPlannerProps) {
  const [mode, setMode] = useState<PlannerMode>('specific');
  const [startVenue, setStartVenue] = useState('');
  const [startDate, setStartDate] = useState('2026-06-15');
  const [endDate, setEndDate] = useState('2026-06-22');
  const [maxDriveHours, setMaxDriveHours] = useState(5);
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [venueSearch, setVenueSearch] = useState('');
  const [excludeVisited, setExcludeVisited] = useState(true);

  // Filter venues by search
  const filteredVenues = useMemo(() => {
    if (!venueSearch) return venues;
    const search = venueSearch.toLowerCase();
    return venues.filter(
      (v) =>
        v.team.toLowerCase().includes(search) ||
        v.city.toLowerCase().includes(search) ||
        v.state.toLowerCase().includes(search)
    );
  }, [venues, venueSearch]);

  // Group venues by state
  const venuesByState = useMemo(() => {
    const byState: Record<string, Venue[]> = {};
    filteredVenues.forEach((v) => {
      if (!byState[v.state]) byState[v.state] = [];
      byState[v.state].push(v);
    });
    return Object.entries(byState).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filteredVenues]);

  const toggleLevel = (level: string) => {
    setSelectedLevels((prev) =>
      prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const exclude = excludeVisited ? visitedVenues : undefined;

    if (mode === 'suggest') {
      onSuggestTrips({
        startDate,
        endDate,
        maxDailyDriveHours: maxDriveHours,
        levels: selectedLevels.length > 0 ? selectedLevels : undefined,
        excludeVenues: exclude,
      });
    } else {
      if (!startVenue) {
        alert('Please select a starting venue');
        return;
      }
      onPlanTrip(
        {
          startVenue,
          startDate,
          endDate,
          maxDailyDriveHours: maxDriveHours,
          levels: selectedLevels.length > 0 ? selectedLevels : undefined,
        },
        exclude
      );
    }
  };

  const levels = ['Triple-A', 'Double-A', 'High-A', 'Single-A', 'Independent'];

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-4 sm:p-6 space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">Plan Your Trip</h2>

        {/* Mode Toggle */}
        <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('specific')}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${
              mode === 'specific'
                ? 'bg-white text-milb-navy shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            I Know Where
          </button>
          <button
            type="button"
            onClick={() => setMode('suggest')}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${
              mode === 'suggest'
                ? 'bg-white text-milb-navy shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            I Know Dates
          </button>
        </div>
      </div>

      {/* Mode explanation and inputs */}
      {mode === 'specific' ? (
        <div className="space-y-3">
          <div className="bg-gray-50 p-3 rounded-md border-l-4 border-milb-navy">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Best for:</span> You have a specific city or ballpark in mind to start from.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Starting Location
            </label>
            <input
              type="text"
              placeholder="Search by team, city, or state..."
              value={venueSearch}
              onChange={(e) => setVenueSearch(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-md mb-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <select
              value={startVenue}
              onChange={(e) => setStartVenue(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              size={5}
            >
              <option value="">Select a starting venue...</option>
              {venuesByState.map(([state, stateVenues]) => (
                <optgroup key={state} label={state}>
                  {stateVenues.map((v) => (
                    <option key={v.team} value={v.team}>
                      {v.team} ({v.city})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            {startVenue && (
              <div className="mt-2 text-sm text-green-600 font-medium">
                Starting from: {startVenue}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100">
          <div className="flex gap-3">
            <div className="text-2xl">🗺️</div>
            <div>
              <p className="text-sm font-semibold text-gray-900 mb-1">
                We&apos;ll find the best trips for you
              </p>
              <p className="text-sm text-gray-600">
                Enter your dates and we&apos;ll analyze every possible starting point to find trips that maximize games while minimizing driving. Great when you&apos;re flexible on location.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Date Range */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            min="2026-03-27"
            max="2026-09-07"
            className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            min="2026-03-27"
            max="2026-09-07"
            className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Max Daily Drive */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Max Daily Driving: {maxDriveHours} hours
        </label>
        <input
          type="range"
          value={maxDriveHours}
          onChange={(e) => setMaxDriveHours(Number(e.target.value))}
          min={2}
          max={10}
          step={0.5}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>2 hrs</span>
          <span>10 hrs</span>
        </div>
      </div>

      {/* Level Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Filter by Level (leave empty for all)
        </label>
        <div className="flex flex-wrap gap-2">
          {levels.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => toggleLevel(level)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedLevels.includes(level)
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Visited Venues Section */}
      <div className="border-t pt-4">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">
            Visited Ballparks ({visitedVenues.size})
          </label>
          <button
            type="button"
            onClick={onManageVisited}
            className="text-sm text-blue-600 hover:underline"
          >
            Manage
          </button>
        </div>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={excludeVisited}
            onChange={(e) => setExcludeVisited(e.target.checked)}
            className="rounded border-gray-300"
          />
          <span className="text-sm text-gray-600">Exclude from trip planning</span>
        </label>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || (mode === 'specific' && !startVenue)}
        className="w-full py-3 px-4 bg-milb-red text-white font-semibold rounded-md hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            {mode === 'suggest' ? 'Analyzing...' : 'Optimizing...'}
          </span>
        ) : mode === 'suggest' ? (
          'Find Best Trips'
        ) : (
          'Plan My Trip'
        )}
      </button>
    </form>
  );
}
