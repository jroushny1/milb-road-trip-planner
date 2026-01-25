'use client';

import { TripResult, TripStop, Venue } from '@/lib/types';

interface TripResultsProps {
  result: TripResult | null;
  venues: Map<string, Venue>;
  onStopSelect: (team: string) => void;
  visitedVenues: Set<string>;
}

// Level badge styles
const levelStyles: Record<string, string> = {
  'Triple-A': 'bg-purple-100 text-purple-800',
  'Double-A': 'bg-blue-100 text-blue-800',
  'High-A': 'bg-green-100 text-green-800',
  'Single-A': 'bg-orange-100 text-orange-800',
  'Independent': 'bg-red-100 text-red-800',
};

export default function TripResults({ result, venues, onStopSelect, visitedVenues }: TripResultsProps) {
  if (!result) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8">
        <div className="text-center py-6">
          <div className="text-5xl mb-4">🗓️</div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Your Itinerary</h2>
          <p className="text-gray-500 max-w-sm mx-auto">
            Choose your dates and preferences above, then hit the button to see your optimized route.
          </p>
        </div>
      </div>
    );
  }

  if (result.route.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8">
        <div className="text-center py-6">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">No Games Found</h2>
          <p className="text-gray-600 max-w-sm mx-auto mb-4">
            We couldn&apos;t find any games matching your criteria.
          </p>
          <div className="text-sm text-gray-500 space-y-1">
            <p>Try these adjustments:</p>
            <ul className="list-disc list-inside text-left max-w-xs mx-auto">
              <li>Extend your date range</li>
              <li>Increase max daily driving hours</li>
              <li>Remove level filters</li>
              <li>Choose a different starting venue</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + 'T12:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Summary Header */}
      <div className="bg-milb-navy text-white p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Your Road Trip</h2>
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          <div className="text-center sm:text-left">
            <div className="text-xl sm:text-3xl font-bold text-milb-gold">{result.totalGames}</div>
            <div className="text-xs sm:text-sm opacity-80">Games</div>
          </div>
          <div className="text-center sm:text-left">
            <div className="text-xl sm:text-3xl font-bold text-milb-gold">{result.uniqueVenues}</div>
            <div className="text-xs sm:text-sm opacity-80">Parks</div>
          </div>
          <div className="text-center sm:text-left">
            <div className="text-xl sm:text-3xl font-bold text-milb-gold">{result.totalMiles.toLocaleString()}</div>
            <div className="text-xs sm:text-sm opacity-80">Miles</div>
          </div>
          <div className="text-center sm:text-left">
            <div className="text-xl sm:text-3xl font-bold text-milb-gold">{result.totalDriveHours.toFixed(1)}</div>
            <div className="text-xs sm:text-sm opacity-80">Hrs</div>
          </div>
        </div>
      </div>

      {/* Itinerary Table */}
      <div className="overflow-x-auto custom-scrollbar max-h-[400px] sm:max-h-[500px]">
        <table className="w-full">
          <thead className="bg-gray-50 border-b sticky top-0 z-10">
            <tr>
              <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                #
              </th>
              <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Date
              </th>
              <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden sm:table-cell">
                Drive
              </th>
              <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Game
              </th>
              <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden md:table-cell">
                Venue
              </th>
              <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Time
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {result.route.map((stop, index) => {
              const venue = venues.get(stop.game.homeTeam);
              const isVisited = visitedVenues.has(stop.game.homeTeam);
              return (
                <tr
                  key={index}
                  className="hover:bg-blue-50 cursor-pointer transition-colors"
                  onClick={() => onStopSelect(stop.game.homeTeam)}
                >
                  <td className="px-2 sm:px-4 py-3 sm:py-4">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-milb-red text-white flex items-center justify-center font-bold text-xs sm:text-sm">
                      {index + 1}
                    </div>
                  </td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4">
                    <div className="font-medium text-gray-900 text-sm">{formatDate(stop.date)}</div>
                    <div className="text-xs text-gray-500">{stop.day}</div>
                    {/* Show drive info on mobile under date */}
                    {stop.milesTo > 0 && (
                      <div className="text-xs text-gray-400 sm:hidden mt-1">
                        {stop.milesTo} mi / {stop.hoursTo} hrs
                      </div>
                    )}
                  </td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4 hidden sm:table-cell">
                    {stop.milesTo > 0 ? (
                      <>
                        <div className="font-medium text-gray-900">{stop.milesTo} mi</div>
                        <div className="text-xs text-gray-500">{stop.hoursTo} hrs</div>
                      </>
                    ) : (
                      <span className="text-xs text-gray-400 italic">Start</span>
                    )}
                  </td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4">
                    <div className="font-semibold text-gray-900 text-sm">{stop.game.homeTeam}</div>
                    <div className="text-xs sm:text-sm text-gray-600">vs {stop.game.awayTeam}</div>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      <span className={`inline-block px-1.5 sm:px-2 py-0.5 rounded text-xs font-medium ${levelStyles[stop.game.level]}`}>
                        {stop.game.level}
                      </span>
                      {isVisited && (
                        <span className="inline-block px-1.5 sm:px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                          Visited
                        </span>
                      )}
                    </div>
                    {/* Show venue on mobile under game */}
                    <div className="text-xs text-gray-500 mt-1 md:hidden">
                      {venue?.city}, {venue?.state}
                    </div>
                  </td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4 hidden md:table-cell">
                    <div className="text-sm text-gray-900">{venue?.stadium}</div>
                    <div className="text-xs text-gray-500">
                      {venue?.city}, {venue?.state}
                    </div>
                  </td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4">
                    <div className="font-medium text-gray-900 text-sm">{stop.localTime || 'TBD'}</div>
                    <div className="text-xs text-gray-500 hidden sm:block">Local</div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Export Button */}
      <div className="p-4 bg-gray-50 border-t">
        <button
          onClick={() => {
            // Export to CSV
            const headers = ['Date', 'Day', 'Home Team', 'Opponent', 'Stadium', 'City', 'State', 'Level', 'Time', 'Miles', 'Drive Hours'];
            const rows = result.route.map((stop) => {
              const venue = venues.get(stop.game.homeTeam);
              return [
                stop.date,
                stop.day,
                stop.game.homeTeam,
                stop.game.awayTeam,
                venue?.stadium || '',
                venue?.city || '',
                venue?.state || '',
                stop.game.level,
                stop.localTime || stop.game.timeUtc,
                stop.milesTo,
                stop.hoursTo,
              ].join(',');
            });
            const csv = [headers.join(','), ...rows].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'milb-road-trip.csv';
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="px-4 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 transition-colors"
        >
          Export to CSV
        </button>
      </div>
    </div>
  );
}
