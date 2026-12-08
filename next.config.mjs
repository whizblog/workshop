const exporting = process.env.WHIZ_STATIC_EXPORT === '1';
const basePath = process.env.BASE_PATH || '';
if (exporting && process.env.WHIZ_SOURCE === 'api')
  throw new Error(
    'The public Pages demo must use fixtures. Use a server deployment for API mode.',
  );
export default {
  poweredByHeader: false,
  basePath,
  trailingSlash: true,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(exporting ? { output: 'export' } : {}),
  outputFileTracingIncludes: { '/*': ['./content/fixtures.json'] },
};
