#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const repoRoot = resolve(import.meta.dirname, '..');
const apiProject = resolve(repoRoot, 'TeeTimeTally.API', 'TeeTimeTally.API.csproj');
const openApiPath = resolve(repoRoot, 'TeeTimeTally.Web', 'openapi.json');

const env = {
  ...process.env,
  ASPNETCORE_ENVIRONMENT: 'Development',
  DBConnectionString: process.env.DBConnectionString || 'Host=localhost;Database=openapi;Username=openapi;Password=openapi',
  'Auth0:Domain': process.env['Auth0:Domain'] || 'example.us.auth0.com',
  'Auth0:Audience': process.env['Auth0:Audience'] || 'https://api.example.com',
};

const buildResult = spawnSync(
  'dotnet',
  ['build', apiProject, '-p:GenerateOpenApi=true', '-c', 'Debug'],
  { cwd: repoRoot, env, stdio: 'inherit' },
);

if (buildResult.status !== 0) {
  process.exit(buildResult.status ?? 1);
}

if (!existsSync(openApiPath)) {
  console.error(`Expected OpenAPI document at ${openApiPath} but it was not created.`);
  process.exit(1);
}

const codegenResult = spawnSync(
  'npm',
  ['--prefix', resolve(repoRoot, 'TeeTimeTally.Web'), 'run', 'generate:types'],
  { cwd: repoRoot, stdio: 'inherit' },
);

process.exit(codegenResult.status ?? 1);
