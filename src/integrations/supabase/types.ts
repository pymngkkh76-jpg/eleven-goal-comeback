export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      history_entries: {
        Row: {
          created_at: string
          id: string
          motm_name: string
          motm_nation: string
          username: string
          username_key: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          motm_name: string
          motm_nation: string
          username: string
          username_key?: never
        }
        Update: {
          created_at?: string
          id?: string
          motm_name?: string
          motm_nation?: string
          username?: string
          username_key?: never
        }
        Relationships: []
      }
      legend_motm_counts: {
        Row: {
          appearance_count: number
          first_recorded_at: string
          legend_id: string
          motm_name: string
          motm_nation: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appearance_count?: number
          first_recorded_at?: string
          legend_id: string
          motm_name: string
          motm_nation: string
          updated_at?: string
        }
        Update: {
          appearance_count?: number
          first_recorded_at?: string
          legend_id?: string
          motm_name?: string
          motm_nation?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "legend_motm_counts_legend_id_fkey"
            columns: ["legend_id"]
            isOneToOne: false
            referencedRelation: "legends"
            referencedColumns: ["id"]
          },
        ]
      }
      legends: {
        Row: {
          comeback_count: number
          created_at: string
          device_id: string
          favourite_player_name: string
          favourite_player_nation: string
          id: string
          latest_motm_name: string
          latest_motm_nation: string
          legend_name: string
          legend_name_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          comeback_count?: number
          created_at?: string
          device_id: string
          favourite_player_name: string
          favourite_player_nation: string
          id?: string
          latest_motm_name: string
          latest_motm_nation: string
          legend_name: string
          legend_name_key: string
          updated_at?: string
        }
        Update: {
          comeback_count?: number
          created_at?: string
          device_id?: string
          favourite_player_name?: string
          favourite_player_nation?: string
          id?: string
          latest_motm_name?: string
          latest_motm_nation?: string
          legend_name?: string
          legend_name_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      mp_live_penalties: {
        Row: {
          attack_side: string
          created_at: string
          event_index: number
          event_kind: string
          generation: number
          minute: number
          outcome: string | null
          resolved_at: string | null
          room_id: string
          taker_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attack_side: string
          created_at?: string
          event_index: number
          event_kind: string
          generation: number
          minute: number
          outcome?: string | null
          resolved_at?: string | null
          room_id: string
          taker_id?: string | null
          updated_at?: string
        }
        Update: {
          attack_side?: string
          created_at?: string
          event_index?: number
          event_kind?: string
          generation?: number
          minute?: number
          outcome?: string | null
          resolved_at?: string | null
          room_id?: string
          taker_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mp_live_penalties_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "mp_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      mp_live_penalty_choices: {
        Row: {
          created_at: string
          direction: string
          event_index: number
          generation: number
          room_id: string
          side: string
          taker_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direction: string
          event_index: number
          generation: number
          room_id: string
          side: string
          taker_id?: string | null
        }
        Update: {
          created_at?: string
          direction?: string
          event_index?: number
          generation?: number
          room_id?: string
          side?: string
          taker_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mp_live_penalty_choices_room_id_generation_event_index_fkey"
            columns: ["room_id", "generation", "event_index"]
            isOneToOne: false
            referencedRelation: "mp_live_penalties"
            referencedColumns: ["room_id", "generation", "event_index"]
          },
        ]
      }
      mp_matches: {
        Row: {
          created_at: string
          generation: number
          guest_name: string
          guest_player: string
          guest_score: number
          host_name: string
          host_player: string
          host_score: number
          id: string
          motm_name: string | null
          motm_nation: string | null
          room_id: string
          winner_player: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          generation?: number
          guest_name: string
          guest_player: string
          guest_score: number
          host_name: string
          host_player: string
          host_score: number
          id?: string
          motm_name?: string | null
          motm_nation?: string | null
          room_id: string
          winner_player?: string | null
        }
        Update: {
          created_at?: string
          generation?: number
          guest_name?: string
          guest_player?: string
          guest_score?: number
          host_name?: string
          host_player?: string
          host_score?: number
          id?: string
          motm_name?: string | null
          motm_nation?: string | null
          room_id?: string
          winner_player?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mp_matches_guest_player_fkey"
            columns: ["guest_player"]
            isOneToOne: false
            referencedRelation: "mp_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mp_matches_host_player_fkey"
            columns: ["host_player"]
            isOneToOne: false
            referencedRelation: "mp_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mp_matches_winner_player_fkey"
            columns: ["winner_player"]
            isOneToOne: false
            referencedRelation: "mp_players"
            referencedColumns: ["id"]
          },
        ]
      }
      mp_picks: {
        Row: {
          created_at: string
          device_id: string
          id: string
          player_id: string
          room_id: string
          round: number
          slot: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          id?: string
          player_id: string
          room_id: string
          round: number
          slot: string
        }
        Update: {
          created_at?: string
          device_id?: string
          id?: string
          player_id?: string
          room_id?: string
          round?: number
          slot?: string
        }
        Relationships: [
          {
            foreignKeyName: "mp_picks_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "mp_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      mp_player_stars: {
        Row: {
          appearance_count: number
          first_recorded_at: string
          player_id: string
          star_name: string
          star_nation: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appearance_count?: number
          first_recorded_at?: string
          player_id: string
          star_name: string
          star_nation: string
          updated_at?: string
        }
        Update: {
          appearance_count?: number
          first_recorded_at?: string
          player_id?: string
          star_name?: string
          star_nation?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mp_player_stars_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "mp_players"
            referencedColumns: ["id"]
          },
        ]
      }
      mp_players: {
        Row: {
          best_streak: number
          created_at: string
          current_streak: number
          device_id: string
          draws: number
          fav_player_name: string | null
          fav_player_nation: string | null
          games: number
          id: string
          losses: number
          permanent_name: string
          permanent_name_key: string
          updated_at: string
          wins: number
        }
        ComputedFields: never
        Insert: {
          best_streak?: number
          created_at?: string
          current_streak?: number
          device_id: string
          draws?: number
          fav_player_name?: string | null
          fav_player_nation?: string | null
          games?: number
          id?: string
          losses?: number
          permanent_name: string
          permanent_name_key: string
          updated_at?: string
          wins?: number
        }
        Update: {
          best_streak?: number
          created_at?: string
          current_streak?: number
          device_id?: string
          draws?: number
          fav_player_name?: string | null
          fav_player_nation?: string | null
          games?: number
          id?: string
          losses?: number
          permanent_name?: string
          permanent_name_key?: string
          updated_at?: string
          wins?: number
        }
        Relationships: []
      }
      mp_rooms: {
        Row: {
          code: string
          created_at: string
          generation: number
          guest_device: string | null
          guest_name: string | null
          guest_seen_at: string | null
          host_device: string
          host_name: string
          host_seen_at: string | null
          id: string
          mode: string
          rematch_request_id: string | null
          rematch_requested_at: string | null
          rematch_requests: number
          started_at: string | null
          status: string
          team_ids: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          generation?: number
          guest_device?: string | null
          guest_name?: string | null
          guest_seen_at?: string | null
          host_device: string
          host_name: string
          host_seen_at?: string | null
          id?: string
          mode?: string
          rematch_request_id?: string | null
          rematch_requested_at?: string | null
          rematch_requests?: number
          started_at?: string | null
          status?: string
          team_ids?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          generation?: number
          guest_device?: string | null
          guest_name?: string | null
          guest_seen_at?: string | null
          host_device?: string
          host_name?: string
          host_seen_at?: string | null
          id?: string
          mode?: string
          rematch_request_id?: string | null
          rematch_requested_at?: string | null
          rematch_requests?: number
          started_at?: string | null
          status?: string
          team_ids?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      mp_shootout_choices: {
        Row: {
          created_at: string
          direction: string
          generation: number
          kick_index: number
          room_id: string
          side: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direction: string
          generation: number
          kick_index: number
          room_id: string
          side: string
        }
        Update: {
          created_at?: string
          direction?: string
          generation?: number
          kick_index?: number
          room_id?: string
          side?: string
        }
        Relationships: [
          {
            foreignKeyName: "mp_shootout_choices_room_id_generation_fkey"
            columns: ["room_id", "generation"]
            isOneToOne: false
            referencedRelation: "mp_shootouts"
            referencedColumns: ["room_id", "generation"]
          },
        ]
      }
      mp_shootouts: {
        Row: {
          created_at: string
          first_side: string
          generation: number
          guest_takers: Json | null
          host_takers: Json | null
          kick_count: number
          kicks: NonNullable<Json>
          room_id: string
          updated_at: string
          winner: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          first_side: string
          generation: number
          guest_takers?: Json | null
          host_takers?: Json | null
          kick_count?: number
          kicks?: NonNullable<Json>
          room_id: string
          updated_at?: string
          winner?: string | null
        }
        Update: {
          created_at?: string
          first_side?: string
          generation?: number
          guest_takers?: Json | null
          host_takers?: Json | null
          kick_count?: number
          kicks?: NonNullable<Json>
          room_id?: string
          updated_at?: string
          winner?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mp_shootouts_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "mp_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      mp_apply_star: {
        Args: { _name: string; _nation: string; _player: string }
        Returns: undefined
      }
      mp_create_room: {
        Args: { _code: string; _device: string; _mode?: string; _name: string }
        Returns: Json
      }
      mp_join_room: {
        Args: { _code: string; _device: string; _name: string }
        Returns: Json
      }
      mp_pick_generation: {
        Args: {
          _device: string
          _generation: number
          _player_id: string
          _room: string
          _round: number
          _shared: boolean
          _slot: string
        }
        Returns: Json
      }
      mp_record_generation: {
        Args: {
          _generation?: number
          _guest_device: string
          _guest_name: string
          _guest_score: number
          _guest_star_name?: string
          _guest_star_nation?: string
          _host_device: string
          _host_name: string
          _host_score: number
          _host_star_name?: string
          _host_star_nation?: string
          _room: string
          _winner: string
        }
        Returns: Json
      }
      mp_record_match: {
        Args: {
          _guest_device: string
          _guest_name: string
          _guest_score: number
          _guest_star_name?: string
          _guest_star_nation?: string
          _host_device: string
          _host_name: string
          _host_score: number
          _host_star_name?: string
          _host_star_nation?: string
          _room: string
          _winner: string
        }
        Returns: Json
      }
      mp_register_player: {
        Args: { _device: string; _name: string }
        Returns: Json
      }
      mp_rematch: {
        Args: {
          _action: string
          _device: string
          _generation: number
          _request: string
          _room: string
          _teams?: Json
        }
        Returns: Json
      }
      mp_room_snapshot: {
        Args: { _device: string; _room: string }
        Returns: Json
      }
      mp_start_draft: {
        Args: { _device: string; _room: string; _team_ids: Json }
        Returns: Json
      }
      mp_submit_pick: {
        Args: {
          _device: string
          _player_id: string
          _room: string
          _round: number
          _shared?: boolean
          _slot: string
        }
        Returns: Json
      }
      mp_timeout_pick: {
        Args: {
          _candidates: Json
          _device: string
          _room: string
          _round: number
        }
        Returns: Json
      }
      record_comeback: {
        Args: {
          _device_id: string
          _legend_name: string
          _motm_name: string
          _motm_nation: string
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
