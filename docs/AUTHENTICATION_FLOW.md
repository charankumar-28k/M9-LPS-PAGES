# Memories 9 — Authentication Flows

## 1. Customer Registration & Login
1. **Signup (`SignupPage.jsx`):** Calls `supabase.auth.signUp({ email, password, options: { data: { phone }, emailRedirectTo } })`. DB trigger `handle_new_auth_user()` creates `profiles` and assigns **only** `customer` in `user_roles`.
2. **Login (`LoginPage.jsx`):** Calls `supabase.auth.signInWithPassword({ email, password })`. `App.jsx` subscribes to `onAuthStateChange` and hydrates `customerProfileStore` from `public.profiles`.
3. **Password Reset (`ForgotPasswordPage.jsx` → `OtpVerificationPage.jsx` → `CreateNewPasswordPage.jsx`):** Uses `resetPasswordForEmail()`, `verifyOtp({ type: 'recovery' })`, and `updateUser({ password })`.
4. **Shared Session & Logout:** Customer (`/`), Events (`/m9/`), and Products (`/products/`) share `m9-customer-auth` on the same origin. `signOut()` clears the shared session across all three apps.

## 2. Admin & Operations (RM/PM) Login
1. **Admin (`frontend/admin/src/context/AuthContext.jsx`):** `signInWithPassword` → `fetchUserProfileAndRoles` → requires `roles.includes('admin')` and `availability_status !== 'Inactive'`.
2. **Operations (`frontend/operations/src/context/AuthContext.jsx`):** `signInWithPassword` → `fetchUserProfileAndRoles` → verifies `'pm'` for PM portal or `'rm'`/`'admin'` for RM portal. `switchRole()` only permits switching between roles in `user.verifiedRoles`.
