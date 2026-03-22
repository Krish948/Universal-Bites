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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: [
          {
            foreignKeyName: "app_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feedbacks: {
        Row: {
          created_at: string
          feedback_type: string
          id: string
          message: string
          status: string
          suggested_category: string | null
          suggested_price: number | null
          updated_at: string
          user_id: string
          user_name: string
        }
        Insert: {
          created_at?: string
          feedback_type: string
          id: string
          message: string
          status: string
          suggested_category?: string | null
          suggested_price?: number | null
          updated_at?: string
          user_id: string
          user_name: string
        }
        Update: {
          created_at?: string
          feedback_type?: string
          id?: string
          message?: string
          status?: string
          suggested_category?: string | null
          suggested_price?: number | null
          updated_at?: string
          user_id?: string
          user_name?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: number
          item_category: string | null
          item_id: string
          item_image: string | null
          item_is_veg: boolean | null
          item_name: string
          item_price: number
          order_id: string
          quantity: number
        }
        Insert: {
          id?: number
          item_category?: string | null
          item_id: string
          item_image?: string | null
          item_is_veg?: boolean | null
          item_name: string
          item_price: number
          order_id: string
          quantity: number
        }
        Update: {
          id?: number
          item_category?: string | null
          item_id?: string
          item_image?: string | null
          item_is_veg?: boolean | null
          item_name?: string
          item_price?: number
          order_id?: string
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          coupon_applied: string | null
          created_at: string
          discount: number
          estimated_time: number
          id: string
          ordered_for_email: string | null
          ordered_for_name: string | null
          payment_mode: string
          placed_at: string
          placed_by_email: string | null
          placed_by_role: string | null
          placed_by_user_id: string | null
          queue_position: number
          rating: number | null
          review: string | null
          stage_updated_at: string
          status: string
          token_number: number
          total: number
          updated_at: string
        }
        Insert: {
          coupon_applied?: string | null
          created_at?: string
          discount?: number
          estimated_time?: number
          id: string
          ordered_for_email?: string | null
          ordered_for_name?: string | null
          payment_mode: string
          placed_at?: string
          placed_by_email?: string | null
          placed_by_role?: string | null
          placed_by_user_id?: string | null
          queue_position?: number
          rating?: number | null
          review?: string | null
          stage_updated_at?: string
          status: string
          token_number: number
          total?: number
          updated_at?: string
        }
        Update: {
          coupon_applied?: string | null
          created_at?: string
          discount?: number
          estimated_time?: number
          id?: string
          ordered_for_email?: string | null
          ordered_for_name?: string | null
          payment_mode?: string
          placed_at?: string
          placed_by_email?: string | null
          placed_by_role?: string | null
          placed_by_user_id?: string | null
          queue_position?: number
          rating?: number | null
          review?: string | null
          stage_updated_at?: string
          status?: string
          token_number?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_placed_by_user_id_fkey"
            columns: ["placed_by_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          role: "student" | "admin"
          approval_status: "pending" | "approved" | "rejected"
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          role?: "student" | "admin"
          approval_status?: "pending" | "approved" | "rejected"
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          role?: "student" | "admin"
          approval_status?: "pending" | "approved" | "rejected"
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      wallet_accounts: {
        Row: {
          balance: number
          default_payment_mode: string
          updated_at: string
          user_email: string
        }
        Insert: {
          balance?: number
          default_payment_mode?: string
          updated_at?: string
          user_email: string
        }
        Update: {
          balance?: number
          default_payment_mode?: string
          updated_at?: string
          user_email?: string
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          amount: number
          created_at: string
          id: string
          order_id: string | null
          reason: string
          tx_type: string
          user_email: string
        }
        Insert: {
          amount: number
          created_at?: string
          id: string
          order_id?: string | null
          reason: string
          tx_type: string
          user_email: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          order_id?: string | null
          reason?: string
          tx_type?: string
          user_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_items: {
        Row: {
          id: string
          name: string
          price: number
          category: string
          available: boolean
          image: string | null
          calories: number | null
          protein: number | null
          fats: number | null
          is_veg: boolean
          is_daily_special: boolean
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          price: number
          category: string
          available?: boolean
          image?: string | null
          calories?: number | null
          protein?: number | null
          fats?: number | null
          is_veg?: boolean
          is_daily_special?: boolean
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          price?: number
          category?: string
          available?: boolean
          image?: string | null
          calories?: number | null
          protein?: number | null
          fats?: number | null
          is_veg?: boolean
          is_daily_special?: boolean
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      approval_status: "pending" | "approved" | "rejected"
      app_role: "student" | "admin"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      approval_status: ["pending", "approved", "rejected"],
      app_role: ["student", "admin"],
    },
  },
} as const
