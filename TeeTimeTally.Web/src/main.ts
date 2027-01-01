import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './assets/theme.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createAuth0 } from '@auth0/auth0-vue';

import App from './App.vue';
import router from './router';
import { registerTokenProvider } from './lib/api';

const app = createApp(App);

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

registerTokenProvider((options) =>
  auth0.getAccessTokenSilently(options?.forceRefresh ? { cacheMode: 'off' } : undefined),
);

app.use(createPinia());
app.use(auth0);
app.use(router);

app.mount('#app');
