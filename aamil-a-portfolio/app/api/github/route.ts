import { NextResponse } from 'next/server';
import {
  FEATURED_REPOS,
  HIDDEN_REPOS,
  type GitHubData,
  type GitHubEvent,
  type GitHubRepo,
} from '@/lib/github';
import { PROFILE } from '@/lib/profile';

export const runtime = 'nodejs';
export const revalidate = 900;

const CACHE_TTL_MS = 15 * 60 * 1000;
const STALE_TTL_MS = 6 * 60 * 60 * 1000;

type CacheEntry = {
  data: GitHubData;
  timestamp: number;
};

// Module-level cache survives between requests on a warm serverless instance.
const cache = new Map<string, CacheEntry>();

type ApiRepo = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics?: string[];
  updated_at: string;
  pushed_at: string | null;
  fork: boolean;
  archived: boolean;
};

type ApiEvent = {
  id: string;
  type: string;
  created_at: string;
  repo?: { name?: string };
  payload?: {
    action?: string;
    ref_type?: string;
    ref?: string | null;
    commits?: Array<{ message?: string }>;
    size?: number;
  };
};

type ApiUser = {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  location: string | null;
  public_repos: number;
  followers: number;
  following: number;
};

function summarizeEvent(event: ApiEvent): string {
  const repo = event.repo?.name?.split('/')[1] ?? event.repo?.name ?? 'a repository';
  switch (event.type) {
    case 'PushEvent': {
      const count = event.payload?.size ?? event.payload?.commits?.length ?? 0;
      return count > 0
        ? `Pushed ${count} commit${count === 1 ? '' : 's'} to ${repo}`
        : `Pushed changes to ${repo}`;
    }
    case 'CreateEvent':
      return `Created ${event.payload?.ref_type ?? 'a resource'} in ${repo}`;
    case 'IssuesEvent':
      return `${event.payload?.action ?? 'Updated'} an issue in ${repo}`;
    case 'PullRequestEvent':
      return `${event.payload?.action ?? 'Updated'} a pull request in ${repo}`;
    case 'WatchEvent':
      return `Starred ${repo}`;
    case 'ForkEvent':
      return `Forked ${repo}`;
    default:
      return `Activity in ${repo}`;
  }
}

async function githubFetch<T>(url: string): Promise<{ data: T | null; status: number; remaining: number | null }> {
  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'aamil-portfolio',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const response = await fetch(url, {
    headers,
    next: { revalidate: 900 },
  });

  const remainingHeader = response.headers.get('x-ratelimit-remaining');
  const remaining = remainingHeader !== null ? Number(remainingHeader) : null;

  if (!response.ok) {
    return { data: null, status: response.status, remaining };
  }

  const data = (await response.json()) as T;
  return { data, status: response.status, remaining };
}

export async function GET() {
  const username = process.env.GITHUB_USERNAME || PROFILE.githubUsername;
  const encoded = encodeURIComponent(username);
  const now = Date.now();
  const existing = cache.get(username);

  if (existing && now - existing.timestamp < CACHE_TTL_MS) {
    return NextResponse.json(existing.data, {
      headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600' },
    });
  }

  try {
    const [userResult, reposResult, eventsResult] = await Promise.all([
      githubFetch<ApiUser>(`https://api.github.com/users/${encoded}`),
      githubFetch<ApiRepo[]>(`https://api.github.com/users/${encoded}/repos?per_page=100&sort=updated`),
      githubFetch<ApiEvent[]>(`https://api.github.com/users/${encoded}/events/public?per_page=10`),
    ]);

    if (!userResult.data) {
      throw new Error(`GitHub profile request failed (${userResult.status})`);
    }

    if (!reposResult.data) {
      throw new Error(`GitHub repositories request failed (${reposResult.status})`);
    }

    const repos: GitHubRepo[] = reposResult.data
      .filter((repo) => !repo.fork && !repo.archived)
      .filter((repo) => !HIDDEN_REPOS.includes(repo.name.toLowerCase()))
      .map((repo) => ({
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        htmlUrl: repo.html_url,
        homepage: repo.homepage || null,
        language: repo.language,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        topics: Array.isArray(repo.topics) ? repo.topics.slice(0, 4) : [],
        updatedAt: repo.updated_at,
        pushedAt: repo.pushed_at,
        featured: FEATURED_REPOS.some((name) => name.toLowerCase() === repo.name.toLowerCase()),
      }))
      .sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (b.stars !== a.stars) return b.stars - a.stars;
        return new Date(b.pushedAt ?? b.updatedAt).getTime() - new Date(a.pushedAt ?? a.updatedAt).getTime();
      });

    const events: GitHubEvent[] = (eventsResult.data ?? [])
      .filter((event) => !HIDDEN_REPOS.includes((event.repo?.name?.split('/')[1] ?? '').toLowerCase()))
      .slice(0, 5)
      .map((event) => ({
        id: event.id,
        type: event.type,
        repoName: event.repo?.name ?? '',
        createdAt: event.created_at,
        summary: summarizeEvent(event),
      }));

    const data: GitHubData = {
      profile: {
        login: userResult.data.login,
        name: userResult.data.name,
        avatarUrl: userResult.data.avatar_url,
        htmlUrl: userResult.data.html_url,
        bio: userResult.data.bio,
        location: userResult.data.location,
        publicRepos: userResult.data.public_repos,
        followers: userResult.data.followers,
        following: userResult.data.following,
      },
      repos,
      events,
      fetchedAt: new Date().toISOString(),
      contributionsAvailable: false,
      notice:
        eventsResult.data === null
          ? 'Recent public activity is unavailable right now. Repository data is still up to date.'
          : undefined,
    };

    cache.set(username, { data, timestamp: now });

    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600' },
    });
  } catch {
    // Graceful fallback: return slightly stale cached data when GitHub is
    // rate-limited or unavailable, instead of breaking the page.
    if (existing && now - existing.timestamp < STALE_TTL_MS) {
      return NextResponse.json(
        { ...existing.data, stale: true },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    }

    return NextResponse.json(
      {
        error: 'GitHub data is unavailable right now. Please visit the GitHub profile directly.',
        code: 'GITHUB_UNAVAILABLE',
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
