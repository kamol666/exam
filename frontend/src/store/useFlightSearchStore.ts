import { create } from 'zustand';

import { FlightDto, FlightSearchRequest, FlightSearchResponse } from '../types';

interface FlightSearchState {
  lastRequest: FlightSearchRequest | null;
  loading: boolean;
  results: FlightSearchResponse | null;
  search: (params: FlightSearchRequest, fetcher: (params: FlightSearchRequest) => Promise<FlightSearchResponse>) => Promise<void>;
  clear: () => void;
}

export const useFlightSearchStore = create<FlightSearchState>((set) => ({
  lastRequest: null,
  loading: false,
  results: null,
  async search(params, fetcher) {
    set({ loading: true });
    try {
      const data = await fetcher(params);
      set({ results: data, lastRequest: params });
    } finally {
      set({ loading: false });
    }
  },
  clear() {
    set({ results: null, lastRequest: null });
  },
}));

export const flattenFlights = (results: FlightSearchResponse | null): FlightDto[] => {
  if (!results) return [];
  return [...results.outbound, ...results.inbound];
};
