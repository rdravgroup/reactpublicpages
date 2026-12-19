/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  readonly VITE_PLUTONEA_API_URL?: string
  readonly VITE_GOOGLE_OAUTH_CLIENT_ID?: string
  readonly VITE_GOOGLE_PICKER_API_KEY?: string
  readonly VITE_GOOGLE_PICKER_APP_ID?: string
}

interface ImportMeta { readonly env: ImportMetaEnv }
