export type Role = 'USER' | 'ADMIN' | 'SUPER_ADMIN';

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: Role;
  createdAt: string;
}

export interface AirportSummary {
  id: string;
  name: string;
  code: string;
  city: {
    id: string;
    name: string;
    country: {
      id: string;
      name: string;
      code: string;
    };
  };
}

export interface FlightDto {
  id: string;
  flightNumber: string;
  departureTime: string;
  arrivalTime: string;
  basePrice: number;
  availableEconomy: number;
  availableBusiness: number;
  availableVip: number;
  plane: {
    id: string;
    name: string;
    code: string;
  };
  departureAirport: AirportSummary;
  arrivalAirport: AirportSummary;
}

export type TravelClass = 'ECONOMY' | 'BUSINESS' | 'VIP';

export interface FlightSearchRequest {
  fromAirportId: string;
  toAirportId: string;
  departureDate: string;
  returnDate?: string;
  travelClass?: TravelClass;
  roundTrip?: boolean;
}

export interface FlightSearchResponse {
  outbound: FlightDto[];
  inbound: FlightDto[];
}

export interface PassengerInput {
  fullName: string;
  travelClass: TravelClass;
  seatId?: string;
}

export interface BookingDto {
  id: string;
  referenceCode: string;
  status: string;
  totalPrice: number;
  passengersCount: number;
  createdAt: string;
  flight: FlightDto;
  tickets: Array<{
    id: string;
    passenger: string;
    travelClass: TravelClass;
    status: string;
    price: number;
    seat?: {
      id: string;
      seatNumber: string;
      travelClass: TravelClass;
    };
  }>;
}

export interface LoyaltyAccountDto {
  id: string;
  points: number;
  tier: string;
  transactions: Array<{
    id: string;
    type: string;
    points: number;
    description?: string;
    createdAt: string;
  }>;
}

export interface NewsDto {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  isPublished: boolean;
  publishedAt?: string | null;
  createdAt: string;
}

export interface ReviewDto {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
  };
}
