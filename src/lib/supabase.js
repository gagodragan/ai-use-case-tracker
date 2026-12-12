import { createClient } from '@supabase/supabase-js'

// Trim and strip quotes: values pasted into hosting dashboards often carry them.
const clean = (v) => (v ?? '').trim().replace(/^['"]|['"]$/g, '')
const url = clean(import.meta.env.VITE_SUPABASE_URL)
const anonKey = clean(import.meta.env.VITE_SUPABASE_ANON_KEY)

// Set when the environment variables are missing or invalid. main.jsx then shows a
// readable setup message instead of a blank page.
export let configError = null

let client = null
if (!url || !anonKey) {
  configError = 'VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is not set.'
} else if (!/^https?:\/\//.test(url)) {
  configError = `VITE_SUPABASE_URL must start with https:// (it is "${url.slice(0, 40)}").`
} else {
  try {
    client = createClient(url, anonKey)
  } catch (e) {
    configError = `Could not create the Supabase client: ${e.message}`
  }
}
if (configError) console.error(configError)

export const supabase = client
