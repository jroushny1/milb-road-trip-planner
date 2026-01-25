'use client';

import { useState, useMemo } from 'react';
import { Venue } from '@/lib/types';

interface VisitedVenuesManagerProps {
  venues: Venue[];
  visitedVenues: Set<string>;
  onToggle: (team: string) => void;
  onClearAll: () => void;
  onClose: () => void;
  isOpen: boolean;
}

export default function VisitedVenuesManager({
  venues,
  visitedVenues,
  onToggle,
  onClearAll,
  onClose,
  isOpen,
}: VisitedVenuesManagerProps) {
  const [search, setSearch] = useState('');
  const [showOnlyVisited, setShowOnlyVisited] = useState(false);

  // Filter venues
  const filteredVenues = useMemo(() => {
    return venues.filter((v) => {
      if (showOnlyVisited && !visitedVenues.has(v.team)) return false;
      if (search) {
        const s = search.toLowerCase();
        return (
          v.team.toLowerCase().includes(s) ||
          v.city.toLowerCase().includes(s) ||
          v.state.toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [venues, visitedVenues, search, showOnlyVisited]);

  // Group by state
  const byState = useMemo(() => {
    const grouped: Record<string, Venue[]> = {};
    filteredVenues.forEach((v) => {
      if (!grouped[v.state]) grouped[v.state] = [];
      grouped[v.state].push(v);
    });
    return Object.entries(grouped).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filteredVenues]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Manage Visited Ballparks</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Search and filters */}
        <div className="p-4 border-b space-y-3">
          <input
            type="text"
            placeholder="Search venues..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={showOnlyVisited}
                onChange={(e) => setShowOnlyVisited(e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-gray-600">Show only visited</span>
            </label>
            <div className="text-sm text-gray-500">
              {visitedVenues.size} of {venues.length} visited
            </div>
          </div>
        </div>

        {/* Venue list */}
        <div className="flex-1 overflow-y-auto p-4">
          {byState.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No venues found</p>
          ) : (
            <div className="space-y-4">
              {byState.map(([state, stateVenues]) => (
                <div key={state}>
                  <h3 className="font-semibold text-gray-700 mb-2 sticky top-0 bg-white py-1">
                    {state} ({stateVenues.filter((v) => visitedVenues.has(v.team)).length}/
                    {stateVenues.length})
                  </h3>
                  <div className="space-y-1 pl-2">
                    {stateVenues.map((v) => (
                      <label
                        key={v.team}
                        className="flex items-center gap-3 py-1 px-2 rounded hover:bg-gray-50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={visitedVenues.has(v.team)}
                          onChange={() => onToggle(v.team)}
                          className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 truncate">{v.team}</div>
                          <div className="text-sm text-gray-500 truncate">
                            {v.stadium} - {v.city}
                          </div>
                        </div>
                        <span
                          className={`text-xs px-2 py-0.5 rounded ${
                            v.level === 'Triple-A'
                              ? 'bg-purple-100 text-purple-800'
                              : v.level === 'Double-A'
                              ? 'bg-blue-100 text-blue-800'
                              : v.level === 'High-A'
                              ? 'bg-green-100 text-green-800'
                              : v.level === 'Single-A'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {v.level}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t flex justify-between">
          <button
            onClick={onClearAll}
            className="px-4 py-2 text-red-600 hover:text-red-800 text-sm font-medium"
            disabled={visitedVenues.size === 0}
          >
            Clear All
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-milb-navy text-white rounded-md hover:bg-blue-800 font-medium"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
