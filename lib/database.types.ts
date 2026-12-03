export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      appointments: {
        Row: {
          business_id: string;
          cancellation_token: string;
          client_nom: string;
          client_telephone: string;
          created_at: string | null;
          date_heure: string;
          duree_minutes: number;
          id: string;
          notes: string | null;
          service_id: string | null;
          statut: string | null;
          updated_at: string | null;
        };
        Insert: {
          business_id: string;
          cancellation_token?: string;
          client_nom: string;
          client_telephone: string;
          created_at?: string | null;
          date_heure: string;
          duree_minutes?: number;
          id?: string;
          notes?: string | null;
          service_id?: string | null;
          statut?: string | null;
          updated_at?: string | null;
        };
        Update: {
          business_id?: string;
          cancellation_token?: string;
          client_nom?: string;
          client_telephone?: string;
          created_at?: string | null;
          date_heure?: string;
          duree_minutes?: number;
          id?: string;
          notes?: string | null;
          service_id?: string | null;
          statut?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "appointments_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appointments_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "public_business_info";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appointments_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "services";
            referencedColumns: ["id"];
          },
        ];
      };
      business_hours: {
        Row: {
          business_id: string;
          created_at: string | null;
          ferme: boolean | null;
          heure_fermeture: string;
          heure_ouverture: string;
          id: string;
          jour_semaine: number;
        };
        Insert: {
          business_id: string;
          created_at?: string | null;
          ferme?: boolean | null;
          heure_fermeture: string;
          heure_ouverture: string;
          id?: string;
          jour_semaine: number;
        };
        Update: {
          business_id?: string;
          created_at?: string | null;
          ferme?: boolean | null;
          heure_fermeture?: string;
          heure_ouverture?: string;
          id?: string;
          jour_semaine?: number;
        };
        Relationships: [
          {
            foreignKeyName: "business_hours_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "business_hours_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "public_business_info";
            referencedColumns: ["id"];
          },
        ];
      };
      businesses: {
        Row: {
          adresse: string | null;
          created_at: string | null;
          description: string | null;
          fuseau_horaire: string;
          id: string;
          logo_url: string | null;
          nom: string;
          owner_id: string;
          pays: string;
          plan: string | null;
          slug: string;
          telephone: string;
          trial_ends_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          adresse?: string | null;
          created_at?: string | null;
          description?: string | null;
          fuseau_horaire?: string;
          id?: string;
          logo_url?: string | null;
          nom: string;
          owner_id: string;
          pays?: string;
          plan?: string | null;
          slug: string;
          telephone: string;
          trial_ends_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          adresse?: string | null;
          created_at?: string | null;
          description?: string | null;
          fuseau_horaire?: string;
          id?: string;
          logo_url?: string | null;
          nom?: string;
          owner_id?: string;
          pays?: string;
          plan?: string | null;
          slug?: string;
          telephone?: string;
          trial_ends_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      reminder_logs: {
        Row: {
          appointment_id: string;
          created_at: string | null;
          envoye_a: string | null;
          erreur: string | null;
          id: string;
          meta_message_id: string | null;
          next_attempt_at: string | null;
          sent_at: string | null;
          statut: string | null;
          tentatives: number;
          type: string;
        };
        Insert: {
          appointment_id: string;
          created_at?: string | null;
          envoye_a?: string | null;
          erreur?: string | null;
          id?: string;
          meta_message_id?: string | null;
          next_attempt_at?: string | null;
          sent_at?: string | null;
          statut?: string | null;
          tentatives?: number;
          type: string;
        };
        Update: {
          appointment_id?: string;
          created_at?: string | null;
          envoye_a?: string | null;
          erreur?: string | null;
          id?: string;
          meta_message_id?: string | null;
          next_attempt_at?: string | null;
          sent_at?: string | null;
          statut?: string | null;
          tentatives?: number;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reminder_logs_appointment_id_fkey";
            columns: ["appointment_id"];
            isOneToOne: false;
            referencedRelation: "appointments";
            referencedColumns: ["id"];
          },
        ];
      };
      services: {
        Row: {
          actif: boolean | null;
          business_id: string;
          created_at: string | null;
          date_fin: string | null;
          description: string | null;
          duree_minutes: number;
          id: string;
          nom: string;
          prix: number;
          updated_at: string | null;
        };
        Insert: {
          actif?: boolean | null;
          business_id: string;
          created_at?: string | null;
          date_fin?: string | null;
          description?: string | null;
          duree_minutes?: number;
          id?: string;
          nom: string;
          prix?: number;
          updated_at?: string | null;
        };
        Update: {
          actif?: boolean | null;
          business_id?: string;
          created_at?: string | null;
          date_fin?: string | null;
          description?: string | null;
          duree_minutes?: number;
          id?: string;
          nom?: string;
          prix?: number;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "services_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "services_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "public_business_info";
            referencedColumns: ["id"];
          },
        ];
      };
      subscription_payments: {
        Row: {
          business_id: string;
          created_at: string;
          devise: string;
          flutterwave_transaction_id: string | null;
          flutterwave_tx_ref: string;
          id: string;
          methode_paiement: string | null;
          montant: number;
          periode_debut: string | null;
          periode_fin: string | null;
          statut: string;
          updated_at: string;
        };
        Insert: {
          business_id: string;
          created_at?: string;
          devise?: string;
          flutterwave_transaction_id?: string | null;
          flutterwave_tx_ref: string;
          id?: string;
          methode_paiement?: string | null;
          montant: number;
          periode_debut?: string | null;
          periode_fin?: string | null;
          statut?: string;
          updated_at?: string;
        };
        Update: {
          business_id?: string;
          created_at?: string;
          devise?: string;
          flutterwave_transaction_id?: string | null;
          flutterwave_tx_ref?: string;
          id?: string;
          methode_paiement?: string | null;
          montant?: number;
          periode_debut?: string | null;
          periode_fin?: string | null;
          statut?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "subscription_payments_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "subscription_payments_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "public_business_info";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      public_business_info: {
        Row: {
          description: string | null;
          fuseau_horaire: string | null;
          id: string | null;
          logo_url: string | null;
          nom: string | null;
          slug: string | null;
        };
        Insert: {
          description?: string | null;
          fuseau_horaire?: string | null;
          id?: string | null;
          logo_url?: string | null;
          nom?: string | null;
          slug?: string | null;
        };
        Update: {
          description?: string | null;
          fuseau_horaire?: string | null;
          id?: string | null;
          logo_url?: string | null;
          nom?: string | null;
          slug?: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      activer_abonnement: {
        Args: {
          p_flutterwave_transaction_id: string;
          p_methode_paiement: string;
          p_tx_ref: string;
        };
        Returns: boolean;
      };
      annuler_reservation_publique: {
        Args: { p_token: string };
        Returns: boolean;
      };
      creer_reservation_publique: {
        Args: {
          p_client_nom: string;
          p_client_telephone: string;
          p_date: string;
          p_heure: string;
          p_service_id: string;
          p_slug: string;
        };
        Returns: string;
      };
      est_proprietaire_du_business: {
        Args: { p_business_id: string };
        Returns: boolean;
      };
      lister_creneaux_publics: {
        Args: { p_date: string; p_service_id: string; p_slug: string };
        Returns: {
          disponible: boolean;
          heure: string;
        }[];
      };
      lister_services_publics: {
        Args: { p_slug: string };
        Returns: {
          description: string;
          duree_minutes: number;
          id: string;
          nom: string;
          prix: number;
        }[];
      };
      obtenir_annulation_publique: {
        Args: { p_token: string };
        Returns: {
          business_nom: string;
          date_heure: string;
          service_nom: string;
          statut: string;
        }[];
      };
      obtenir_business_public: {
        Args: { p_slug: string };
        Returns: {
          description: string;
          id: string;
          logo_url: string;
          nom: string;
          slug: string;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
