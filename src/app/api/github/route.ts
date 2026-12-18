import { NextResponse } from 'next/server';

export const revalidate = 3600;

export interface GitHubTelemetryResponse {
  login: string;
  publicRepos: number;
  followers: number;
  totalStars: number;
  topLanguages: string[];
  latestRepo: string;
  profileUrl: string;
  live: boolean;
}

const FALLBACK_DATA: GitHubTelemetryResponse = {
  login: 'OrangUwU',
  publicRepos: 18,
  followers: 24,
  totalStars: 32,
  topLanguages: ['TypeScript', 'JavaScript', 'GLSL', 'Python'],
  latestRepo: 'PORTFOLIO-OPEK',
  profileUrl: 'https://github.com/OrangUwU',
  live: false,
};

interface GitHubRepoItem {
  name?: string;
  stargazers_count?: number;
  language?: string | null;
  fork?: boolean;
}

export async function GET() {
  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'OPEK-Spatial-Monolith-v3',
  };

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch('https://api.github.com/users/OrangUwU', {
        headers,
        next: { revalidate: 3600 },
      }),
      fetch('https://api.github.com/users/OrangUwU/repos?per_page=100&sort=updated', {
        headers,
        next: { revalidate: 3600 },
      }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return NextResponse.json(FALLBACK_DATA);
    }

    const user = (await userRes.json()) as {
      login?: string;
      public_repos?: number;
      followers?: number;
      html_url?: string;
    };
    const repos = (await reposRes.json()) as GitHubRepoItem[];

    let totalStars = 0;
    const langCounts = new Map<string, number>();

    if (Array.isArray(repos)) {
      for (const repo of repos) {
        totalStars += Number(repo.stargazers_count || 0);
        if (repo.language && !repo.fork) {
          langCounts.set(repo.language, (langCounts.get(repo.language) || 0) + 1);
        }
      }
    }

    const topLanguages = [...langCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([lang]) => lang);

    const latestRepo =
      Array.isArray(repos) && repos[0]?.name ? repos[0].name : FALLBACK_DATA.latestRepo;

    const payload: GitHubTelemetryResponse = {
      login: user.login || 'OrangUwU',
      publicRepos: typeof user.public_repos === 'number' ? user.public_repos : FALLBACK_DATA.publicRepos,
      followers: typeof user.followers === 'number' ? user.followers : FALLBACK_DATA.followers,
      totalStars,
      topLanguages: topLanguages.length > 0 ? topLanguages : FALLBACK_DATA.topLanguages,
      latestRepo,
      profileUrl: user.html_url || FALLBACK_DATA.profileUrl,
      live: true,
    };

    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(FALLBACK_DATA);
  }
}
