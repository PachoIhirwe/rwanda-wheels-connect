
export interface Profile {
  first_name: string;
  last_name: string;
  email: string;
}

export interface CarListing {
  id: string;
  make: string;
  model: string;
  year: number;
  owner_id: string;
  created_at: string;
  image_url: string | null;
  price_per_day: number;
  location: string;
  available: boolean | null;
  owner: Profile | null;
}

export interface BookingRequest {
  id: string;
  car_id: string;
  renter_id: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
  created_at: string;
  car: {
    make: string;
    model: string;
    year: number;
    image_url: string | null;
  };
  renter: Profile | null;
}
