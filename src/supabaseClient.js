import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://crkqyrhwtbreeotioepn.supabase.co'
const supabaseAnonKey = 'sb_publishable_FPDxlzNH_KRIW8Tp1qirzg_jx5MDqax'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
