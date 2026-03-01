export interface User {
  id: number;
  email: string;
  name: string;
  role: 'user' | 'designer' | 'content_admin' | 'admin';
  status: 'approved' | 'pending' | 'rejected';
  is_active: number;
  subscription_plan: string;
  downloads_remaining: number;
  balance: number;
  last_active?: string;
}

export interface BusinessProfile {
  id: number;
  user_id: number;
  company_name: string;
  logo_url: string;
  tagline?: string;
  contact_phone?: string;
  contact_email?: string;
  website?: string;
  address?: string;
  designation?: string;
  offer_text?: string;
}

export interface Template {
  id: number;
  designer_id: number;
  name: string;
  category: string;
  tags?: string[];
  description?: string;
  image_urls: string[];
  config: string;
  status: 'draft' | 'pending' | 'approved' | 'published' | 'removed';
  views: number;
  downloads: number;
  is_active: number;
  created_at: string;
}
