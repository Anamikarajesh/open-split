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
            profiles: {
                Row: {
                    id: string;
                    email: string;
                    display_name: string | null;
                    avatar_key: string;
                    upi_qr_url: string | null;
                    wallet_address: string | null;
                    created_at: string;
                };
                Insert: {
                    id: string;
                    email: string;
                    display_name?: string | null;
                    avatar_key?: string;
                    upi_qr_url?: string | null;
                    wallet_address?: string | null;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    email?: string;
                    display_name?: string | null;
                    avatar_key?: string;
                    upi_qr_url?: string | null;
                    wallet_address?: string | null;
                    created_at?: string;
                };
            };
            categories: {
                Row: {
                    id: string;
                    name: string;
                    icon: string;
                    color: string;
                };
                Insert: {
                    id: string;
                    name: string;
                    icon: string;
                    color: string;
                };
                Update: {
                    id?: string;
                    name?: string;
                    icon?: string;
                    color?: string;
                };
            };
            groups: {
                Row: {
                    id: string;
                    name: string;
                    description: string | null;
                    invite_code: string;
                    created_by: string;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    name: string;
                    description?: string | null;
                    invite_code?: string;
                    created_by: string;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    name?: string;
                    description?: string | null;
                    invite_code?: string;
                    created_by?: string;
                    created_at?: string;
                };
            };
            group_members: {
                Row: {
                    group_id: string;
                    user_id: string;
                    joined_at: string;
                };
                Insert: {
                    group_id: string;
                    user_id: string;
                    joined_at?: string;
                };
                Update: {
                    group_id?: string;
                    user_id?: string;
                    joined_at?: string;
                };
            };
            expenses: {
                Row: {
                    id: string;
                    group_id: string;
                    category_id: string;
                    title: string;
                    total_amount: number;
                    paid_by: string;
                    receipt_url: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    group_id: string;
                    category_id?: string;
                    title: string;
                    total_amount: number;
                    paid_by: string;
                    receipt_url?: string | null;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    group_id?: string;
                    category_id?: string;
                    title?: string;
                    total_amount?: number;
                    paid_by?: string;
                    receipt_url?: string | null;
                    created_at?: string;
                };
            };
            expense_items: {
                Row: {
                    id: string;
                    expense_id: string;
                    name: string;
                    price: number;
                    quantity: number;
                };
                Insert: {
                    id?: string;
                    expense_id: string;
                    name: string;
                    price: number;
                    quantity?: number;
                };
                Update: {
                    id?: string;
                    expense_id?: string;
                    name?: string;
                    price?: number;
                    quantity?: number;
                };
            };
            expense_splits: {
                Row: {
                    id: string;
                    expense_id: string;
                    user_id: string;
                    amount: number;
                    is_settled: boolean;
                };
                Insert: {
                    id?: string;
                    expense_id: string;
                    user_id: string;
                    amount: number;
                    is_settled?: boolean;
                };
                Update: {
                    id?: string;
                    expense_id?: string;
                    user_id?: string;
                    amount?: number;
                    is_settled?: boolean;
                };
            };
            settlements: {
                Row: {
                    id: string;
                    group_id: string;
                    from_user: string;
                    to_user: string;
                    amount: number;
                    proof_url: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    group_id: string;
                    from_user: string;
                    to_user: string;
                    amount: number;
                    proof_url?: string | null;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    group_id?: string;
                    from_user?: string;
                    to_user?: string;
                    amount?: number;
                    proof_url?: string | null;
                    created_at?: string;
                };
            };
            messages: {
                Row: {
                    id: string;
                    group_id: string;
                    user_id: string;
                    content: string | null;
                    gif_key: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    group_id: string;
                    user_id: string;
                    content?: string | null;
                    gif_key?: string | null;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    group_id?: string;
                    user_id?: string;
                    content?: string | null;
                    gif_key?: string | null;
                    created_at?: string;
                };
            };
        };
        Views: {
            [_ in never]: never;
        };
        Functions: {
            [_ in never]: never;
        };
        Enums: {
            [_ in never]: never;
        };
    };
}

// Convenience types
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Group = Database['public']['Tables']['groups']['Row'];
export type GroupMember = Database['public']['Tables']['group_members']['Row'];
export type Expense = Database['public']['Tables']['expenses']['Row'];
export type ExpenseItem = Database['public']['Tables']['expense_items']['Row'];
export type ExpenseSplit = Database['public']['Tables']['expense_splits']['Row'];
export type Settlement = Database['public']['Tables']['settlements']['Row'];
export type Message = Database['public']['Tables']['messages']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
