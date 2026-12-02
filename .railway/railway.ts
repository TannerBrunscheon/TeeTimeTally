import { database, defineRailway, github, group, project, service, volume } from "railway/iac";

/**
 * TeeTimeTally Railway Infrastructure as Code (.railway/railway.ts).
 *
 * Supports both Railway `test` (tracking `develop`, app sleeping enabled)
 * and `prod` (tracking `main`, always awake, custom domain `teetimetally.com`).
 *
 * Variables are intentionally left unmanaged (`variables: { managed: false }`)
 * so existing Auth0, DB, and Flyway secrets stay in Railway and never touch Git.
 */
export default defineRailway((ctx) => {
  const isProd = ctx.environment === "prod";
  const branch = isProd ? "main" : "develop";
  const repoSource = github("TannerBrunscheon/TeeTimeTally", {
    branch,
    checkSuites: false,
  });

  // Preserve the existing Postgres 16 cluster & 500 MB volume untouched.
  const databaseService = database("Database", "postgres", {
    image: "ghcr.io/railwayapp-templates/postgres-ssl:16",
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
    sizeMB: 500,
  });

  const flyway = service("Flyway", {
    source: repoSource,
    build: {
      builder: "NIXPACKS",
      buildEnvironment: "V3",
      watchPatterns: ["/TeeTimeTally.Database/*"],
    },
    start: "flyway migrate",
    replicas: { "us-east4-eqdc4a": 1 },
    deploy: {
      runtime: "V2",
      sleepApplication: true,
      ipv6EgressEnabled: false,
      useLegacyStacker: false,
    },
    networking: {
      privateNetworkEndpoint: "teetimetally-8267730b",
    },
  });

  const api = service("API", {
    source: github("TannerBrunscheon/TeeTimeTally", {
      branch,
      checkSuites: false,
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
        "/build/Railway/api.railway.json",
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
  });

  const vue = service("Vue", {
    source: repoSource,
    build: {
      builder: "DOCKERFILE",
      dockerfilePath: "/build/Dockerfiles/Web.Dockerfile",
      watchPatterns: [
        "/TeeTimeTally.Web/**",
        "/build/Dockerfiles/Web.Dockerfile",
        "/build/Dockerfiles/Caddyfile",
        "/build/Railway/web.railway.json",
      ],
    },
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
    ...(isProd ? { domains: [{ domain: "teetimetally.com", port: 8080 }] } : {}),
  });

  const frontendGroup = group("Frontend", [vue]);
  const apiGroup = group("API", [api]);
  const databaseGroup = group("Database", [databaseService, flyway]);

  return project("TeeTimeTally", {
    variables: { managed: false },
    resources: [slaveVolume, frontendGroup, apiGroup, databaseGroup],
  } as Parameters<typeof project>[1]);
});
