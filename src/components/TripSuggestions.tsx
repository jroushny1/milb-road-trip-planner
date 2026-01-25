'use client';

import { useMemo } from 'react';
import { TripSuggestion, Venue } from '@/lib/types';

interface TripSuggestionsProps {
  suggestions: TripSuggestion[] | null;
  isLoading: boolean;
  onSelectSuggestion: (suggestion: TripSuggestion) => void;
  selectedSuggestionId: string | null;
  venues: Map<string, Venue>;
}

export default function TripSuggestions({
  suggestions,
  isLoading,
  onSelectSuggestion,
  selectedSuggestionId,
  venues,
}: TripSuggestionsProps) {
  // Group suggestions by region
  const byRegion = useMemo(() => {
    if (!suggestions) return [];
    const grouped: Record<string, TripSuggestion[]> = {};
    suggestions.forEach((s) => {
      if (!grouped[s.region]) grouped[s.region] = [];
      grouped[s.region].push(s);
    });
    return Object.entries(grouped).sort((a, b) => {
      // Sort regions by their top suggestion's score
      const aMax = Math.max(...a[1].map((s) => s.score));
      const bMax = Math.max(...b[1].map((s) => s.score));
      return bMax - aMax;
    });
  }, [suggestions]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-50 rounded-full mb-4">
            <svg className="animate-spin h-8 w-8 text-milb-navy" viewBox="0 0 24 24">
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
          </div>
          <p className="text-gray-900 font-medium mb-1">Finding the best trips...</p>
          <p className="text-sm text-gray-500">Analyzing 170+ starting points</p>
        </div>
      </div>
    );
  }

  if (!suggestions || suggestions.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="text-center py-4">
          <div className="text-4xl mb-3">🔍</div>
          <h2 className="text-lg font-bold text-gray-900 mb-2">No Suggestions Yet</h2>
          <p className="text-gray-500 text-sm">
            Enter your dates and tap &quot;Find Best Trips&quot; to discover optimal road trip options.
          </p>
        </div>
      </div>
    );
  }

  const topSuggestion = suggestions[0];

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-milb-navy text-white p-3 sm:p-4">
        <h2 className="text-lg sm:text-xl font-bold">Trip Suggestions</h2>
        <p className="text-xs sm:text-sm text-gray-300">
          Found {suggestions.length} options — tap any to see the full itinerary
        </p>
      </div>

      {/* Top recommendation */}
      <div className="p-3 sm:p-4 border-b-2 border-milb-gold bg-gradient-to-r from-yellow-50 to-white">
        <div className="text-xs font-semibold text-milb-gold uppercase tracking-wide mb-2">
          Best Option
        </div>
        <SuggestionCard
          suggestion={topSuggestion}
          venues={venues}
          onSelect={onSelectSuggestion}
          isSelected={selectedSuggestionId === topSuggestion.id}
          featured
        />
      </div>

      {/* Other suggestions by region */}
      <div className="p-3 sm:p-4 space-y-4 max-h-[300px] sm:max-h-[400px] overflow-y-auto">
        {byRegion.map(([region, regionSuggestions]) => (
          <div key={region}>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
              {region}
            </h3>
            <div className="space-y-2">
              {regionSuggestions
                .filter((s) => s.id !== topSuggestion.id)
                .map((suggestion) => (
                  <SuggestionCard
                    key={suggestion.id}
                    suggestion={suggestion}
                    venues={venues}
                    onSelect={onSelectSuggestion}
                    isSelected={selectedSuggestionId === suggestion.id}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface SuggestionCardProps {
  suggestion: TripSuggestion;
  venues: Map<string, Venue>;
  onSelect: (suggestion: TripSuggestion) => void;
  isSelected: boolean;
  featured?: boolean;
}

function SuggestionCard({
  suggestion,
  venues,
  onSelect,
  isSelected,
  featured,
}: SuggestionCardProps) {
  const startVenue = venues.get(suggestion.startVenue);

  return (
    <div
      onClick={() => onSelect(suggestion)}
      className={`p-2.5 sm:p-3 rounded-lg cursor-pointer transition-all ${
        isSelected
          ? 'bg-blue-50 border-2 border-blue-500 shadow-sm'
          : featured
          ? 'bg-white border border-milb-gold hover:shadow-md'
          : 'bg-gray-50 hover:bg-gray-100 border border-transparent'
      }`}
    >
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-900 text-sm sm:text-base truncate">{suggestion.startVenue}</div>
          <div className="text-xs sm:text-sm text-gray-500">
            {startVenue?.city}, {startVenue?.state}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <div className={`text-xl sm:text-2xl font-bold ${featured ? 'text-milb-navy' : 'text-gray-900'}`}>
            {suggestion.result.totalGames}
          </div>
          <div className="text-xs text-gray-500">games</div>
        </div>
      </div>

      {/* Stats row - condensed on mobile */}
      <div className="flex gap-3 sm:gap-4 mt-2 text-xs sm:text-sm text-gray-600">
        <span className="flex items-center gap-1">
          <span className="text-gray-400">{suggestion.result.uniqueVenues}</span> parks
        </span>
        <span className="flex items-center gap-1">
          <span className="text-gray-400">{suggestion.result.totalMiles.toLocaleString()}</span> mi
        </span>
        <span className="flex items-center gap-1">
          <span className="text-gray-400">{suggestion.result.totalDriveHours.toFixed(0)}</span> hrs
        </span>
      </div>

      {isSelected && (
        <div className="mt-2 text-xs text-blue-600 font-medium flex items-center gap-1">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Selected — see itinerary below
        </div>
      )}
    </div>
  );
}
