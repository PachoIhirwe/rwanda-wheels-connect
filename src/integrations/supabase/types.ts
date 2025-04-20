export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      agreement_records: {
        Row: {
          agreement_document_url: string | null
          booking_id: string
          created_at: string | null
          id: string
          notes: string | null
          owner_signed: boolean | null
          renter_signed: boolean | null
          signed_date: string | null
          updated_at: string | null
        }
        Insert: {
          agreement_document_url?: string | null
          booking_id: string
          created_at?: string | null
          id?: string
          notes?: string | null
          owner_signed?: boolean | null
          renter_signed?: boolean | null
          signed_date?: string | null
          updated_at?: string | null
        }
        Update: {
          agreement_document_url?: string | null
          booking_id?: string
          created_at?: string | null
          id?: string
          notes?: string | null
          owner_signed?: boolean | null
          renter_signed?: boolean | null
          signed_date?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agreement_records_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      approval_logs: {
        Row: {
          action: string
          admin_id: string
          created_at: string | null
          entity_id: string
          entity_type: string
          id: string
          note: string | null
        }
        Insert: {
          action: string
          admin_id: string
          created_at?: string | null
          entity_id: string
          entity_type: string
          id?: string
          note?: string | null
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string | null
          entity_id?: string
          entity_type?: string
          id?: string
          note?: string | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          agreement_signed: boolean | null
          car_id: string
          created_at: string | null
          end_date: string
          id: string
          payment_method: string | null
          renter_id: string
          start_date: string
          status: string | null
          total_price: number
          updated_at: string | null
        }
        Insert: {
          agreement_signed?: boolean | null
          car_id: string
          created_at?: string | null
          end_date: string
          id?: string
          payment_method?: string | null
          renter_id: string
          start_date: string
          status?: string | null
          total_price: number
          updated_at?: string | null
        }
        Update: {
          agreement_signed?: boolean | null
          car_id?: string
          created_at?: string | null
          end_date?: string
          id?: string
          payment_method?: string | null
          renter_id?: string
          start_date?: string
          status?: string | null
          total_price?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_car_id_fkey"
            columns: ["car_id"]
            isOneToOne: false
            referencedRelation: "cars"
            referencedColumns: ["id"]
          },
        ]
      }
      car_images: {
        Row: {
          car_id: string | null
          created_at: string | null
          id: string
          image_url: string
          updated_at: string | null
        }
        Insert: {
          car_id?: string | null
          created_at?: string | null
          id?: string
          image_url: string
          updated_at?: string | null
        }
        Update: {
          car_id?: string | null
          created_at?: string | null
          id?: string
          image_url?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "car_images_car_id_fkey"
            columns: ["car_id"]
            isOneToOne: false
            referencedRelation: "cars"
            referencedColumns: ["id"]
          },
        ]
      }
      cars: {
        Row: {
          available: boolean | null
          created_at: string | null
          description: string | null
          fuel: string | null
          id: string
          image_url: string | null
          location: string
          make: string
          model: string
          monthly_discount_enabled: boolean | null
          monthly_discount_percentage: number | null
          owner_id: string
          price_per_day: number
          rejection_note: string | null
          seats: string | null
          transmission: string | null
          updated_at: string | null
          year: number
        }
        Insert: {
          available?: boolean | null
          created_at?: string | null
          description?: string | null
          fuel?: string | null
          id?: string
          image_url?: string | null
          location: string
          make: string
          model: string
          monthly_discount_enabled?: boolean | null
          monthly_discount_percentage?: number | null
          owner_id: string
          price_per_day: number
          rejection_note?: string | null
          seats?: string | null
          transmission?: string | null
          updated_at?: string | null
          year: number
        }
        Update: {
          available?: boolean | null
          created_at?: string | null
          description?: string | null
          fuel?: string | null
          id?: string
          image_url?: string | null
          location?: string
          make?: string
          model?: string
          monthly_discount_enabled?: boolean | null
          monthly_discount_percentage?: number | null
          owner_id?: string
          price_per_day?: number
          rejection_note?: string | null
          seats?: string | null
          transmission?: string | null
          updated_at?: string | null
          year?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          first_name: string | null
          id: string
          id_verified: boolean | null
          last_name: string | null
          license_verified: boolean | null
          phone: string | null
          updated_at: string | null
          user_type: string | null
        }
        Insert: {
          created_at?: string | null
          first_name?: string | null
          id: string
          id_verified?: boolean | null
          last_name?: string | null
          license_verified?: boolean | null
          phone?: string | null
          updated_at?: string | null
          user_type?: string | null
        }
        Update: {
          created_at?: string | null
          first_name?: string | null
          id?: string
          id_verified?: boolean | null
          last_name?: string | null
          license_verified?: boolean | null
          phone?: string | null
          updated_at?: string | null
          user_type?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      limited_profiles: {
        Row: {
          created_at: string | null
          first_name: string | null
          id: string | null
          last_name: string | null
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          first_name?: string | null
          id?: string | null
          last_name?: string | null
          phone?: never
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          first_name?: string | null
          id?: string | null
          last_name?: string | null
          phone?: never
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      can_update_car_status: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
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

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
