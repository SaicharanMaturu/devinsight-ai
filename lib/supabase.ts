import { createClient } from '@supabase/supabase-js'

let supabase: ReturnType<typeof createClient> | null = null

function getSupabaseClient() {
  if (!supabase && typeof window !== 'undefined') {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Missing Supabase environment variables. Please check .env.local')
    }

    supabase = createClient(supabaseUrl, supabaseAnonKey)
  }
  return supabase
}

// Auth helpers
export async function signUp(email: string, password: string) {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase not initialized')
  return await client.auth.signUp({
    email,
    password,
  })
}

export async function signIn(email: string, password: string) {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase not initialized')
  return await client.auth.signInWithPassword({
    email,
    password,
  })
}

export async function signOut() {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase not initialized')
  return await client.auth.signOut()
}

export async function getCurrentUser() {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase not initialized')
  const { data } = await client.auth.getSession()
  return data.session?.user
}

export async function resetPasswordForEmail(email: string, redirectUrl: string) {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase not initialized')
  return await client.auth.resetPasswordForEmail(email, {
    redirectTo: redirectUrl,
  })
}

export async function updateUserPassword(password: string) {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase not initialized')
  return await client.auth.updateUser({
    password: password,
  })
}

export async function verifyOtp(email: string, token: string, type: 'recovery' | 'signup' | 'magiclink' | 'invite') {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase not initialized')
  return await client.auth.verifyOtp({
    email,
    token,
    type,
  })
}

export async function resetPasswordWithCode(password: string) {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase not initialized')
  return await client.auth.updateUser({
    password: password,
  })
}
