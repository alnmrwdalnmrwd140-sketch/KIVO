export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; display_name: string | null; created_at: string; updated_at: string };
        Insert: { id: string; display_name?: string | null; created_at?: string; updated_at?: string };
        Update: { display_name?: string | null; updated_at?: string };
        Relationships: [];
      };
      tasks: {
        Row: { id: string; user_id: string; title: string; is_done: boolean; created_at: string; updated_at: string };
        Insert: { id?: string; user_id: string; title: string; is_done?: boolean; created_at?: string; updated_at?: string };
        Update: { title?: string; is_done?: boolean; updated_at?: string };
        Relationships: [];
      };
      projects: {
        Row: { id: string; user_id: string; name: string; description: string | null; status: "active" | "paused" | "completed" | "archived"; created_at: string; updated_at: string };
        Insert: { id?: string; user_id: string; name: string; description?: string | null; status?: "active" | "paused" | "completed" | "archived"; created_at?: string; updated_at?: string };
        Update: { name?: string; description?: string | null; status?: "active" | "paused" | "completed" | "archived"; updated_at?: string };
        Relationships: [];
      };
      finance_entries: {
        Row: { id: string; user_id: string; entry_type: "income" | "expense"; amount: number; currency_code: string; description: string; occurred_on: string; created_at: string };
        Insert: { id?: string; user_id: string; entry_type: "income" | "expense"; amount: number; currency_code: string; description: string; occurred_on?: string; created_at?: string };
        Update: { entry_type?: "income" | "expense"; amount?: number; currency_code?: string; description?: string; occurred_on?: string };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
