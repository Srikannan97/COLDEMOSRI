import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import Fuse from 'fuse.js';

// Search result interface
export interface SearchResult<T = any> {
  item: T;
  refIndex: number;
  score?: number;
  matches?: Fuse.FuseResultMatch[];
}

// Search options
interface SearchOptions<T> {
  data: T[];
  searchFields: (keyof T | string)[];
  threshold?: number;
  includeScore?: boolean;
  includeMatches?: boolean;
  minMatchCharLength?: number;
  ignoreLocation?: boolean;
  ignoreFieldNorm?: boolean;
  shouldSort?: boolean;
  sortFn?: (a: SearchResult<T>, b: SearchResult<T>) => number;
  limit?: number;
  debounceMs?: number;
}

// Advanced search filters
interface SearchFilters {
  category?: string;
  dateRange?: { start: Date; end: Date };
  tags?: string[];
  author?: string;
  type?: string;
  status?: string;
}

// Search history item
interface SearchHistoryItem {
  query: string;
  timestamp: number;
  resultCount: number;
  filters?: SearchFilters;
}

// Main search hook
export function useSearch<T = any>(options: SearchOptions<T>) {
  const {
    data,
    searchFields,
    threshold = 0.3,
    includeScore = true,
    includeMatches = false,
    minMatchCharLength = 2,
    ignoreLocation = true,
    ignoreFieldNorm = false,
    shouldSort = true,
    sortFn,
    limit,
    debounceMs = 300
  } = options;
  
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult<T>[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
  const [recentQueries, setRecentQueries] = useState<string[]>([]);
  
  const fuseRef = useRef<Fuse<T> | null>(null);
  const debounceRef = useRef<NodeJS.Timeout>();
  
  // Initialize Fuse.js
  const fuseOptions = useMemo(() => ({
    keys: searchFields.map(field => typeof field === 'string' ? field : String(field)),
    threshold,
    includeScore,
    includeMatches,
    minMatchCharLength,
    ignoreLocation,
    ignoreFieldNorm,
    shouldSort,
    sortFn
  }), [searchFields, threshold, includeScore, includeMatches, minMatchCharLength, ignoreLocation, ignoreFieldNorm, shouldSort, sortFn]);
  
  useEffect(() => {
    fuseRef.current = new Fuse(data, fuseOptions);
  }, [data, fuseOptions]);
  
  // Perform search
  const performSearch = useCallback((searchQuery: string, filters?: SearchFilters) => {
    if (!fuseRef.current) return [];
    
    if (!searchQuery.trim()) {
      return [];
    }
    
    setIsSearching(true);
    
    try {
      let searchResults = fuseRef.current.search(searchQuery);
      
      // Apply additional filters
      if (filters) {
        searchResults = searchResults.filter(result => {
          const item = result.item as any;
          
          if (filters.category && item.category !== filters.category) return false;
          if (filters.type && item.type !== filters.type) return false;
          if (filters.status && item.status !== filters.status) return false;
          if (filters.author && item.author !== filters.author) return false;
          
          if (filters.tags && filters.tags.length > 0) {
            const itemTags = item.tags || [];
            if (!filters.tags.some(tag => itemTags.includes(tag))) return false;
          }
          
          if (filters.dateRange) {
            const itemDate = item.date ? new Date(item.date) : null;
            if (itemDate) {
              if (itemDate < filters.dateRange.start || itemDate > filters.dateRange.end) {
                return false;
              }
            }
          }
          
          return true;
        });
      }
      
      // Apply limit
      if (limit && searchResults.length > limit) {
        searchResults = searchResults.slice(0, limit);
      }
      
      // Add to search history
      const historyItem: SearchHistoryItem = {
        query: searchQuery,
        timestamp: Date.now(),
        resultCount: searchResults.length,
        filters
      };
      
      setSearchHistory(prev => [historyItem, ...prev.slice(0, 49)]); // Keep last 50 searches
      
      // Update recent queries
      setRecentQueries(prev => {
        const updated = [searchQuery, ...prev.filter(q => q !== searchQuery)];
        return updated.slice(0, 10); // Keep last 10 unique queries
      });
      
      return searchResults;
    } finally {
      setIsSearching(false);
    }
  }, [limit]);
  
  // Debounced search function
  const search = useCallback((searchQuery: string, filters?: SearchFilters) => {
    setQuery(searchQuery);
    
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    if (!searchQuery.trim()) {
      setResults([]);
      return [];
    }
    
    debounceRef.current = setTimeout(() => {
      const searchResults = performSearch(searchQuery, filters);
      setResults(searchResults);
    }, debounceMs);
    
    return results; // Return current results immediately
  }, [performSearch, debounceMs, results]);
  
  // Instant search without debounce
  const searchInstant = useCallback((searchQuery: string, filters?: SearchFilters) => {
    setQuery(searchQuery);
    const searchResults = performSearch(searchQuery, filters);
    setResults(searchResults);
    return searchResults;
  }, [performSearch]);
  
  // Clear search
  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
  }, []);
  
  // Get search suggestions based on history
  const getSuggestions = useCallback((currentQuery: string): string[] => {
    if (!currentQuery.trim()) return recentQueries;
    
    const suggestions = searchHistory
      .filter(item => 
        item.query.toLowerCase().includes(currentQuery.toLowerCase()) &&
        item.query !== currentQuery
      )
      .map(item => item.query)
      .slice(0, 5);
    
    return [...new Set(suggestions)]; // Remove duplicates
  }, [searchHistory, recentQueries]);
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);
  
  return {
    query,
    results,
    isSearching,
    search,
    searchInstant,
    clearSearch,
    searchHistory,
    recentQueries,
    getSuggestions
  };
}

