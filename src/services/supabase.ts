import { createClient } from "@supabase/supabase-js";

// Safe lazy loading pattern for Supabase credentials in compliance with environmental safeguards
const SUPABASE_URL = ((import.meta as any).env?.VITE_SUPABASE_URL as string) || "";
const SUPABASE_ANON_KEY = ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string) || "";

export const isSupabaseConfigured = !!(SUPABASE_URL && SUPABASE_ANON_KEY);

// Define type for real-time user database schema
export interface SupabaseUserRecord {
  id: string; // UUID
  full_name: string;
  username: string;
  email: string;
  avatar_url: string;
  role: "manager" | "admin" | "moderator";
  subscription_tier: "free" | "pro";
  created_at: string;
  updated_at: string;
  last_login: string;
}

// Simulated standard PostgreSQL Database Table
const MOCK_USERS_STORAGE_KEY = "wc_supabase_simulated_users";
const DEFAULT_MOCK_USER_DB: SupabaseUserRecord[] = [
  {
    id: "6e2ae267-2f63-4a00-ab35-26372bf9ca1a",
    full_name: "Alex Morgan",
    username: "alex_morgan",
    email: "zypher464@gmail.com",
    avatar_url: "https://api.dicebear.com/7.x/adventurer/svg?seed=alex",
    role: "manager",
    subscription_tier: "free",
    created_at: "2026-06-01T12:00:00Z",
    updated_at: "2026-06-07T11:57:00Z",
    last_login: "2026-06-07T11:57:00Z"
  },
  {
    id: "aef93b48-1188-4903-bbbe-e249b1a03e1a",
    full_name: "Aidan Sterling",
    username: "aidan_gold",
    email: "aidan@fantasy.io",
    avatar_url: "https://api.dicebear.com/7.x/adventurer/svg?seed=aidan",
    role: "admin",
    subscription_tier: "pro",
    created_at: "2026-05-15T09:30:00Z",
    updated_at: "2026-06-07T10:00:00Z",
    last_login: "2026-06-07T10:00:00Z"
  }
];

// Helper to interact with the simulated PostgreSQL Database
export const getSimulatedUsersDB = (): SupabaseUserRecord[] => {
  const data = localStorage.getItem(MOCK_USERS_STORAGE_KEY);
  if (!data) {
    localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(DEFAULT_MOCK_USER_DB));
    return DEFAULT_MOCK_USER_DB;
  }
  return JSON.parse(data);
};

export const saveSimulatedUsersDB = (db: SupabaseUserRecord[]) => {
  localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(db));
};

// Initialize Supabase Client if configured
export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// Simulated Mailbox system for testing forgot-password and sign-up activation emails directly in-app
export interface OutboxEmail {
  id: string;
  to: string;
  subject: string;
  htmlContent: string;
  sentAt: string;
  type: "verification" | "reset";
  token: string;
}

const OUTBOX_STORAGE_KEY = "wc_simulated_outbox";
export const getSimulatedOutbox = (): OutboxEmail[] => {
  const data = localStorage.getItem(OUTBOX_STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const sendSimulatedEmail = (to: string, subject: string, type: "verification" | "reset", token: string, htmlContent: string) => {
  const outbox = getSimulatedOutbox();
  const newEmail: OutboxEmail = {
    id: `email-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    to,
    subject,
    htmlContent,
    sentAt: new Date().toISOString(),
    type,
    token
  };
  localStorage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify([newEmail, ...outbox]));
  
  // Custom event to trigger immediate visual updates in Developer Sandbox widgets
  window.dispatchEvent(new CustomEvent("wc_new_simulated_email", { detail: newEmail }));
};

export const clearSimulatedOutbox = () => {
  localStorage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify([]));
  window.dispatchEvent(new CustomEvent("wc_new_simulated_email"));
};
