/** Retained Feishu OpenAPI declarations from satori@662c3daff128b4b610ebbc393bac388679e60010. */
import {type BaseResponse, Internal} from '../internal.ts'

declare module '../internal.ts' {
  interface Internal {
    auth: Auth.Methods
  }
}

export namespace Auth {
  export interface Methods {
    /**
     * Self-built app obtains tenant_access_token
     * @see https://open.feishu.cn/document/ukTMukTMukTM/ukDNz4SO0MjL5QzM/auth-v3/auth/tenant_access_token_internal
     */
    tenantAccessTokenInternal(body: TenantAccessTokenInternalRequest): Promise<Auth.TenantAccessTokenInternalResponse>
    /**
     * Self-built app obtains app_access_token
     * @see https://open.feishu.cn/document/ukTMukTMukTM/ukDNz4SO0MjL5QzM/auth-v3/auth/app_access_token_internal
     */
    appAccessTokenInternal(body: AppAccessTokenInternalRequest): Promise<Auth.AppAccessTokenInternalResponse>
    /**
     * Reacquire app_ticket
     * @see https://open.feishu.cn/document/ukTMukTMukTM/ukDNz4SO0MjL5QzM/auth-v3/auth/app_ticket_resend
     */
    appTicketResend(body: AppTicketResendRequest): Promise<void>
    /**
     * Store app gets app_access_token
     * @see https://open.feishu.cn/document/ukTMukTMukTM/ukDNz4SO0MjL5QzM/auth-v3/auth/app_access_token
     */
    appAccessToken(body: AppAccessTokenRequest): Promise<Auth.AppAccessTokenResponse>
    /**
     * Store app gets tenant_access_token
     * @see https://open.feishu.cn/document/ukTMukTMukTM/ukDNz4SO0MjL5QzM/auth-v3/auth/tenant_access_token
     */
    tenantAccessToken(body: TenantAccessTokenRequest): Promise<Auth.TenantAccessTokenResponse>
  }

  export interface TenantAccessTokenInternalRequest {
    /** Application unique Mon identifier, obtained after creating the application */
    app_id: string
    /** Application secret key, obtained after creating an application */
    app_secret: string
  }

  export interface TenantAccessTokenInternalResponse extends BaseResponse {
    //** Access token */
    tenant_access_token?: string
    /** app_access_token expiration time */
    expire?: number
  }

  export interface AppAccessTokenInternalRequest {
    /** Application unique Mon identifier, obtained after creating the application */
    app_id: string
    /** Application secret key, obtained after creating an application */
    app_secret: string
  }

  export interface AppAccessTokenInternalResponse extends BaseResponse {
    //** Access token */
    app_access_token?: string
    /** app_access_token expiration time */
    expire?: number
  }

  export interface AppTicketResendRequest {
    /** Application unique Mon identifier, obtained after creating the application */
    app_id: string
    /** Application secret key, obtained after creating an application */
    app_secret: string
  }

  export interface AppAccessTokenRequest {
    /** Application unique Mon identifier, obtained after creating the application */
    app_id: string
    /** Application secret key, obtained after creating an application */
    app_secret: string
    /** Temporary credentials pushed to the app by the Platform on an hourly basis, obtained through the Passed event listening mechanism */
    app_ticket: string
  }

  export interface AppAccessTokenResponse extends BaseResponse {
    //** Access token */
    app_access_token?: string
    /** app_access_token expiration time */
    expire?: number
  }

  export interface TenantAccessTokenRequest {
    /** Application unique Mon identifier, create application */
    app_access_token: string
    /** Application secret key, obtained after creating an application */
    tenant_key: string
  }

  export interface TenantAccessTokenResponse extends BaseResponse {
    //** Access token */
    tenant_access_token?: string
    /** app_access_token expiration time */
    expire?: number
  }
}

Internal.define({
  '/auth/v3/tenant_access_token/internal': {
    POST: { name: 'auth.tenantAccessTokenInternal', type: 'raw-json' },
  },
  '/auth/v3/app_access_token/internal': {
    POST: { name: 'auth.appAccessTokenInternal', type: 'raw-json' },
  },
  '/auth/v3/app_ticket/resend': {
    POST: 'auth.appTicketResend',
  },
  '/auth/v3/app_access_token': {
    POST: { name: 'auth.appAccessToken', type: 'raw-json' },
  },
  '/auth/v3/tenant_access_token': {
    POST: { name: 'auth.tenantAccessToken', type: 'raw-json' },
  },
})
