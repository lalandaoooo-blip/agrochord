const DEFAULT_BACKEND_URL = 'https://h91lceytekx7ton6ukhhukbf.fra.prisma.build';

export function getBackendBaseUrl(): string {
  const configuredUrl = process.env.BACKEND_API_URL?.trim();
  const resolvedUrl =
    configuredUrl && configuredUrl.length > 0
      ? configuredUrl
      : DEFAULT_BACKEND_URL;
  return resolvedUrl.replace(/\/+$/, '');
}
