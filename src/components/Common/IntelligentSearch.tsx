import React, { useState, useEffect } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { aiService } from '../../services/aiService';
import { dataConsistencyService } from '../../services/dataConsistencyService';

interface IntelligentSearchProps {
  onResults: (results: any[]) => void;
  placeholder?: string;
  modules?: string[];
}

const IntelligentSearch: React.FC<IntelligentSearchProps> = ({
  onResults,
  placeholder = "Search employees across all modules...",
  modules = ['onboarding', 'immigration', 'contracts', 'timesheets']
}) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (query.length > 2) {
      loadSuggestions();
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query]);

  const loadSuggestions = async () => {
    try {
      const autoCompleteOptions = await aiService.getAutoCompleteOptions('search', query, { modules });
      setSuggestions(autoCompleteOptions);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Failed to load search suggestions:', error);
    }
  };

  const handleSearch = async (searchQuery: string = query) => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const employeeMatches = await aiService.findEmployeeMatches({
        name: searchQuery.includes('@') ? undefined : searchQuery,
        email: searchQuery.includes('@') ? searchQuery : undefined,
        employeeId: searchQuery
      });

      const masterRecords = dataConsistencyService.findEmployeeByPartialData({
        name: searchQuery.includes('@') ? undefined : searchQuery,
        email: searchQuery.includes('@') ? searchQuery : undefined,
        employeeId: searchQuery
      });

      const combinedResults = [
        ...employeeMatches.map(match => ({
          type: 'employee',
          data: match.employee,
          confidence: match.confidence,
          source: 'user_storage'
        })),
        ...masterRecords.map(record => ({
          type: 'master_record',
          data: record,
          confidence: 1.0,
          source: 'master_data'
        }))
      ];

      onResults(combinedResults);
      setShowSuggestions(false);
    } catch (error) {
      console.error('Search failed:', error);
      onResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    handleSearch(suggestion);
  };

  const clearSearch = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    onResults([]);
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          disabled={isSearching}
        />
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {isSearching && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          <div className="p-2">
            <div className="flex items-center text-xs font-medium text-gray-500 mb-2">
              <Filter className="w-3 h-3 mr-1" />
              Smart Suggestions
            </div>
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full text-left px-3 py-2 hover:bg-blue-50 rounded-lg transition-colors text-sm text-gray-900"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default IntelligentSearch;
