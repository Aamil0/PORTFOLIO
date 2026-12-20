'use client';

import { useCallback, useEffect, useState } from 'react';
import { Alert, ArrowUpRight, Github, Refresh, Star } from '@/components/ui/Icons';
import type { GitHubData } from '@/lib/github';
import { PROFILE } from '@/lib/profile';

type ViewState =
  | { status: 'loading' }
  | { status: 'ready'; data: GitHubData }
  | { status: 'error'; message: string };

const dateFormatter = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return dateFormatter.format(date);
}

export function GitHubShowcase() {
  const [state, setState] = useState<ViewState>({ status: 'loading' });

  const load = useCallback(async (signal?: AbortSignal) => {
    setState({ status: 'loading' });
    try {
      const response = await fetch('/api/github', {
        signal,
        headers: { Accept: 'application/json' },
      });
      const payload: unknown = await response.json().catch(() => null);
      const data =
        payload && typeof payload === 'object' ? (payload as Partial<GitHubData> & { error?: string }) : null;

      if (!response.ok || !data?.profile) {
        throw new Error(data?.error || 'GitHub data is unavailable right now.');
      }

      setState({ status: 'ready', data: data as GitHubData });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setState({
        status: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'GitHub data is unavailable right now. Please visit the GitHub profile directly.',
      });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return (
    <section id="github" className="section github" aria-labelledby="github-title">
      <div className="container">
        <div className="github__head">
          <div>
            <p className="github__eyebrow">
              <span className="status-dot" aria-hidden="true" />
              LIVE FROM GITHUB
            </p>
            <h3 id="github-title" className="github__title">
              CODE IN PUBLIC.
            </h3>
            <p className="github__intro">
              Public repositories and recent activity, read live from the official GitHub API. The
              four curated project stories above stay first.
            </p>
          </div>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--ghost btn--sm"
            data-sound="tap"
          >
            <Github width={17} height={17} />
            <span>GitHub profile</span>
            <ArrowUpRight width={16} height={16} />
          </a>
        </div>

        {state.status === 'loading' ? (
          <div className="github__loading" role="status" aria-live="polite">
            <span className="sr-only">Loading live GitHub data…</span>
            <div className="github__profile github__profile--skeleton" aria-hidden="true">
              <span className="skeleton skeleton--avatar" />
              <span className="skeleton skeleton--line" />
              <span className="skeleton skeleton--line skeleton--short" />
            </div>
            <div className="github__skeleton-grid" aria-hidden="true">
              <span className="skeleton skeleton--card" />
              <span className="skeleton skeleton--card" />
            </div>
          </div>
        ) : null}

        {state.status === 'error' ? (
          <div className="github__error glass" role="status">
            <span className="github__error-icon" aria-hidden="true">
              <Alert width={22} height={22} />
            </span>
            <div>
              <h4>GitHub data is taking a break.</h4>
              <p>
                {state.message} The rest of the portfolio is not affected. You can still open the
                profile directly.
              </p>
              <div className="github__error-actions">
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => void load()}
                  data-sound="tap"
                >
                  <Refresh width={16} height={16} />
                  <span>Try again</span>
                </button>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                  data-sound="tap"
                >
                  Open GitHub profile
                  <ArrowUpRight width={15} height={15} />
                </a>
              </div>
            </div>
          </div>
        ) : null}

        {state.status === 'ready' ? (
          <div className="github__live">
            <div className="github__profile glass">
              <div className="github__identity">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="github__avatar"
                  src={state.data.profile.avatarUrl}
                  alt=""
                  width={56}
                  height={56}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <strong>{state.data.profile.name || state.data.profile.login}</strong>
                  <span>
                    @{state.data.profile.login}
                    {state.data.profile.location ? ` · ${state.data.profile.location}` : ''}
                  </span>
                </div>
              </div>

              <dl className="github__stats">
                <div>
                  <dt>Public repos</dt>
                  <dd>{state.data.profile.publicRepos}</dd>
                </div>
                <div>
                  <dt>Followers</dt>
                  <dd>{state.data.profile.followers}</dd>
                </div>
                <div>
                  <dt>Following</dt>
                  <dd>{state.data.profile.following}</dd>
                </div>
              </dl>

              <p className="github__source">
                <span className="status-dot" aria-hidden="true" />
                Official GitHub API · cached for 15 minutes
                {state.data.stale ? ' · showing saved data' : ''}
              </p>
            </div>

            <div className="github__body">
              <div className="github__repos">
                {state.data.repos.length > 0 ? (
                  state.data.repos.map((repo) => (
                    <article
                      key={repo.id}
                      className={`github-repo glass${repo.featured ? ' github-repo--featured' : ''}`}
                    >
                      <div className="github-repo__top">
                        <span className="github-repo__icon" aria-hidden="true">
                          <Github width={16} height={16} />
                        </span>
                        {repo.featured ? <span className="github-repo__badge">Featured repo</span> : null}
                        <span className="github-repo__lang">
                          <i aria-hidden="true" />
                          {repo.language ?? 'Language not set'}
                        </span>
                      </div>

                      <h4 className="github-repo__name">
                        <a href={repo.htmlUrl} target="_blank" rel="noopener noreferrer" data-sound="tap">
                          {repo.name}
                          <ArrowUpRight width={16} height={16} />
                        </a>
                      </h4>

                      <p className="github-repo__desc">
                        {repo.description || 'No description has been added to this repository yet.'}
                      </p>

                      {repo.topics.length > 0 ? (
                        <div className="github-repo__topics" aria-label="Repository topics">
                          {repo.topics.map((topic) => (
                            <span key={topic}>#{topic}</span>
                          ))}
                        </div>
                      ) : null}

                      <div className="github-repo__foot">
                        <span className="github-repo__stat">
                          <Star width={13} height={13} />
                          {repo.stars} {repo.stars === 1 ? 'star' : 'stars'}
                        </span>
                        <span className="github-repo__updated">
                          Updated {formatDate(repo.pushedAt ?? repo.updatedAt)}
                        </span>
                        <a
                          href={repo.htmlUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="github-repo__link"
                          aria-label={`Open ${repo.name} on GitHub (opens in a new tab)`}
                          data-sound="tap"
                        >
                          View repo
                          <ArrowUpRight width={14} height={14} />
                        </a>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="github__empty glass">
                    <p>No public repositories are available to show yet.</p>
                    <a
                      href={PROFILE.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                      data-sound="tap"
                    >
                      Visit GitHub profile
                      <ArrowUpRight width={15} height={15} />
                    </a>
                  </div>
                )}
              </div>

              <aside className="github__activity glass" aria-label="Recent public GitHub activity">
                <p className="eyebrow">RECENT PUBLIC ACTIVITY</p>
                {state.data.events.length > 0 ? (
                  <ul className="github__events">
                    {state.data.events.map((event) => (
                      <li key={event.id}>
                        <span className="github__event-dot" aria-hidden="true" />
                        <div>
                          <p>{event.summary}</p>
                          <time dateTime={event.createdAt}>{formatDate(event.createdAt)}</time>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="github__activity-empty">No recent public activity was returned.</p>
                )}
                {state.data.notice ? <p className="github__notice">{state.data.notice}</p> : null}
                <p className="github__activity-note">
                  Contribution totals are not part of the public REST API response, so none are
                  estimated here. All numbers shown come directly from GitHub.
                </p>
              </aside>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
