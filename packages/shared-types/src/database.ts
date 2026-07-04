export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          username: string;
          created_at: string;
          updated_at: string;
          is_banned: boolean;
          ban_reason: string | null;
          ban_expires_at: string | null;
          is_admin: boolean;
        };
        Insert: {
          id?: string;
          email: string;
          username: string;
          created_at?: string;
          updated_at?: string;
          is_banned?: boolean;
          ban_reason?: string | null;
          ban_expires_at?: string | null;
          is_admin?: boolean;
        };
        Update: {
          id?: string;
          email?: string;
          username?: string;
          created_at?: string;
          updated_at?: string;
          is_banned?: boolean;
          ban_reason?: string | null;
          ban_expires_at?: string | null;
          is_admin?: boolean;
        };
      };
      profiles: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string | null;
          level: number;
          xp: number;
          coins: number;
          total_races: number;
          total_wins: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          avatar_url?: string | null;
          level?: number;
          xp?: number;
          coins?: number;
          total_races?: number;
          total_wins?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          avatar_url?: string | null;
          level?: number;
          xp?: number;
          coins?: number;
          total_races?: number;
          total_wins?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      vehicles: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          model_url: string;
          thumbnail_url: string | null;
          stats: Json;
          unlock_level: number;
          price_coins: number;
          is_premium: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          model_url: string;
          thumbnail_url?: string | null;
          stats?: Json;
          unlock_level?: number;
          price_coins?: number;
          is_premium?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          model_url?: string;
          thumbnail_url?: string | null;
          stats?: Json;
          unlock_level?: number;
          price_coins?: number;
          is_premium?: boolean;
          created_at?: string;
        };
      };
      user_vehicles: {
        Row: {
          id: string;
          user_id: string;
          vehicle_id: string;
          is_equipped: boolean;
          customizations: Json;
          acquired_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          vehicle_id: string;
          is_equipped?: boolean;
          customizations?: Json;
          acquired_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          vehicle_id?: string;
          is_equipped?: boolean;
          customizations?: Json;
          acquired_at?: string;
        };
      };
      magical_abilities: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          icon_url: string | null;
          type: string;
          cooldown_ms: number;
          duration_ms: number | null;
          effect: Json;
          unlock_level: number;
          price_coins: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          icon_url?: string | null;
          type: string;
          cooldown_ms: number;
          duration_ms?: number | null;
          effect?: Json;
          unlock_level?: number;
          price_coins?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          icon_url?: string | null;
          type?: string;
          cooldown_ms?: number;
          duration_ms?: number | null;
          effect?: Json;
          unlock_level?: number;
          price_coins?: number;
          created_at?: string;
        };
      };
      user_abilities: {
        Row: {
          id: string;
          user_id: string;
          ability_id: string;
          is_equipped: boolean;
          acquired_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          ability_id: string;
          is_equipped?: boolean;
          acquired_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          ability_id?: string;
          is_equipped?: boolean;
          acquired_at?: string;
        };
      };
      tracks: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          thumbnail_url: string | null;
          model_url: string;
          difficulty: string;
          lap_count: number;
          best_lap_time_ms: number | null;
          unlock_level: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          thumbnail_url?: string | null;
          model_url: string;
          difficulty: string;
          lap_count?: number;
          best_lap_time_ms?: number | null;
          unlock_level?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          thumbnail_url?: string | null;
          model_url?: string;
          difficulty?: string;
          lap_count?: number;
          best_lap_time_ms?: number | null;
          unlock_level?: number;
          is_active?: boolean;
          created_at?: string;
        };
      };
      tournaments: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          banner_url: string | null;
          track_id: string;
          max_participants: number;
          entry_fee_coins: number;
          prize_pool_coins: number;
          start_time: string;
          end_time: string;
          status: string;
          rules: Json;
          tournament_code: string;
          commentator_code: string;
          spectator_code: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          banner_url?: string | null;
          track_id: string;
          max_participants: number;
          entry_fee_coins?: number;
          prize_pool_coins?: number;
          start_time: string;
          end_time: string;
          status?: string;
          rules?: Json;
          tournament_code: string;
          commentator_code: string;
          spectator_code: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          banner_url?: string | null;
          track_id?: string;
          max_participants?: number;
          entry_fee_coins?: number;
          prize_pool_coins?: number;
          start_time?: string;
          end_time?: string;
          status?: string;
          rules?: Json;
          tournament_code?: string;
          commentator_code?: string;
          spectator_code?: string;
          created_at?: string;
        };
      };
      tournament_participants: {
        Row: {
          id: string;
          tournament_id: string;
          user_id: string;
          vehicle_id: string;
          joined_at: string;
        };
        Insert: {
          id?: string;
          tournament_id: string;
          user_id: string;
          vehicle_id: string;
          joined_at?: string;
        };
        Update: {
          id?: string;
          tournament_id?: string;
          user_id?: string;
          vehicle_id?: string;
          joined_at?: string;
        };
      };
      matches: {
        Row: {
          id: string;
          tournament_id: string | null;
          track_id: string;
          room_id: string;
          status: string;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tournament_id?: string | null;
          track_id: string;
          room_id: string;
          status?: string;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          tournament_id?: string | null;
          track_id?: string;
          room_id?: string;
          status?: string;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
      };
      match_participants: {
        Row: {
          id: string;
          match_id: string;
          user_id: string;
          vehicle_id: string;
          final_position: number | null;
          finish_time_ms: number | null;
          did_finish: boolean;
          disconnection_time: string | null;
        };
        Insert: {
          id?: string;
          match_id: string;
          user_id: string;
          vehicle_id: string;
          final_position?: number | null;
          finish_time_ms?: number | null;
          did_finish?: boolean;
          disconnection_time?: string | null;
        };
        Update: {
          id?: string;
          match_id?: string;
          user_id?: string;
          vehicle_id?: string;
          final_position?: number | null;
          finish_time_ms?: number | null;
          did_finish?: boolean;
          disconnection_time?: string | null;
        };
      };
      leaderboards: {
        Row: {
          id: string;
          track_id: string | null;
          type: string;
          period: string;
          entries: Json;
          last_updated_at: string;
        };
        Insert: {
          id?: string;
          track_id?: string | null;
          type: string;
          period: string;
          entries?: Json;
          last_updated_at?: string;
        };
        Update: {
          id?: string;
          track_id?: string | null;
          type?: string;
          period?: string;
          entries?: Json;
          last_updated_at?: string;
        };
      };
      rooms: {
        Row: {
          id: string;
          host_id: string;
          track_id: string;
          max_players: number;
          current_players: number;
          status: string;
          settings: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          host_id: string;
          track_id: string;
          max_players?: number;
          current_players?: number;
          status?: string;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          host_id?: string;
          track_id?: string;
          max_players?: number;
          current_players?: number;
          status?: string;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      room_participants: {
        Row: {
          id: string;
          room_id: string;
          user_id: string;
          vehicle_id: string;
          is_ready: boolean;
          joined_at: string;
        };
        Insert: {
          id?: string;
          room_id: string;
          user_id: string;
          vehicle_id: string;
          is_ready?: boolean;
          joined_at?: string;
        };
        Update: {
          id?: string;
          room_id?: string;
          user_id?: string;
          vehicle_id?: string;
          is_ready?: boolean;
          joined_at?: string;
        };
      };
      friends: {
        Row: {
          id: string;
          user_id: string;
          friend_id: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          friend_id: string;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          friend_id?: string;
          status?: string;
          created_at?: string;
        };
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          amount: number;
          description: string | null;
          related_item_type: string | null;
          related_item_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          amount: number;
          description?: string | null;
          related_item_type?: string | null;
          related_item_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          amount?: number;
          description?: string | null;
          related_item_type?: string | null;
          related_item_id?: string | null;
          created_at?: string;
        };
      };
      admin_logs: {
        Row: {
          id: string;
          admin_id: string;
          action: string;
          target_type: string | null;
          target_id: string | null;
          details: Json;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          admin_id: string;
          action: string;
          target_type?: string | null;
          target_id?: string | null;
          details?: Json;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          admin_id?: string;
          action?: string;
          target_type?: string | null;
          target_id?: string | null;
          details?: Json;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
      };
      user_settings: {
        Row: {
          id: string;
          graphics: Json;
          audio: Json;
          controls: Json;
          camera: Json;
          gameplay: Json;
          accessibility: Json;
          network: Json;
          updated_at: string;
        };
        Insert: {
          id: string;
          graphics?: Json;
          audio?: Json;
          controls?: Json;
          camera?: Json;
          gameplay?: Json;
          accessibility?: Json;
          network?: Json;
          updated_at?: string;
        };
        Update: {
          id?: string;
          graphics?: Json;
          audio?: Json;
          controls?: Json;
          camera?: Json;
          gameplay?: Json;
          accessibility?: Json;
          network?: Json;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      log_admin_action: {
        Args: {
          p_action: string;
          p_target_type?: string | null;
          p_target_id?: string | null;
          p_details?: Json;
        };
        Returns: string;
      };
      is_admin_user: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
