export type GitHubRepo = {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  forks: number;
  topics: string[];
  updatedAt: string;
  pushedAt: string | null;
  featured: boolean;
};

export type GitHubEvent = {
  id: string;
  type: string;
  repoName: string;
  createdAt: string;
  summary: string;
};

export type GitHubData = {
  profile: {
    login: string;
    name: string | null;
    avatarUrl: string;
    htmlUrl: string;
    bio: string | null;
    location: string | null;
    publicRepos: number;
    followers: number;
    following: number;
  };
  repos: GitHubRepo[];
  events: GitHubEvent[];
  fetchedAt: string;
  stale?: boolean;
  contributionsAvailable: false;
  notice?: string;
};

/**
 * Manually featured repositories appear first in the live GitHub section.
 * The four curated portfolio projects above remain the primary showcase.
 */
export const FEATURED_REPOS: string[] = ['cropdoc'];

/**
 * Repositories to hide from the live list (for example, if a repo is only a
 * scratch or mirror repo). The portfolio's own project cards stay separate.
 */
export const HIDDEN_REPOS: string[] = ['git'];
