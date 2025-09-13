export interface Release {
  tag_name: string;
  name: string;
  published_at: Date;
  body: string;
  s3_keys: string[];
  upload_time: Date;
}

export interface ReleaseConfig {
  last_updated: Date;
  releases: Release[];
}

let cachedReleaseConfig: ReleaseConfig | null = null;

export async function fetchReleaseConfig(): Promise<ReleaseConfig | null> {
  if (cachedReleaseConfig) {
    return cachedReleaseConfig;
  }

  const s3Host = process.env.NEXT_PUBLIC_S3_HOST || 'https://saa-dl.undownding.dev';

  if (!s3Host) {
    console.warn('NEXT_PUBLIC_S3_HOST not configured');
    return null;
  }

  try {
    const response = await fetch(`${s3Host}/config/releases.json`, {
      method: 'GET',
      mode: 'cors',
      credentials: 'omit',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch release config: ${response.status}`);
    }

    const config: ReleaseConfig = await response.json();
    cachedReleaseConfig = config;

    console.log('Release config loaded successfully');
    console.log(config)
    return config;
  } catch (error) {
    console.error('Error fetching release config:', error);
    return null;
  }
}

export function getReleaseConfig(): ReleaseConfig | null {
  return cachedReleaseConfig;
}
