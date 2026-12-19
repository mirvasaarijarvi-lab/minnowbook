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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      access_code_redemptions: {
        Row: {
          access_code_id: string
          granted_tier: string
          granted_until: string
          id: string
          is_active: boolean
          redeemed_at: string
          redeemed_by: string
          revoked_at: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          access_code_id: string
          granted_tier: string
          granted_until: string
          id?: string
          is_active?: boolean
          redeemed_at?: string
          redeemed_by: string
          revoked_at?: string | null
          tenant_id: string
        }
        Update: {
          access_code_id?: string
          granted_tier?: string
          granted_until?: string
          id?: string
          is_active?: boolean
          redeemed_at?: string
          redeemed_by?: string
          revoked_at?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "access_code_redemptions_access_code_id_fkey"
            columns: ["access_code_id"]
            isOneToOne: false
            referencedRelation: "access_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_code_redemptions_access_code_id_fkey"
            columns: ["access_code_id"]
            isOneToOne: false
            referencedRelation: "access_codes_redeemed_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_code_redemptions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_code_redemptions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      access_codes: {
        Row: {
          code_hash: string
          code_prefix: string
          created_at: string
          created_by: string
          description: string | null
          duration_days: number
          id: string
          is_active: boolean
          is_revoked: boolean
          max_uses: number | null
          revoked_at: string | null
          revoked_reason: string | null
          tier: string
          updated_at: string
          used_count: number
          valid_from: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          code_prefix: string
          created_at?: string
          created_by: string
          description?: string | null
          duration_days?: number
          id?: string
          is_active?: boolean
          is_revoked?: boolean
          max_uses?: number | null
          revoked_at?: string | null
          revoked_reason?: string | null
          tier?: string
          updated_at?: string
          used_count?: number
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          code_hash?: string
          code_prefix?: string
          created_at?: string
          created_by?: string
          description?: string | null
          duration_days?: number
          id?: string
          is_active?: boolean
          is_revoked?: boolean
          max_uses?: number | null
          revoked_at?: string | null
          revoked_reason?: string | null
          tier?: string
          updated_at?: string
          used_count?: number
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: []
      }
      archived_reservations: {
        Row: {
          accommodation_needed: boolean | null
          acknowledgment_email_sent_at: string | null
          archived_at: string
          breakfast_included: boolean | null
          breakfast_price_per_person: number | null
          cancellation_email_sent_at: string | null
          catering_needed: boolean | null
          check_out_date: string | null
          confirmation_email_sent_at: string | null
          created_at: string | null
          created_by: string | null
          date: string
          delivery_address: string | null
          dietary_notes: string | null
          discount_code_id: string | null
          discount_reason: string | null
          discount_type: string | null
          discount_value: number | null
          electricity_needed: boolean | null
          end_time: string | null
          equipment_needed: boolean | null
          estimated_guests: number | null
          event_type: string | null
          festival_name: string | null
          food_permits: string | null
          guest_email: string
          guest_name: string
          guest_phone: string | null
          guests_count: number | null
          id: string
          internal_notes: string | null
          is_checked_in: boolean | null
          is_invoiced: boolean | null
          is_used: boolean | null
          language: string | null
          no_email_ack: boolean | null
          no_email_cancel: boolean | null
          no_email_confirm: boolean | null
          original_price_eur: number | null
          original_reservation_id: string
          price_eur: number | null
          pricing_details: string | null
          pricing_type: string | null
          reminder_email_sent_at: string | null
          reservation_type: string
          resource_id: string | null
          restaurant_sub_type: string | null
          room_type: string | null
          selected_sub_services: Json | null
          site_id: string | null
          source_offer_id: string | null
          special_occasion_id: string | null
          special_requests: string | null
          staff_needed: boolean | null
          staff_notes: string | null
          stall_fee: number | null
          stall_size: string | null
          start_time: string | null
          status: string | null
          tenant_id: string
          updated_at: string | null
          water_needed: boolean | null
        }
        ComputedFields: never
        Insert: {
          accommodation_needed?: boolean | null
          acknowledgment_email_sent_at?: string | null
          archived_at?: string
          breakfast_included?: boolean | null
          breakfast_price_per_person?: number | null
          cancellation_email_sent_at?: string | null
          catering_needed?: boolean | null
          check_out_date?: string | null
          confirmation_email_sent_at?: string | null
          created_at?: string | null
          created_by?: string | null
          date: string
          delivery_address?: string | null
          dietary_notes?: string | null
          discount_code_id?: string | null
          discount_reason?: string | null
          discount_type?: string | null
          discount_value?: number | null
          electricity_needed?: boolean | null
          end_time?: string | null
          equipment_needed?: boolean | null
          estimated_guests?: number | null
          event_type?: string | null
          festival_name?: string | null
          food_permits?: string | null
          guest_email: string
          guest_name: string
          guest_phone?: string | null
          guests_count?: number | null
          id?: string
          internal_notes?: string | null
          is_checked_in?: boolean | null
          is_invoiced?: boolean | null
          is_used?: boolean | null
          language?: string | null
          no_email_ack?: boolean | null
          no_email_cancel?: boolean | null
          no_email_confirm?: boolean | null
          original_price_eur?: number | null
          original_reservation_id: string
          price_eur?: number | null
          pricing_details?: string | null
          pricing_type?: string | null
          reminder_email_sent_at?: string | null
          reservation_type: string
          resource_id?: string | null
          restaurant_sub_type?: string | null
          room_type?: string | null
          selected_sub_services?: Json | null
          site_id?: string | null
          source_offer_id?: string | null
          special_occasion_id?: string | null
          special_requests?: string | null
          staff_needed?: boolean | null
          staff_notes?: string | null
          stall_fee?: number | null
          stall_size?: string | null
          start_time?: string | null
          status?: string | null
          tenant_id: string
          updated_at?: string | null
          water_needed?: boolean | null
        }
        Update: {
          accommodation_needed?: boolean | null
          acknowledgment_email_sent_at?: string | null
          archived_at?: string
          breakfast_included?: boolean | null
          breakfast_price_per_person?: number | null
          cancellation_email_sent_at?: string | null
          catering_needed?: boolean | null
          check_out_date?: string | null
          confirmation_email_sent_at?: string | null
          created_at?: string | null
          created_by?: string | null
          date?: string
          delivery_address?: string | null
          dietary_notes?: string | null
          discount_code_id?: string | null
          discount_reason?: string | null
          discount_type?: string | null
          discount_value?: number | null
          electricity_needed?: boolean | null
          end_time?: string | null
          equipment_needed?: boolean | null
          estimated_guests?: number | null
          event_type?: string | null
          festival_name?: string | null
          food_permits?: string | null
          guest_email?: string
          guest_name?: string
          guest_phone?: string | null
          guests_count?: number | null
          id?: string
          internal_notes?: string | null
          is_checked_in?: boolean | null
          is_invoiced?: boolean | null
          is_used?: boolean | null
          language?: string | null
          no_email_ack?: boolean | null
          no_email_cancel?: boolean | null
          no_email_confirm?: boolean | null
          original_price_eur?: number | null
          original_reservation_id?: string
          price_eur?: number | null
          pricing_details?: string | null
          pricing_type?: string | null
          reminder_email_sent_at?: string | null
          reservation_type?: string
          resource_id?: string | null
          restaurant_sub_type?: string | null
          room_type?: string | null
          selected_sub_services?: Json | null
          site_id?: string | null
          source_offer_id?: string | null
          special_occasion_id?: string | null
          special_requests?: string | null
          staff_needed?: boolean | null
          staff_notes?: string | null
          stall_fee?: number | null
          stall_size?: string | null
          start_time?: string | null
          status?: string | null
          tenant_id?: string
          updated_at?: string | null
          water_needed?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "archived_reservations_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "archived_reservations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "archived_reservations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          created_at: string
          id: string
          new_data: Json | null
          old_data: Json | null
          record_id: string | null
          summary: string | null
          table_name: string
          tenant_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          summary?: string | null
          table_name: string
          tenant_id: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          summary?: string | null
          table_name?: string
          tenant_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      auth_failure_log: {
        Row: {
          created_at: string
          email_hash: string
          email_masked: string
          id: string
          ip_address: string | null
          reason: string
          tenant_slug: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_hash: string
          email_masked: string
          id?: string
          ip_address?: string | null
          reason: string
          tenant_slug?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email_hash?: string
          email_masked?: string
          id?: string
          ip_address?: string | null
          reason?: string
          tenant_slug?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      beta_feedback: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          page_context: string | null
          rating: number
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          page_context?: string | null
          rating: number
          tenant_id: string
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          page_context?: string | null
          rating?: number
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "beta_feedback_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "beta_feedback_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      blocked_slots: {
        Row: {
          approval_status: string
          approved_by: string | null
          created_at: string | null
          created_by: string | null
          date: string
          end_time: string | null
          id: string
          reason: string | null
          rejection_reason: string | null
          resource_id: string | null
          resource_type: string
          site_id: string | null
          start_time: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_by?: string | null
          created_at?: string | null
          created_by?: string | null
          date: string
          end_time?: string | null
          id?: string
          reason?: string | null
          rejection_reason?: string | null
          resource_id?: string | null
          resource_type: string
          site_id?: string | null
          start_time?: string | null
          tenant_id: string
        }
        Update: {
          approval_status?: string
          approved_by?: string | null
          created_at?: string | null
          created_by?: string | null
          date?: string
          end_time?: string | null
          id?: string
          reason?: string | null
          rejection_reason?: string | null
          resource_id?: string | null
          resource_type?: string
          site_id?: string | null
          start_time?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocked_slots_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocked_slots_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocked_slots_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocked_slots_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_idempotency: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          idempotency_key: string
          reservation_id: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          idempotency_key: string
          reservation_id?: string | null
          tenant_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          idempotency_key?: string
          reservation_id?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_idempotency_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_idempotency_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_token_revocation_audit: {
        Row: {
          action: string
          actor_email: string | null
          actor_kind: string
          actor_user_id: string | null
          booking_token_id: string
          id: string
          occurred_at: string
          reservation_id: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_kind: string
          actor_user_id?: string | null
          booking_token_id: string
          id?: string
          occurred_at?: string
          reservation_id?: string | null
          tenant_id: string
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_kind?: string
          actor_user_id?: string | null
          booking_token_id?: string
          id?: string
          occurred_at?: string
          reservation_id?: string | null
          tenant_id?: string
        }
        Relationships: []
      }
      booking_tokens: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          is_revoked: boolean
          reservation_id: string
          tenant_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          is_revoked?: boolean
          reservation_id: string
          tenant_id: string
          token: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          is_revoked?: boolean
          reservation_id?: string
          tenant_id?: string
          token?: string
        }
        Relationships: []
      }
      booking_validation_log: {
        Row: {
          capacity_total: number | null
          created_at: string
          current_load: number | null
          guest_email: string | null
          guest_name: string | null
          guests_requested: number | null
          id: string
          outcome: string
          reasons: NonNullable<Json>
          reservation_date: string | null
          reservation_id: string | null
          reservation_type: string | null
          site_id: string | null
          source: string
          start_time: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          capacity_total?: number | null
          created_at?: string
          current_load?: number | null
          guest_email?: string | null
          guest_name?: string | null
          guests_requested?: number | null
          id?: string
          outcome: string
          reasons?: NonNullable<Json>
          reservation_date?: string | null
          reservation_id?: string | null
          reservation_type?: string | null
          site_id?: string | null
          source: string
          start_time?: string | null
          tenant_id: string
        }
        Update: {
          capacity_total?: number | null
          created_at?: string
          current_load?: number | null
          guest_email?: string | null
          guest_name?: string | null
          guests_requested?: number | null
          id?: string
          outcome?: string
          reasons?: NonNullable<Json>
          reservation_date?: string | null
          reservation_id?: string | null
          reservation_type?: string | null
          site_id?: string | null
          source?: string
          start_time?: string | null
          tenant_id?: string
        }
        Relationships: []
      }
      data_export_requests: {
        Row: {
          byte_size: number | null
          created_at: string
          id: string
          ip_address: string | null
          status: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          byte_size?: number | null
          created_at?: string
          id?: string
          ip_address?: string | null
          status?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          byte_size?: number | null
          created_at?: string
          id?: string
          ip_address?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      discount_codes: {
        Row: {
          applies_to: string[] | null
          code: string
          created_at: string
          description: string | null
          discount_type: string
          discount_value: number
          id: string
          is_active: boolean
          max_uses: number | null
          min_price_eur: number | null
          tenant_id: string
          updated_at: string
          used_count: number
          valid_from: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          applies_to?: string[] | null
          code: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean
          max_uses?: number | null
          min_price_eur?: number | null
          tenant_id: string
          updated_at?: string
          used_count?: number
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          applies_to?: string[] | null
          code?: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean
          max_uses?: number | null
          min_price_eur?: number | null
          tenant_id?: string
          updated_at?: string
          used_count?: number
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "discount_codes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_codes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          recipient_hash: string | null
          status: string
          template_name: string
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          recipient_hash?: string | null
          status: string
          template_name: string
          tenant_id?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          recipient_hash?: string | null
          status?: string
          template_name?: string
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_send_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_send_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      guest_portal_limit_events: {
        Row: {
          event_count: number
          kind: string
          minute: string
        }
        ComputedFields: never
        Insert: {
          event_count?: number
          kind: string
          minute: string
        }
        Update: {
          event_count?: number
          kind?: string
          minute?: string
        }
        Relationships: []
      }
      guest_portal_rate_limits: {
        Row: {
          bucket_key: string
          request_count: number
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket_key: string
          request_count?: number
          window_start?: string
        }
        Update: {
          bucket_key?: string
          request_count?: number
          window_start?: string
        }
        Relationships: []
      }
      guest_reviews: {
        Row: {
          comment: string | null
          created_at: string
          guest_name: string
          id: string
          is_published: boolean
          rating: number
          reservation_id: string | null
          review_token: string | null
          site_id: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          guest_name: string
          id?: string
          is_published?: boolean
          rating: number
          reservation_id?: string | null
          review_token?: string | null
          site_id?: string | null
          tenant_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          guest_name?: string
          id?: string
          is_published?: boolean
          rating?: number
          reservation_id?: string | null
          review_token?: string | null
          site_id?: string | null
          tenant_id?: string
        }
        Relationships: []
      }
      kitchen_menu_items: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          tenant_id: string
          unit_price_eur: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          tenant_id: string
          unit_price_eur?: number | null
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          tenant_id?: string
          unit_price_eur?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      kitchen_orders: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          id: string
          item_name: string
          notes: string | null
          quantity: number
          reservation_id: string
          sort_order: number
          status: string
          tenant_id: string
          unit_price_eur: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          item_name: string
          notes?: string | null
          quantity?: number
          reservation_id: string
          sort_order?: number
          status?: string
          tenant_id: string
          unit_price_eur?: number | null
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          item_name?: string
          notes?: string | null
          quantity?: number
          reservation_id?: string
          sort_order?: number
          status?: string
          tenant_id?: string
          unit_price_eur?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      login_history: {
        Row: {
          id: string
          ip_address: string | null
          logged_in_at: string
          tenant_id: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          ip_address?: string | null
          logged_in_at?: string
          tenant_id: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          id?: string
          ip_address?: string | null
          logged_in_at?: string
          tenant_id?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "login_history_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "login_history_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      mfa_recovery_codes: {
        Row: {
          code_hash: string
          created_at: string
          id: string
          is_used: boolean
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          id?: string
          is_used?: boolean
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          id?: string
          is_used?: boolean
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          reservation_id: string | null
          tenant_id: string
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          reservation_id?: string | null
          tenant_id: string
          title: string
          type: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          reservation_id?: string | null
          tenant_id?: string
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      offers: {
        Row: {
          accept_token_hash: string | null
          accepted_at: string | null
          archived_at: string | null
          confirmed_at: string | null
          confirmed_by: string | null
          confirmed_by_name: string | null
          confirmed_reservation_id: string | null
          created_at: string
          created_by: string | null
          declined_at: string | null
          end_time: string | null
          event_date: string
          event_space: string
          event_type: string | null
          expires_on: string | null
          guest_accept_note: string | null
          guest_accepted_at: string | null
          guest_email: string
          guest_name: string
          guest_phone: string
          guests_count: number
          id: string
          invoicing_details: string | null
          language: string
          last_send_provider_id: string | null
          last_sent_at: string | null
          linked_reservations: Json | null
          menu: string | null
          reservation_created_at: string | null
          reservation_ids: string[] | null
          source_reservation_id: string | null
          special_requests: string | null
          start_time: string
          status: string
          tenant_id: string
          updated_at: string
          validity_date: string | null
        }
        ComputedFields: never
        Insert: {
          accept_token_hash?: string | null
          accepted_at?: string | null
          archived_at?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          confirmed_by_name?: string | null
          confirmed_reservation_id?: string | null
          created_at?: string
          created_by?: string | null
          declined_at?: string | null
          end_time?: string | null
          event_date: string
          event_space?: string
          event_type?: string | null
          expires_on?: string | null
          guest_accept_note?: string | null
          guest_accepted_at?: string | null
          guest_email: string
          guest_name: string
          guest_phone: string
          guests_count: number
          id?: string
          invoicing_details?: string | null
          language?: string
          last_send_provider_id?: string | null
          last_sent_at?: string | null
          linked_reservations?: Json | null
          menu?: string | null
          reservation_created_at?: string | null
          reservation_ids?: string[] | null
          source_reservation_id?: string | null
          special_requests?: string | null
          start_time: string
          status?: string
          tenant_id: string
          updated_at?: string
          validity_date?: string | null
        }
        Update: {
          accept_token_hash?: string | null
          accepted_at?: string | null
          archived_at?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          confirmed_by_name?: string | null
          confirmed_reservation_id?: string | null
          created_at?: string
          created_by?: string | null
          declined_at?: string | null
          end_time?: string | null
          event_date?: string
          event_space?: string
          event_type?: string | null
          expires_on?: string | null
          guest_accept_note?: string | null
          guest_accepted_at?: string | null
          guest_email?: string
          guest_name?: string
          guest_phone?: string
          guests_count?: number
          id?: string
          invoicing_details?: string | null
          language?: string
          last_send_provider_id?: string | null
          last_sent_at?: string | null
          linked_reservations?: Json | null
          menu?: string | null
          reservation_created_at?: string | null
          reservation_ids?: string[] | null
          source_reservation_id?: string | null
          special_requests?: string | null
          start_time?: string
          status?: string
          tenant_id?: string
          updated_at?: string
          validity_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "offers_source_reservation_id_fkey"
            columns: ["source_reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_account_deletions: {
        Row: {
          cancel_token: string
          cancelled_at: string | null
          created_at: string
          purge_after: string
          purged_at: string | null
          reason: string | null
          requested_at: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_token: string
          cancelled_at?: string | null
          created_at?: string
          purge_after?: string
          purged_at?: string | null
          reason?: string | null
          requested_at?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_token?: string
          cancelled_at?: string | null
          created_at?: string
          purge_after?: string
          purged_at?: string | null
          reason?: string | null
          requested_at?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      recurring_blocked_slots: {
        Row: {
          approval_status: string
          approved_by: string | null
          created_at: string | null
          created_by: string | null
          day_of_week: number
          end_time: string | null
          id: string
          is_active: boolean
          reason: string | null
          rejection_reason: string | null
          resource_id: string | null
          resource_type: string
          site_id: string | null
          start_time: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_by?: string | null
          created_at?: string | null
          created_by?: string | null
          day_of_week: number
          end_time?: string | null
          id?: string
          is_active?: boolean
          reason?: string | null
          rejection_reason?: string | null
          resource_id?: string | null
          resource_type: string
          site_id?: string | null
          start_time?: string | null
          tenant_id: string
        }
        Update: {
          approval_status?: string
          approved_by?: string | null
          created_at?: string | null
          created_by?: string | null
          day_of_week?: number
          end_time?: string | null
          id?: string
          is_active?: boolean
          reason?: string | null
          rejection_reason?: string | null
          resource_id?: string | null
          resource_type?: string
          site_id?: string | null
          start_time?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recurring_blocked_slots_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_blocked_slots_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_blocked_slots_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_blocked_slots_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      redemption_events: {
        Row: {
          access_code_id_hash: string | null
          created_at: string
          decision: string | null
          duration_ms: number | null
          error_message: string | null
          had_idempotency_key: boolean
          id: string
          max_uses: number | null
          outcome: string
          reason: string | null
          replayed: boolean
          request_id: string
          status: number
          tenant_id_hash: string | null
          used_count: number | null
          user_id_hash: string | null
        }
        ComputedFields: never
        Insert: {
          access_code_id_hash?: string | null
          created_at?: string
          decision?: string | null
          duration_ms?: number | null
          error_message?: string | null
          had_idempotency_key?: boolean
          id?: string
          max_uses?: number | null
          outcome: string
          reason?: string | null
          replayed?: boolean
          request_id: string
          status: number
          tenant_id_hash?: string | null
          used_count?: number | null
          user_id_hash?: string | null
        }
        Update: {
          access_code_id_hash?: string | null
          created_at?: string
          decision?: string | null
          duration_ms?: number | null
          error_message?: string | null
          had_idempotency_key?: boolean
          id?: string
          max_uses?: number | null
          outcome?: string
          reason?: string | null
          replayed?: boolean
          request_id?: string
          status?: number
          tenant_id_hash?: string | null
          used_count?: number | null
          user_id_hash?: string | null
        }
        Relationships: []
      }
      redemption_idempotency: {
        Row: {
          created_at: string
          endpoint: string
          expires_at: string
          id: string
          idempotency_key: string
          response_body: NonNullable<Json>
          response_status: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          endpoint: string
          expires_at?: string
          id?: string
          idempotency_key: string
          response_body: NonNullable<Json>
          response_status: number
          user_id: string
        }
        Update: {
          created_at?: string
          endpoint?: string
          expires_at?: string
          id?: string
          idempotency_key?: string
          response_body?: NonNullable<Json>
          response_status?: number
          user_id?: string
        }
        Relationships: []
      }
      reschedule_requests: {
        Row: {
          created_at: string
          guest_note: string | null
          id: string
          notify_email: string | null
          requested_date: string
          requested_end_time: string | null
          requested_start_time: string | null
          reservation_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          staff_note: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          guest_note?: string | null
          id?: string
          notify_email?: string | null
          requested_date: string
          requested_end_time?: string | null
          requested_start_time?: string | null
          reservation_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          staff_note?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          guest_note?: string | null
          id?: string
          notify_email?: string | null
          requested_date?: string
          requested_end_time?: string | null
          requested_start_time?: string | null
          reservation_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          staff_note?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reschedule_requests_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reschedule_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reschedule_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      reservation_access_log: {
        Row: {
          action: string
          created_at: string
          id: string
          record_count: number
          site_id: string | null
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          record_count?: number
          site_id?: string | null
          tenant_id: string
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          record_count?: number
          site_id?: string | null
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservation_access_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_access_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      reservations: {
        Row: {
          accommodation_needed: boolean | null
          acknowledgment_email_sent_at: string | null
          breakfast_included: boolean | null
          breakfast_price_per_person: number | null
          cancellation_email_sent_at: string | null
          catering_needed: boolean | null
          check_out_date: string | null
          confirmation_email_sent_at: string | null
          created_at: string | null
          created_by: string | null
          date: string
          delivery_address: string | null
          dietary_notes: string | null
          discount_code_id: string | null
          discount_reason: string | null
          discount_type: string | null
          discount_value: number | null
          electricity_needed: boolean | null
          end_time: string | null
          equipment_needed: boolean | null
          estimated_guests: number | null
          event_type: string | null
          festival_name: string | null
          food_permits: string | null
          guest_email: string
          guest_name: string
          guest_phone: string | null
          guest_search_text: string | null
          guests_count: number | null
          id: string
          internal_notes: string | null
          is_checked_in: boolean
          is_invoiced: boolean | null
          is_used: boolean
          language: string | null
          linked_group_id: string | null
          no_email_ack: boolean | null
          no_email_cancel: boolean | null
          no_email_confirm: boolean | null
          original_price_eur: number | null
          price_eur: number | null
          pricing_details: string | null
          pricing_type: string | null
          reminder_email_sent_at: string | null
          reservation_type: string
          resource_id: string | null
          restaurant_sub_type: string | null
          room_type: string | null
          selected_sub_services: Json | null
          site_id: string | null
          source_offer_id: string | null
          special_occasion_id: string | null
          special_requests: string | null
          staff_needed: boolean | null
          staff_notes: string | null
          stall_fee: number | null
          stall_size: string | null
          start_time: string | null
          status: string | null
          tenant_id: string
          updated_at: string | null
          water_needed: boolean | null
        }
        ComputedFields: never
        Insert: {
          accommodation_needed?: boolean | null
          acknowledgment_email_sent_at?: string | null
          breakfast_included?: boolean | null
          breakfast_price_per_person?: number | null
          cancellation_email_sent_at?: string | null
          catering_needed?: boolean | null
          check_out_date?: string | null
          confirmation_email_sent_at?: string | null
          created_at?: string | null
          created_by?: string | null
          date: string
          delivery_address?: string | null
          dietary_notes?: string | null
          discount_code_id?: string | null
          discount_reason?: string | null
          discount_type?: string | null
          discount_value?: number | null
          electricity_needed?: boolean | null
          end_time?: string | null
          equipment_needed?: boolean | null
          estimated_guests?: number | null
          event_type?: string | null
          festival_name?: string | null
          food_permits?: string | null
          guest_email: string
          guest_name: string
          guest_phone?: string | null
          guest_search_text?: never
          guests_count?: number | null
          id?: string
          internal_notes?: string | null
          is_checked_in?: boolean
          is_invoiced?: boolean | null
          is_used?: boolean
          language?: string | null
          linked_group_id?: string | null
          no_email_ack?: boolean | null
          no_email_cancel?: boolean | null
          no_email_confirm?: boolean | null
          original_price_eur?: number | null
          price_eur?: number | null
          pricing_details?: string | null
          pricing_type?: string | null
          reminder_email_sent_at?: string | null
          reservation_type: string
          resource_id?: string | null
          restaurant_sub_type?: string | null
          room_type?: string | null
          selected_sub_services?: Json | null
          site_id?: string | null
          source_offer_id?: string | null
          special_occasion_id?: string | null
          special_requests?: string | null
          staff_needed?: boolean | null
          staff_notes?: string | null
          stall_fee?: number | null
          stall_size?: string | null
          start_time?: string | null
          status?: string | null
          tenant_id: string
          updated_at?: string | null
          water_needed?: boolean | null
        }
        Update: {
          accommodation_needed?: boolean | null
          acknowledgment_email_sent_at?: string | null
          breakfast_included?: boolean | null
          breakfast_price_per_person?: number | null
          cancellation_email_sent_at?: string | null
          catering_needed?: boolean | null
          check_out_date?: string | null
          confirmation_email_sent_at?: string | null
          created_at?: string | null
          created_by?: string | null
          date?: string
          delivery_address?: string | null
          dietary_notes?: string | null
          discount_code_id?: string | null
          discount_reason?: string | null
          discount_type?: string | null
          discount_value?: number | null
          electricity_needed?: boolean | null
          end_time?: string | null
          equipment_needed?: boolean | null
          estimated_guests?: number | null
          event_type?: string | null
          festival_name?: string | null
          food_permits?: string | null
          guest_email?: string
          guest_name?: string
          guest_phone?: string | null
          guest_search_text?: never
          guests_count?: number | null
          id?: string
          internal_notes?: string | null
          is_checked_in?: boolean
          is_invoiced?: boolean | null
          is_used?: boolean
          language?: string | null
          linked_group_id?: string | null
          no_email_ack?: boolean | null
          no_email_cancel?: boolean | null
          no_email_confirm?: boolean | null
          original_price_eur?: number | null
          price_eur?: number | null
          pricing_details?: string | null
          pricing_type?: string | null
          reminder_email_sent_at?: string | null
          reservation_type?: string
          resource_id?: string | null
          restaurant_sub_type?: string | null
          room_type?: string | null
          selected_sub_services?: Json | null
          site_id?: string | null
          source_offer_id?: string | null
          special_occasion_id?: string | null
          special_requests?: string | null
          staff_needed?: boolean | null
          staff_notes?: string | null
          stall_fee?: number | null
          stall_size?: string | null
          start_time?: string | null
          status?: string | null
          tenant_id?: string
          updated_at?: string | null
          water_needed?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "reservations_discount_code_id_fkey"
            columns: ["discount_code_id"]
            isOneToOne: false
            referencedRelation: "discount_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_source_offer_id_fkey"
            columns: ["source_offer_id"]
            isOneToOne: false
            referencedRelation: "offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_special_occasion_id_fkey"
            columns: ["special_occasion_id"]
            isOneToOne: false
            referencedRelation: "special_occasions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_availability_slots: {
        Row: {
          created_at: string
          created_by: string | null
          end_time: string
          id: string
          note: string | null
          resource_id: string
          slot_date: string
          start_time: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          end_time: string
          id?: string
          note?: string | null
          resource_id: string
          slot_date: string
          start_time: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          end_time?: string
          id?: string
          note?: string | null
          resource_id?: string
          slot_date?: string
          start_time?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_availability_slots_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_availability_slots_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_availability_slots_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_images: {
        Row: {
          created_at: string | null
          id: string
          image_url: string
          resource_id: string
          sort_order: number
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          image_url: string
          resource_id: string
          sort_order?: number
          tenant_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          image_url?: string
          resource_id?: string
          sort_order?: number
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_images_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_images_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_images_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_opening_hours: {
        Row: {
          close_time: string | null
          created_at: string | null
          day_of_week: number
          id: string
          is_closed: boolean | null
          open_time: string | null
          resource_id: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          close_time?: string | null
          created_at?: string | null
          day_of_week: number
          id?: string
          is_closed?: boolean | null
          open_time?: string | null
          resource_id: string
          tenant_id: string
        }
        Update: {
          close_time?: string | null
          created_at?: string | null
          day_of_week?: number
          id?: string
          is_closed?: boolean | null
          open_time?: string | null
          resource_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_opening_hours_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_opening_hours_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_opening_hours_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      resources: {
        Row: {
          approval_status: string
          approved_by: string | null
          bed_configuration: Json | null
          breakfast_price_per_person: number | null
          capacity: number | null
          created_at: string | null
          custom_type_label: string | null
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
          offers_catering: boolean
          offers_popup: boolean
          offers_quote: boolean
          offers_set_menu: boolean
          offers_table_reservation: boolean
          price_per_night: number | null
          rejection_reason: string | null
          resource_type: string
          room_description: string | null
          room_type: string | null
          room_type_pricing: Json | null
          site_id: string | null
          sub_services: NonNullable<Json>
          tenant_id: string
          timezone: string | null
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_by?: string | null
          bed_configuration?: Json | null
          breakfast_price_per_person?: number | null
          capacity?: number | null
          created_at?: string | null
          custom_type_label?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
          offers_catering?: boolean
          offers_popup?: boolean
          offers_quote?: boolean
          offers_set_menu?: boolean
          offers_table_reservation?: boolean
          price_per_night?: number | null
          rejection_reason?: string | null
          resource_type: string
          room_description?: string | null
          room_type?: string | null
          room_type_pricing?: Json | null
          site_id?: string | null
          sub_services?: NonNullable<Json>
          tenant_id: string
          timezone?: string | null
        }
        Update: {
          approval_status?: string
          approved_by?: string | null
          bed_configuration?: Json | null
          breakfast_price_per_person?: number | null
          capacity?: number | null
          created_at?: string | null
          custom_type_label?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
          offers_catering?: boolean
          offers_popup?: boolean
          offers_quote?: boolean
          offers_set_menu?: boolean
          offers_table_reservation?: boolean
          price_per_night?: number | null
          rejection_reason?: string | null
          resource_type?: string
          room_description?: string | null
          room_type?: string | null
          room_type_pricing?: Json | null
          site_id?: string | null
          sub_services?: NonNullable<Json>
          tenant_id?: string
          timezone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resources_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resources_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resources_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      role_definitions: {
        Row: {
          created_at: string
          display_name: string
          hierarchy_level: number
          id: string
          is_system: boolean
          role_key: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          hierarchy_level?: number
          id?: string
          is_system?: boolean
          role_key: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          hierarchy_level?: number
          id?: string
          is_system?: boolean
          role_key?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_definitions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_definitions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          created_at: string
          id: string
          permission: string
          role_key: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          permission: string
          role_key: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          permission?: string
          role_key?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      security_events: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          dedupe_key: string
          detected_at: string
          event_type: string
          id: string
          score: number
          severity: string
          signals: NonNullable<Json>
          subject: string | null
          tenant_id: string | null
          user_id: string | null
          window_end: string | null
          window_start: string | null
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          dedupe_key: string
          detected_at?: string
          event_type: string
          id?: string
          score?: number
          severity: string
          signals?: NonNullable<Json>
          subject?: string | null
          tenant_id?: string | null
          user_id?: string | null
          window_end?: string | null
          window_start?: string | null
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          dedupe_key?: string
          detected_at?: string
          event_type?: string
          id?: string
          score?: number
          severity?: string
          signals?: NonNullable<Json>
          subject?: string | null
          tenant_id?: string | null
          user_id?: string | null
          window_end?: string | null
          window_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "security_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "security_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_change_log: {
        Row: {
          action: string
          changed_by: string | null
          changed_by_name: string | null
          changed_fields: string[] | null
          created_at: string
          entity: string
          id: string
          new_data: Json | null
          old_data: Json | null
          period_id: string
          shift_date: string | null
          slot_id: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_by?: string | null
          changed_by_name?: string | null
          changed_fields?: string[] | null
          created_at?: string
          entity: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          period_id: string
          shift_date?: string | null
          slot_id?: string | null
          tenant_id: string
        }
        Update: {
          action?: string
          changed_by?: string | null
          changed_by_name?: string | null
          changed_fields?: string[] | null
          created_at?: string
          entity?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          period_id?: string
          shift_date?: string | null
          slot_id?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shift_change_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_change_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_periods: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          site_id: string | null
          start_date: string
          tenant_id: string
          title: string | null
          updated_at: string
          weeks: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          site_id?: string | null
          start_date: string
          tenant_id: string
          title?: string | null
          updated_at?: string
          weeks?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          site_id?: string | null
          start_date?: string
          tenant_id?: string
          title?: string | null
          updated_at?: string
          weeks?: number
        }
        Relationships: [
          {
            foreignKeyName: "shift_periods_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_periods_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_periods_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_slots: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          period_id: string
          role_key: string | null
          slot_order: number
          staff_member_id: string | null
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          period_id: string
          role_key?: string | null
          slot_order?: number
          staff_member_id?: string | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          period_id?: string
          role_key?: string | null
          slot_order?: number
          staff_member_id?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shift_slots_period_id_tenant_id_fkey"
            columns: ["period_id", "tenant_id"]
            isOneToOne: false
            referencedRelation: "shift_periods"
            referencedColumns: ["id", "tenant_id"]
          },
          {
            foreignKeyName: "shift_slots_staff_member_id_tenant_id_fkey"
            columns: ["staff_member_id", "tenant_id"]
            isOneToOne: false
            referencedRelation: "staff_members"
            referencedColumns: ["id", "tenant_id"]
          },
        ]
      }
      shifts: {
        Row: {
          actual_end_time: string | null
          actual_note: string | null
          actual_start_time: string | null
          code: string | null
          created_at: string
          date: string
          end_time: string | null
          id: string
          slot_id: string
          start_time: string | null
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_end_time?: string | null
          actual_note?: string | null
          actual_start_time?: string | null
          code?: string | null
          created_at?: string
          date: string
          end_time?: string | null
          id?: string
          slot_id: string
          start_time?: string | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          actual_end_time?: string | null
          actual_note?: string | null
          actual_start_time?: string | null
          code?: string | null
          created_at?: string
          date?: string
          end_time?: string | null
          id?: string
          slot_id?: string
          start_time?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shifts_slot_id_tenant_id_fkey"
            columns: ["slot_id", "tenant_id"]
            isOneToOne: false
            referencedRelation: "shift_slots"
            referencedColumns: ["id", "tenant_id"]
          },
        ]
      }
      site_access_change_log: {
        Row: {
          action: string
          changed_at: string
          changed_by: string | null
          id: string
          new_site_id: string | null
          new_site_ids: string[] | null
          old_site_id: string | null
          old_site_ids: string[] | null
          subject_id: string
          subject_name: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_site_id?: string | null
          new_site_ids?: string[] | null
          old_site_id?: string | null
          old_site_ids?: string[] | null
          subject_id: string
          subject_name?: string
          tenant_id: string
        }
        Update: {
          action?: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_site_id?: string | null
          new_site_ids?: string[] | null
          old_site_id?: string | null
          old_site_ids?: string[] | null
          subject_id?: string
          subject_name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_access_change_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_access_change_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      site_access_change_requests: {
        Row: {
          created_at: string
          created_by: string
          id: string
          note: string
          resolved_at: string | null
          resolved_by: string | null
          site_id: string
          status: string
          subject_id: string
          subject_kind: string
          subject_name: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          id?: string
          note: string
          resolved_at?: string | null
          resolved_by?: string | null
          site_id: string
          status?: string
          subject_id: string
          subject_kind: string
          subject_name?: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          note?: string
          resolved_at?: string | null
          resolved_by?: string | null
          site_id?: string
          status?: string
          subject_id?: string
          subject_kind?: string
          subject_name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_access_change_requests_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_access_change_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_access_change_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      site_access_reviews: {
        Row: {
          accepted_at: string
          accepted_by: string
          id: string
          site_id: string
          snapshot: NonNullable<Json>
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          accepted_by?: string
          id?: string
          site_id: string
          snapshot?: NonNullable<Json>
          tenant_id: string
        }
        Update: {
          accepted_at?: string
          accepted_by?: string
          id?: string
          site_id?: string
          snapshot?: NonNullable<Json>
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_access_reviews_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_access_reviews_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_access_reviews_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          accent_color: string | null
          business_address: string | null
          business_description: string | null
          business_email: string | null
          business_name: string | null
          business_phone: string | null
          created_at: string
          hero_image_url: string | null
          id: string
          logo_url: string | null
          primary_color: string | null
          secondary_color: string | null
          site_id: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          business_address?: string | null
          business_description?: string | null
          business_email?: string | null
          business_name?: string | null
          business_phone?: string | null
          created_at?: string
          hero_image_url?: string | null
          id?: string
          logo_url?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          site_id: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          accent_color?: string | null
          business_address?: string | null
          business_description?: string | null
          business_email?: string | null
          business_name?: string | null
          business_phone?: string | null
          created_at?: string
          hero_image_url?: string | null
          id?: string
          logo_url?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          site_id?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_settings_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      site_users: {
        Row: {
          created_at: string
          id: string
          role: string
          site_id: string
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: string
          site_id: string
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          site_id?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_users_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_users_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_users_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      sites: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          location: string | null
          name: string
          slug: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          location?: string | null
          name: string
          slug: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          location?: string | null
          name?: string
          slug?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sites_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sites_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      special_occasions: {
        Row: {
          booking_type: string
          capacity: number
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          occasion_date: string
          reservation_type: string
          resource_id: string | null
          seating_times: NonNullable<Json>
          site_id: string | null
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_type?: string
          capacity?: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          occasion_date: string
          reservation_type: string
          resource_id?: string | null
          seating_times?: NonNullable<Json>
          site_id?: string | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          booking_type?: string
          capacity?: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          occasion_date?: string
          reservation_type?: string
          resource_id?: string | null
          seating_times?: NonNullable<Json>
          site_id?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "special_occasions_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "special_occasions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "special_occasions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "special_occasions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_member_contacts: {
        Row: {
          email: string | null
          phone: string | null
          staff_member_id: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          email?: string | null
          phone?: string | null
          staff_member_id: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          email?: string | null
          phone?: string | null
          staff_member_id?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_member_contacts_staff_member_id_tenant_id_fkey"
            columns: ["staff_member_id", "tenant_id"]
            isOneToOne: false
            referencedRelation: "staff_members"
            referencedColumns: ["id", "tenant_id"]
          },
        ]
      }
      staff_members: {
        Row: {
          created_at: string
          created_by: string | null
          employment_type: string
          id: string
          is_active: boolean
          name: string
          role_keys: string[]
          site_id: string | null
          site_ids: string[]
          tenant_id: string
          updated_at: string
          weekly_hours_target: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          employment_type?: string
          id?: string
          is_active?: boolean
          name: string
          role_keys?: string[]
          site_id?: string | null
          site_ids?: string[]
          tenant_id: string
          updated_at?: string
          weekly_hours_target?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          employment_type?: string
          id?: string
          is_active?: boolean
          name?: string
          role_keys?: string[]
          site_id?: string | null
          site_ids?: string[]
          tenant_id?: string
          updated_at?: string
          weekly_hours_target?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_members_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_members_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_members_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_roles: {
        Row: {
          created_at: string
          id: string
          key: string
          name_en: string
          name_fi: string
          name_sv: string
          sort_order: number
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          name_en: string
          name_fi: string
          name_sv: string
          sort_order?: number
          tenant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          name_en?: string
          name_fi?: string
          name_sv?: string
          sort_order?: number
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_roles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_roles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      staffing_settings: {
        Row: {
          settings: NonNullable<Json>
          tenant_id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          settings?: NonNullable<Json>
          tenant_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          settings?: NonNullable<Json>
          tenant_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staffing_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staffing_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      storage_rejection_alerts: {
        Row: {
          callsite: string | null
          created_at: string
          event_count: number
          id: string
          resolved_at: string | null
          scope: string
          tenant_id: string | null
          threshold: number
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          callsite?: string | null
          created_at?: string
          event_count: number
          id?: string
          resolved_at?: string | null
          scope: string
          tenant_id?: string | null
          threshold: number
          window_end: string
          window_start: string
        }
        Update: {
          callsite?: string | null
          created_at?: string
          event_count?: number
          id?: string
          resolved_at?: string | null
          scope?: string
          tenant_id?: string | null
          threshold?: number
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      storage_rejection_events: {
        Row: {
          callsite: string | null
          created_at: string
          has_backslash: boolean
          has_control_char: boolean
          has_scheme_shape: boolean
          id: string
          input_length: number
          leading_char_class: string
          reason: string
          segment_count: number | null
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          callsite?: string | null
          created_at?: string
          has_backslash?: boolean
          has_control_char?: boolean
          has_scheme_shape?: boolean
          id?: string
          input_length?: number
          leading_char_class?: string
          reason: string
          segment_count?: number | null
          tenant_id?: string | null
        }
        Update: {
          callsite?: string | null
          created_at?: string
          has_backslash?: boolean
          has_control_char?: boolean
          has_scheme_shape?: boolean
          id?: string
          input_length?: number
          leading_char_class?: string
          reason?: string
          segment_count?: number | null
          tenant_id?: string | null
        }
        Relationships: []
      }
      support_requests: {
        Row: {
          admin_response: string | null
          created_at: string | null
          id: string
          is_read_by_user: boolean
          message: string
          responded_at: string | null
          status: string
          subject: string
          tenant_id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_response?: string | null
          created_at?: string | null
          id?: string
          is_read_by_user?: boolean
          message: string
          responded_at?: string | null
          status?: string
          subject: string
          tenant_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          admin_response?: string | null
          created_at?: string | null
          id?: string
          is_read_by_user?: boolean
          message?: string
          responded_at?: string | null
          status?: string
          subject?: string
          tenant_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      system_admins: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          user_id?: string
        }
        Relationships: []
      }
      tenant_email_templates: {
        Row: {
          approval_status: string
          approved_by: string | null
          body_html: string
          created_at: string | null
          id: string
          is_active: boolean | null
          language: string | null
          rejection_reason: string | null
          site_id: string | null
          subject: string
          template_type: string
          tenant_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_by?: string | null
          body_html: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          language?: string | null
          rejection_reason?: string | null
          site_id?: string | null
          subject: string
          template_type: string
          tenant_id: string
          updated_at?: string | null
        }
        Update: {
          approval_status?: string
          approved_by?: string | null
          body_html?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          language?: string | null
          rejection_reason?: string | null
          site_id?: string | null
          subject?: string
          template_type?: string
          tenant_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tenant_email_templates_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_email_templates_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_email_templates_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_opening_hours: {
        Row: {
          approval_status: string
          approved_by: string | null
          close_time: string | null
          created_at: string | null
          day_of_week: number
          id: string
          is_closed: boolean | null
          open_time: string | null
          rejection_reason: string | null
          resource_type: string
          site_id: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_by?: string | null
          close_time?: string | null
          created_at?: string | null
          day_of_week: number
          id?: string
          is_closed?: boolean | null
          open_time?: string | null
          rejection_reason?: string | null
          resource_type: string
          site_id?: string | null
          tenant_id: string
        }
        Update: {
          approval_status?: string
          approved_by?: string | null
          close_time?: string | null
          created_at?: string | null
          day_of_week?: number
          id?: string
          is_closed?: boolean | null
          open_time?: string | null
          rejection_reason?: string | null
          resource_type?: string
          site_id?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_opening_hours_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_opening_hours_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_opening_hours_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_settings: {
        Row: {
          accent_color: string | null
          availability_thresholds: Json | null
          business_address: string | null
          business_description: string | null
          business_email: string | null
          business_name: string | null
          business_phone: string | null
          created_at: string | null
          default_language: string | null
          guest_request_alert_recipients: string[]
          guest_request_alerts_enabled: boolean
          hero_image_url: string | null
          id: string
          logo_url: string | null
          ops_digest_enabled: boolean
          ops_digest_recipients: string[]
          primary_color: string | null
          resource_type_descriptions: Json | null
          resource_type_names: Json | null
          secondary_color: string | null
          tenant_id: string
          timezone: string | null
          updated_at: string | null
          weekly_report_enabled: boolean
          weekly_report_recipients: string[]
          weekly_report_weekday: number
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          availability_thresholds?: Json | null
          business_address?: string | null
          business_description?: string | null
          business_email?: string | null
          business_name?: string | null
          business_phone?: string | null
          created_at?: string | null
          default_language?: string | null
          guest_request_alert_recipients?: string[]
          guest_request_alerts_enabled?: boolean
          hero_image_url?: string | null
          id?: string
          logo_url?: string | null
          ops_digest_enabled?: boolean
          ops_digest_recipients?: string[]
          primary_color?: string | null
          resource_type_descriptions?: Json | null
          resource_type_names?: Json | null
          secondary_color?: string | null
          tenant_id: string
          timezone?: string | null
          updated_at?: string | null
          weekly_report_enabled?: boolean
          weekly_report_recipients?: string[]
          weekly_report_weekday?: number
        }
        Update: {
          accent_color?: string | null
          availability_thresholds?: Json | null
          business_address?: string | null
          business_description?: string | null
          business_email?: string | null
          business_name?: string | null
          business_phone?: string | null
          created_at?: string | null
          default_language?: string | null
          guest_request_alert_recipients?: string[]
          guest_request_alerts_enabled?: boolean
          hero_image_url?: string | null
          id?: string
          logo_url?: string | null
          ops_digest_enabled?: boolean
          ops_digest_recipients?: string[]
          primary_color?: string | null
          resource_type_descriptions?: Json | null
          resource_type_names?: Json | null
          secondary_color?: string | null
          tenant_id?: string
          timezone?: string | null
          updated_at?: string | null
          weekly_report_enabled?: boolean
          weekly_report_recipients?: string[]
          weekly_report_weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "tenant_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_users: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          custom_role_key: string | null
          display_name: string | null
          id: string
          is_approved: boolean | null
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          custom_role_key?: string | null
          display_name?: string | null
          id?: string
          is_approved?: boolean | null
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          custom_role_key?: string | null
          display_name?: string | null
          id?: string
          is_approved?: boolean | null
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_users_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_users_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          allowed_reservation_types: string[]
          created_at: string | null
          discount_granted_by: string | null
          discount_percentage: number | null
          discount_reason: string | null
          ical_feed_token: string | null
          id: string
          is_active: boolean | null
          name: string
          owner_user_id: string
          sample_end_date: string | null
          sample_start_date: string | null
          slug: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_status: string | null
          tier: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          allowed_reservation_types?: string[]
          created_at?: string | null
          discount_granted_by?: string | null
          discount_percentage?: number | null
          discount_reason?: string | null
          ical_feed_token?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          owner_user_id: string
          sample_end_date?: string | null
          sample_start_date?: string | null
          slug: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          tier?: string
          updated_at?: string | null
        }
        Update: {
          allowed_reservation_types?: string[]
          created_at?: string | null
          discount_granted_by?: string | null
          discount_percentage?: number | null
          discount_reason?: string | null
          ical_feed_token?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          owner_user_id?: string
          sample_end_date?: string | null
          sample_start_date?: string | null
          slug?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          tier?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      test_reservation_cleanup_config: {
        Row: {
          cutoff_date: string | null
          id: string
          is_enabled: boolean
          name_pattern: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          cutoff_date?: string | null
          id?: string
          is_enabled?: boolean
          name_pattern?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          cutoff_date?: string | null
          id?: string
          is_enabled?: boolean
          name_pattern?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      test_reservation_cleanup_log: {
        Row: {
          cutoff_date: string | null
          deleted_count: number
          deleted_rows: NonNullable<Json>
          id: string
          name_pattern: string
          notes: string | null
          trigger_source: string
          triggered_at: string
          triggered_by: string | null
        }
        ComputedFields: never
        Insert: {
          cutoff_date?: string | null
          deleted_count?: number
          deleted_rows?: NonNullable<Json>
          id?: string
          name_pattern: string
          notes?: string | null
          trigger_source?: string
          triggered_at?: string
          triggered_by?: string | null
        }
        Update: {
          cutoff_date?: string | null
          deleted_count?: number
          deleted_rows?: NonNullable<Json>
          id?: string
          name_pattern?: string
          notes?: string | null
          trigger_source?: string
          triggered_at?: string
          triggered_by?: string | null
        }
        Relationships: []
      }
      waitlist: {
        Row: {
          created_at: string
          guest_email: string
          guest_name: string
          guest_phone: string | null
          id: string
          notified_at: string | null
          preferred_date: string
          resource_type: string
          site_id: string | null
          status: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          guest_email: string
          guest_name: string
          guest_phone?: string | null
          id?: string
          notified_at?: string | null
          preferred_date: string
          resource_type: string
          site_id?: string | null
          status?: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          guest_email?: string
          guest_name?: string
          guest_phone?: string | null
          id?: string
          notified_at?: string | null
          preferred_date?: string
          resource_type?: string
          site_id?: string | null
          status?: string
          tenant_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      access_codes_redeemed_view: {
        Row: {
          code_prefix: string | null
          created_at: string | null
          description: string | null
          duration_days: number | null
          granted_tier: string | null
          granted_until: string | null
          id: string | null
          is_active: boolean | null
          is_revoked: boolean | null
          max_uses: number | null
          redeemed_by_tenant_id: string | null
          redemption_active: boolean | null
          revoked_at: string | null
          revoked_reason: string | null
          tier: string | null
          updated_at: string | null
          used_count: number | null
          valid_from: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "access_code_redemptions_tenant_id_fkey"
            columns: ["redeemed_by_tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_code_redemptions_tenant_id_fkey"
            columns: ["redeemed_by_tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_reviews_public: {
        Row: {
          comment: string | null
          created_at: string | null
          guest_name: string | null
          id: string | null
          is_published: boolean | null
          rating: number | null
          site_id: string | null
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string | null
          guest_name?: string | null
          id?: string | null
          is_published?: boolean | null
          rating?: number | null
          site_id?: string | null
          tenant_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          guest_name?: string | null
          id?: string | null
          is_published?: boolean | null
          rating?: number | null
          site_id?: string | null
          tenant_id?: string | null
        }
        Relationships: []
      }
      site_settings_public: {
        Row: {
          accent_color: string | null
          business_description: string | null
          business_name: string | null
          created_at: string | null
          hero_image_url: string | null
          id: string | null
          logo_url: string | null
          primary_color: string | null
          secondary_color: string | null
          site_id: string | null
          tenant_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          business_description?: string | null
          business_name?: string | null
          created_at?: string | null
          hero_image_url?: string | null
          id?: string | null
          logo_url?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          site_id?: string | null
          tenant_id?: string | null
          updated_at?: string | null
        }
        Update: {
          accent_color?: string | null
          business_description?: string | null
          business_name?: string | null
          created_at?: string | null
          hero_image_url?: string | null
          id?: string | null
          logo_url?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          site_id?: string | null
          tenant_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "site_settings_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_settings_public: {
        Row: {
          accent_color: string | null
          business_description: string | null
          business_name: string | null
          created_at: string | null
          default_language: string | null
          hero_image_url: string | null
          id: string | null
          logo_url: string | null
          primary_color: string | null
          resource_type_descriptions: Json | null
          resource_type_names: Json | null
          secondary_color: string | null
          tenant_id: string | null
          timezone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          business_description?: string | null
          business_name?: string | null
          created_at?: string | null
          default_language?: string | null
          hero_image_url?: string | null
          id?: string | null
          logo_url?: string | null
          primary_color?: string | null
          resource_type_descriptions?: Json | null
          resource_type_names?: Json | null
          secondary_color?: string | null
          tenant_id?: string | null
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          accent_color?: string | null
          business_description?: string | null
          business_name?: string | null
          created_at?: string | null
          default_language?: string | null
          hero_image_url?: string | null
          id?: string | null
          logo_url?: string | null
          primary_color?: string | null
          resource_type_descriptions?: Json | null
          resource_type_names?: Json | null
          secondary_color?: string | null
          tenant_id?: string | null
          timezone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tenant_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenant_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants_public: {
        Row: {
          allowed_reservation_types: string[] | null
          id: string | null
          is_active: boolean | null
          name: string | null
          slug: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      tenants_safe: {
        Row: {
          allowed_reservation_types: string[] | null
          created_at: string | null
          discount_granted_by: string | null
          discount_percentage: number | null
          discount_reason: string | null
          id: string | null
          is_active: boolean | null
          name: string | null
          owner_user_id: string | null
          sample_end_date: string | null
          sample_start_date: string | null
          slug: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_status: string | null
          tier: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          allowed_reservation_types?: string[] | null
          created_at?: string | null
          discount_granted_by?: string | null
          discount_percentage?: number | null
          discount_reason?: string | null
          id?: string | null
          is_active?: boolean | null
          name?: string | null
          owner_user_id?: string | null
          sample_end_date?: string | null
          sample_start_date?: string | null
          slug?: string | null
          stripe_customer_id?: never
          stripe_subscription_id?: never
          subscription_status?: string | null
          tier?: string | null
          updated_at?: string | null
        }
        Update: {
          allowed_reservation_types?: string[] | null
          created_at?: string | null
          discount_granted_by?: string | null
          discount_percentage?: number | null
          discount_reason?: string | null
          id?: string | null
          is_active?: boolean | null
          name?: string | null
          owner_user_id?: string | null
          sample_end_date?: string | null
          sample_start_date?: string | null
          slug?: string | null
          stripe_customer_id?: never
          stripe_subscription_id?: never
          subscription_status?: string | null
          tier?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      accept_offer_by_guest: {
        Args: { _note?: string; _token: string }
        Returns: Json
      }
      acknowledge_security_event: {
        Args: { p_event_id: string }
        Returns: undefined
      }
      analyze_reservations_dashboard: {
        Args: { p_limit?: number; p_tenant_id: string }
        Returns: Json
      }
      assert_no_ci_leftover_rows: {
        Args: Record<PropertyKey, never>
        Returns: {
          check_name: string
          leftover_count: number
        }[]
      }
      audit_anon_access: {
        Args: Record<PropertyKey, never>
        Returns: {
          is_base_table: boolean
          is_flagged: boolean
          object_kind: string
          object_name: string
          object_schema: string
          privilege: string
        }[]
      }
      audit_reservation_authorization: {
        Args: Record<PropertyKey, never>
        Returns: {
          check_name: string
          detail: string
          object_kind: string
          object_name: string
          severity: string
          status: string
        }[]
      }
      claim_access_code: {
        Args: {
          p_access_code_id: string
          p_duration_days: number
          p_granted_tier: string
          p_granted_until: string
          p_tenant_id: string
          p_user_id: string
        }
        Returns: {
          reason: string
          redemption_id: string
          success: boolean
        }[]
      }
      claim_discount_code: {
        Args: {
          p_code: string
          p_reservation_type: string
          p_tenant_id: string
        }
        Returns: {
          discount_type: string
          discount_value: number
          id: string
        }[]
      }
      cleanup_expired_redemption_idempotency: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_audit_logs: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_booking_validation_logs: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_redemption_events: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_storage_rejection_telemetry: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      consume_guest_portal_rate_limit: {
        Args: { _bucket_key: string; _max: number; _window_seconds: number }
        Returns: boolean
      }
      copy_tenant_defaults_to_site: {
        Args: { p_site_id: string; p_tenant_id: string }
        Returns: undefined
      }
      create_access_code: {
        Args: {
          p_code: string
          p_description: string
          p_duration_days: number
          p_max_uses: number
          p_tier: string
          p_valid_from: string
          p_valid_until: string
        }
        Returns: string
      }
      create_tenant: {
        Args: {
          p_accent_color?: string
          p_allowed_reservation_types?: string[]
          p_business_address?: string
          p_business_description?: string
          p_business_email?: string
          p_business_phone?: string
          p_display_name?: string
          p_name: string
          p_primary_color?: string
          p_secondary_color?: string
          p_slug: string
          p_tier?: string
        }
        Returns: string
      }
      detect_security_alerts: {
        Args: { p_sensitivity?: number }
        Returns: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          dedupe_key: string
          detected_at: string
          event_type: string
          id: string
          score: number
          severity: string
          signals: NonNullable<Json>
          subject: string | null
          tenant_id: string | null
          user_id: string | null
          window_end: string | null
          window_start: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "security_events"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      diagnostics_caller_is_trusted: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      explain_reservations_dashboard: {
        Args: { p_limit?: number; p_tenant_id: string }
        Returns: {
          plan_line: string
        }[]
      }
      find_users_with_multiple_tenants: {
        Args: Record<PropertyKey, never>
        Returns: {
          resolved_tenant_id: string
          tenant_count: number
          tenant_ids: string[]
          tenant_names: string[]
          user_id: string
        }[]
      }
      get_active_tenants_public: {
        Args: Record<PropertyKey, never>
        Returns: {
          allowed_reservation_types: string[]
          id: string
          is_active: boolean
          name: string
          slug: string
        }[]
      }
      get_guest_portal_limit_health: {
        Args: Record<PropertyKey, never>
        Returns: {
          db_errors_1h: number
          db_errors_24h: number
          last_db_error_at: string
          last_refused_at: string
          refused_1h: number
          refused_24h: number
        }[]
      }
      get_offer_for_guest: { Args: { _token: string }; Returns: Json }
      get_public_availability_counts: {
        Args: {
          p_from: string
          p_reservation_types?: string[]
          p_site_id?: string
          p_tenant_id: string
          p_to: string
        }
        Returns: {
          day: string
          day_status: string
        }[]
      }
      get_published_reviews: {
        Args: { p_site_id?: string; p_tenant_id: string }
        Returns: {
          comment: string
          created_at: string
          guest_name: string
          id: string
          rating: number
          site_id: string
          tenant_id: string
        }[]
      }
      get_redemption_metrics_24h: { Args: { p_hours?: number }; Returns: Json }
      get_site_settings_public: {
        Args: { p_site_id: string }
        Returns: {
          accent_color: string
          business_description: string
          business_name: string
          created_at: string
          hero_image_url: string
          id: string
          logo_url: string
          primary_color: string
          secondary_color: string
          site_id: string
          tenant_id: string
          updated_at: string
        }[]
      }
      get_tenant_ical_feed_token: {
        Args: { p_tenant_id: string }
        Returns: string
      }
      get_tenant_membership_health: {
        Args: Record<PropertyKey, never>
        Returns: {
          total_memberships: number
          unique_users: number
          users_with_multiple_tenants: number
          users_with_no_resolvable_tenant: number
        }[]
      }
      get_tier_max_reservation_types: {
        Args: { p_tier: string }
        Returns: number
      }
      get_tier_max_resources_per_type: {
        Args: { p_tier: string }
        Returns: number
      }
      get_tier_max_resources_total: {
        Args: { p_tier: string }
        Returns: number
      }
      get_tier_max_sites: { Args: { p_tier: string }; Returns: number }
      get_tier_max_staff_users: { Args: { p_tier: string }; Returns: number }
      get_unconfirmed_users: {
        Args: { since_date: string }
        Returns: {
          created_at: string
          email: string
          id: string
        }[]
      }
      get_user_tenant_id: { Args: { p_user_id: string }; Returns: string }
      has_permission: {
        Args: { p_permission: string; p_tenant_id: string; p_user_id: string }
        Returns: boolean
      }
      has_tenant_role: {
        Args: {
          p_role: Database["public"]["Enums"]["app_role"]
          p_tenant_id: string
          p_user_id: string
        }
        Returns: boolean
      }
      is_account_active: { Args: { p_user_id: string }; Returns: boolean }
      is_custom_role_key_assignable_by_owner: {
        Args: { _custom_role_key: string; _tenant_id: string }
        Returns: boolean
      }
      is_system_admin: { Args: { p_user_id: string }; Returns: boolean }
      is_tenant_active: { Args: { p_tenant_id: string }; Returns: boolean }
      is_tenant_manager: {
        Args: { p_tenant_id: string; p_user_id: string }
        Returns: boolean
      }
      is_user_tenant_member: {
        Args: { p_tenant_id: string; p_user_id: string }
        Returns: boolean
      }
      is_valid_review_token: { Args: { p_token: string }; Returns: boolean }
      is_valid_review_token_for_reservation: {
        Args: { p_reservation_id: string; p_tenant_id: string; p_token: string }
        Returns: boolean
      }
      list_reservations_indexes: {
        Args: Record<PropertyKey, never>
        Returns: {
          indexdef: string
          indexname: string
        }[]
      }
      list_tenant_scoped_tables: {
        Args: Record<PropertyKey, never>
        Returns: {
          table_name: string
        }[]
      }
      log_booking_submission: {
        Args: {
          p_db_user: string
          p_jwt_role: string
          p_reservation_id: string
          p_scrubbed: string[]
          p_submitted: Json
          p_system_assigned: Json
          p_tenant_id: string
          p_trusted: boolean
        }
        Returns: undefined
      }
      log_reservation_access: {
        Args: {
          p_action: string
          p_record_count?: number
          p_site_id?: string
          p_tenant_id: string
        }
        Returns: undefined
      }
      log_reservation_pricing_decision: {
        Args: {
          p_db_user: string
          p_jwt_role: string
          p_kept: string[]
          p_reservation_id: string
          p_scrubbed: string[]
          p_submitted: Json
          p_tenant_id: string
          p_trusted: boolean
        }
        Returns: undefined
      }
      lookup_access_code_by_plaintext: {
        Args: { p_code: string }
        Returns: {
          code_hash: string
          code_prefix: string
          created_at: string
          created_by: string
          description: string | null
          duration_days: number
          id: string
          is_active: boolean
          is_revoked: boolean
          max_uses: number | null
          revoked_at: string | null
          revoked_reason: string | null
          tier: string
          updated_at: string
          used_count: number
          valid_from: string | null
          valid_until: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "access_codes"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      lookup_booking_token: {
        Args: { p_token: string }
        Returns: {
          created_at: string
          expires_at: string
          id: string
          is_revoked: boolean
          reservation_id: string
          tenant_id: string
          token: string
        }[]
      }
      mfa_requirement_met: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      public_reservation_guards_enabled: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      record_auth_failure: {
        Args: {
          p_email: string
          p_reason: string
          p_tenant_slug?: string
          p_user_agent?: string
        }
        Returns: undefined
      }
      record_guest_portal_limit_event: {
        Args: { _kind: string }
        Returns: undefined
      }
      run_test_reservation_cleanup: {
        Args: {
          p_override_cutoff?: string
          p_override_pattern?: string
          p_source?: string
        }
        Returns: number
      }
      seed_tenant_roles_and_permissions: {
        Args: { p_tenant_id: string }
        Returns: undefined
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      app_role: "superadmin" | "owner" | "admin" | "staff"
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
    Enums: {
      app_role: ["superadmin", "owner", "admin", "staff"],
    },
  },
} as const
