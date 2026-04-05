-- Add approval_status to organizations
ALTER TABLE public.organizations 
ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'pending' 
CHECK (approval_status IN ('pending', 'approved', 'rejected'));

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_organizations_approval_status ON public.organizations(approval_status);
