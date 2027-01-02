import {
  database,
  defineRailway,
  github,
  group,
  preserve,
  project,
  service,
  volume,
} from "railway/iac";

/**
 * TeeTimeTally Railway Infrastructure as Code (.railway/railway.ts).
 *
 * Supports both Railway `test` (tracking `develop`, app sleeping enabled)
 * and `prod` (tracking `main`, always awake, custom domain `teetimetally.com`).
 *
 * Existing Auth0, Postgres, and Flyway credentials stay in Railway via `preserve()`,
 * while `API_INTERNAL_URL` is declared in code so Caddy proxies `/api/*` over Railway's
 * private network and draws the `API -> UI` dependency arrow automatically.
 */
export default defineRailway((ctx) => {
  const isProd = ctx.environment === "prod";
  const branch = isProd ? "main" : "develop";
  const repoSource = github("TannerBrunscheon/TeeTimeTally", {
    branch,
    checkSuites: true,
  });

  // Preserve the existing Postgres 18 cluster & volume untouched.
  const databaseService = database("Database", "postgres", {
    image: "ghcr.io/railwayapp-templates/postgres-ssl:18",
    output: "DATABASE_URL",
    defaultMountPath: "/var/lib/postgresql/data",
    region: "us-east4-eqdc4a",
  });
  databaseService.deploy = {
    multiRegionConfig: { "us-east4-eqdc4a": { numReplicas: 1 } },
    requiredMountPath: "/var/lib/postgresql/data",
    runtime: "V2",
    ...(isProd ? {} : { sleepApplication: true }),
    ipv6EgressEnabled: false,
    useLegacyStacker: false,
  };
  databaseService.networking = {
    privateNetworkEndpoint: "postgres",
  };

  const slaveVolume = volume("slave-volume", {
    alerts: { usage: { "80": {}, "95": {}, "100": {} } },
    allowOnlineResize: true,
    region: "us-east4-eqdc4a",
    sizeMB: isProd ? 1024 : 500,
  });

  const flyway = service("Flyway", {
    source: repoSource,
    build: {
      builder: "DOCKERFILE",
      dockerfilePath: "/build/Dockerfiles/Flyway.Dockerfile",
      buildEnvironment: "V3",
      watchPatterns: [
        "/TeeTimeTally.Database/migrations/**",
        "/build/Dockerfiles/Flyway.Dockerfile",
      ],
    },
    start: "flyway -connectRetries=15 -connectRetriesInterval=3 migrate",
    replicas: { "us-east4-eqdc4a": 1 },
    deploy: {
      runtime: "V2",
      sleepApplication: true,
      restartPolicyType: "NEVER",
      ipv6EgressEnabled: false,
      useLegacyStacker: false,
    },
    networking: {
      privateNetworkEndpoint: "teetimetally-8267730b",
    },
    env: {
      FLYWAY_PASSWORD: preserve(),
      FLYWAY_URL: preserve(),
      FLYWAY_USER: preserve(),
      PGHOST: preserve(),
      PGPORT: preserve(),
      POSTGRES_DB: preserve(),
      POSTGRES_PASSWORD: preserve(),
      POSTGRES_USER: preserve(),
    },
  });

  const api = service("API", {
    source: github("TannerBrunscheon/TeeTimeTally", {
      branch,
      checkSuites: true,
      rootDirectory: "",
    }),
    build: {
      builder: "DOCKERFILE",
      dockerfilePath: "/build/Dockerfiles/API.Dockerfile",
      buildCommand: "",
      buildEnvironment: "V3",
      watchPatterns: [
        "/TeeTimeTally.API/**",
        "/Directory.Packages.props",
        "/build/Dockerfiles/API.Dockerfile",
      ],
    },
    healthcheck: "/health",
    replicas: { "us-east4-eqdc4a": 1 },
    deploy: {
      runtime: "V2",
      sleepApplication: !isProd,
      restartPolicyType: "ON_FAILURE",
      restartPolicyMaxRetries: 10,
      ipv6EgressEnabled: false,
      useLegacyStacker: false,
      ...(isProd
        ? {}
        : {
            limitOverride: {
              containers: {
                cpu: 1,
                memoryBytes: 8000000000,
              },
            },
          }),
    },
    networking: {
      privateNetworkEndpoint: "teetimetally",
    },
    tracing: {
      enabled: true,
    },
    env: {
      "Auth0:Audience": preserve(),
      "Auth0:Domain": preserve(),
      DBConnectionString: preserve(),
      OTEL_LOGS_EXPORTER: "none",
      OTEL_METRICS_EXPORTER: "none",
      PGHOST: preserve(),
      PORT: preserve(),
      POSTGRES_DB: preserve(),
      POSTGRES_PASSWORD: preserve(),
      POSTGRES_USER: preserve(),
      ...(isProd
        ? {}
        : {
            "Auth:BootstrapAdminEmail": preserve(),
            Cors__AllowedOrigins__0: preserve(),
            Cors__AllowedOrigins__1: preserve(),
          }),
    },
  });

  const ui = service("UI", {
    source: repoSource,
    build: {
      builder: "DOCKERFILE",
      dockerfilePath: "/build/Dockerfiles/Web.Dockerfile",
      watchPatterns: [
        "/TeeTimeTally.Web/**",
        "/build/Dockerfiles/Web.Dockerfile",
        "/build/Dockerfiles/Caddyfile",
      ],
    },
    healthcheck: "/healthz",
    replicas: { "us-east4-eqdc4a": 1 },
    deploy: {
      runtime: "V2",
      sleepApplication: !isProd,
      restartPolicyType: "ON_FAILURE",
      restartPolicyMaxRetries: 10,
      ipv6EgressEnabled: false,
      useLegacyStacker: false,
    },
    networking: {
      privateNetworkEndpoint: "teetimetallyvue",
    },
    tracing: {
      enabled: true,
    },
    env: {
      OTEL_LOGS_EXPORTER: "none",
      OTEL_METRICS_EXPORTER: "none",
      PORT: preserve(),
      VITE_AUTH0_AUDIENCE: preserve(),
      VITE_AUTH0_CLIENT_ID: preserve(),
      VITE_AUTH0_DOMAIN: preserve(),
      // Route all /api/* browser traffic via Caddy over Railway private networking (0 public API egress).
      API_INTERNAL_URL: "http://${{API.RAILWAY_PRIVATE_DOMAIN}}:8080",
    },
    ...(isProd ? { domains: [{ domain: "teetimetally.com", port: 8080 }] } : {}),
  });

  const frontendGroup = group("Frontend", [ui]);
  const apiGroup = group("API", [api]);
  const databaseGroup = group("Database", [databaseService, flyway]);

  return project("TeeTimeTally", {
    resources: [slaveVolume, frontendGroup, apiGroup, databaseGroup],
  });
});
