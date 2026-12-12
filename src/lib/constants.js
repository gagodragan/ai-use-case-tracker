// Keep these in sync with the check constraints in supabase/migrations/.
export const AI_TOOLS = ['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other']
export const STATUSES = ['Idea', 'Testing', 'In use', 'Rejected']

export const REPO_URL = 'https://github.com/gagodragan/ai-use-case-tracker'

// Shown on the login page so the grader can test the manager role.
// Fill in once the demo manager account exists in Supabase.
export const DEMO_MANAGER = {
  email: 'manager@demo.com',
  password: 'TODO-set-after-creating-account',
}
