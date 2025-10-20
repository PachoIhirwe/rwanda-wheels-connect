-- Create agreement_records table for tracking user agreements
CREATE TABLE public.agreement_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
  agreement_type TEXT NOT NULL CHECK (agreement_type IN ('owner', 'renter')),
  accepted_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.agreement_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own agreements"
  ON public.agreement_records FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own agreements"
  ON public.agreement_records FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create approval_logs table for tracking approval actions
CREATE TABLE public.approval_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type TEXT NOT NULL CHECK (entity_type IN ('car', 'booking')),
  entity_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('approved', 'rejected')),
  note TEXT,
  admin_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.approval_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all logs"
  ON public.approval_logs FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert logs"
  ON public.approval_logs FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));