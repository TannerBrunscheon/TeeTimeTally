import { computed, ref, type App, type Ref } from 'vue';
import type { NavigationGuard } from 'vue-router';
import { authGuard, createAuth0 } from '@auth0/auth0-vue';

export interface AuthSessionAdapter {
  isLoading: Ref<boolean>;
  isAuthenticated: Ref<boolean>;
  userPicture: Ref<string | undefined>;
  getAccessToken(options?: { forceRefresh?: boolean }): Promise<string | undefined>;
  login(returnTo?: string): Promise<void>;
  register(): Promise<void>;
  logout(): Promise<void>;
  install(app: App): void;
  routeGuard: NavigationGuard;
}

export const isMockAuthEnabled =
  import.meta.env.DEV && import.meta.env.VITE_MOCK_AUTH === 'true';

function createAuth0Adapter(): AuthSessionAdapter {
  const auth0 = createAuth0({
    domain: import.meta.env.VITE_AUTH0_DOMAIN || '',
    clientId: import.meta.env.VITE_AUTH0_CLIENT_ID || '',
    authorizationParams: {
      redirect_uri: window.location.origin,
      audience: import.meta.env.VITE_AUTH0_AUDIENCE || '',
      scope: 'openid profile email offline_access',
    },
    useRefreshTokens: true,
    cacheLocation: 'localstorage',
  });

  return {
    isLoading: auth0.isLoading,
    isAuthenticated: auth0.isAuthenticated,
    userPicture: computed(() => auth0.user.value?.picture),
    getAccessToken: (options) =>
      auth0.getAccessTokenSilently(options?.forceRefresh ? { cacheMode: 'off' } : undefined),
    login: (returnTo) =>
      auth0.loginWithRedirect({
        appState: returnTo ? { target: returnTo } : undefined,
      }),
    register: () =>
      auth0.loginWithRedirect({
        authorizationParams: { screen_hint: 'signup' },
      }),
    logout: () =>
      auth0.logout({
        logoutParams: { returnTo: window.location.origin },
      }),
    install: (app) => {
      app.use(auth0);
    },
    routeGuard: authGuard,
  };
}

function createMockAuthAdapter(): AuthSessionAdapter {
  const isLoading = ref(false);
  const isAuthenticated = ref(true);
  const userPicture = ref<string | undefined>(undefined);

  return {
    isLoading,
    isAuthenticated,
    userPicture,
    getAccessToken: async () => 'dev-mock-token',
    login: async () => {
      isAuthenticated.value = true;
    },
    register: async () => {
      isAuthenticated.value = true;
    },
    logout: async () => {
      isAuthenticated.value = false;
    },
    install: () => {
      // No Auth0 plugin installed in DEV mock auth mode.
    },
    routeGuard: () => true,
  };
}

export const authSession: AuthSessionAdapter = isMockAuthEnabled
  ? createMockAuthAdapter()
  : createAuth0Adapter();

export function getAuthUserPicture(): string | undefined {
  return authSession.userPicture.value;
}