// Advanced search hook with multiple data sources
export function useMultiSearch<T = any>(
  sources: Array<{
    name: string;
    data: T[];
    searchFields: (keyof T | string)[];
    weight?: number;
    category?: string;
  }>,
  globalOptions: Partial<SearchOptions<T>> = {}
) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Array<SearchResult<T> & { source: string }>>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeFilters, setActiveFilters] = useState<SearchFilters>({});
  
  const searchInstances = useRef<Map<string, Fuse<T>>>(new Map());
  
  // Initialize search instances for each source
  useEffect(() => {
    sources.forEach(source => {
      const options = {
        keys: source.searchFields.map(field => String(field)),
        threshold: globalOptions.threshold || 0.3,
        includeScore: true,
        includeMatches: globalOptions.includeMatches || false,
        ...globalOptions
      };
      
      searchInstances.current.set(source.name, new Fuse(source.data, options));
    });
  }, [sources, globalOptions]);
  
  // Perform multi-source search
  const search = useCallback(async (searchQuery: string, filters: SearchFilters = {}) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return [];
    }
    
    setQuery(searchQuery);
    setActiveFilters(filters);
    setIsSearching(true);
    
    try {
      const allResults: Array<SearchResult<T> & { source: string }> = [];
      
      // Search each source
      for (const source of sources) {
        const fuse = searchInstances.current.get(source.name);
        if (!fuse) continue;
        
        let sourceResults = fuse.search(searchQuery);
        
        // Apply source weight to scores
        if (source.weight && source.weight !== 1) {
          sourceResults = sourceResults.map(result => ({
            ...result,
            score: result.score ? result.score * (1 / source.weight) : undefined
          }));
        }
        
        // Add source information
        const resultsWithSource = sourceResults.map(result => ({
          ...result,
          source: source.name
        }));
        
        allResults.push(...resultsWithSource);
      }
      
      // Sort by score (if available)
      const sortedResults = allResults.sort((a, b) => {
        if (a.score && b.score) return a.score - b.score;
        return 0;
      });
      
      // Apply limit
      const limitedResults = globalOptions.limit 
        ? sortedResults.slice(0, globalOptions.limit)
        : sortedResults;
      
      setResults(limitedResults);
      return limitedResults;
    } finally {
      setIsSearching(false);
    }
  }, [sources, globalOptions.limit]);
  
  // Group results by source
  const resultsBySource = useMemo(() => {
    return results.reduce((acc, result) => {
      if (!acc[result.source]) {
        acc[result.source] = [];
      }
      acc[result.source].push(result);
      return acc;
    }, {} as Record<string, Array<SearchResult<T> & { source: string }>>);
  }, [results]);
  
  return {
    query,
    results,
    resultsBySource,
    isSearching,
    search,
    activeFilters,
    sources: sources.map(s => s.name)
  };
}

// Hook for search analytics
export function useSearchAnalytics() {
  const [analytics, setAnalytics] = useState({
    totalSearches: 0,
    avgResultsPerSearch: 0,
    topQueries: [] as Array<{ query: string; count: number }>,
    searchTrends: [] as Array<{ date: string; searches: number }>
  });
  
  const trackSearch = useCallback((query: string, resultCount: number) => {
    setAnalytics(prev => {
      const newTotalSearches = prev.totalSearches + 1;
      const newAvgResults = ((prev.avgResultsPerSearch * prev.totalSearches) + resultCount) / newTotalSearches;
      
      // Update top queries
      const queryIndex = prev.topQueries.findIndex(q => q.query === query);
      let newTopQueries = [...prev.topQueries];
      
      if (queryIndex >= 0) {
        newTopQueries[queryIndex].count += 1;
      } else {
        newTopQueries.push({ query, count: 1 });
      }
      
      // Sort and limit top queries
      newTopQueries = newTopQueries
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);
      
      // Update search trends (daily)
      const today = new Date().toISOString().split('T')[0];
      const trendIndex = prev.searchTrends.findIndex(t => t.date === today);
      let newTrends = [...prev.searchTrends];
      
      if (trendIndex >= 0) {
        newTrends[trendIndex].searches += 1;
      } else {
        newTrends.push({ date: today, searches: 1 });
      }
      
      // Keep last 30 days
      newTrends = newTrends
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 30);
      
      return {
        totalSearches: newTotalSearches,
        avgResultsPerSearch: newAvgResults,
        topQueries: newTopQueries,
        searchTrends: newTrends
      };
    });
  }, []);
  
  return { analytics, trackSearch };
}

export default useSearch;