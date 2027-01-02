import './assets/theme.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';

import App from './App.vue';
import router from './router';
import { registerTokenProvider } from './lib/api';
import { authSession } from './lib/authSession';

async function bootstrap() {
  if (import.meta.env.DEV && import.meta.env.VITE_MOCK_API === 'true') {
    const { installDevMockApi } = await import('./lib/devMockApi');
    installDevMockApi();
  }

  const app = createApp(App);

  registerTokenProvider((options) => authSession.getAccessToken(options));

  app.use(createPinia());
  authSession.install(app);
  app.use(router);

  app.mount('#app');
}

void bootstrap();
