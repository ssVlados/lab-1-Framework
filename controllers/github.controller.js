import { makeFetchWithRetry } from '#utils/fetchWithRetry';

const GITHUB_API = 'https://api.github.com';

const getHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  'User-Agent': 'students-api',
});

const getContributors = async (repo, headers, fetchWithRetry) => {
  try {
    const data = await fetchWithRetry(
      `${GITHUB_API}/repos/${repo}/contributors?per_page=10`,
      headers,
    );
    if (!Array.isArray(data)) return [];
    return data.map((c) => c.login);
  } catch {
    return [];
  }
};

const getContributorRepos = async (login, headers, fetchWithRetry) => {
  try {
    const data = await fetchWithRetry(
      `${GITHUB_API}/users/${login}/repos?per_page=100`,
      headers,
    );
    if (!Array.isArray(data)) return [];
    return data.map((r) => r.full_name);
  } catch {
    return [];
  }
};

export const sharedReposV1 = async (request, reply) => {
  const { repo } = request.query;
  if (!repo) throw reply.badRequest('repo query parameter is required');

  const headers = getHeaders(request.server.config.GITHUB_TOKEN);
  const fetchWithRetry = makeFetchWithRetry(request.server.redis);

  const contributors = await getContributors(repo, headers, fetchWithRetry);
  request.log.info({ contributors }, 'Got contributors v1');

  const repoCount = {};
  for (const login of contributors) {
    const repos = await getContributorRepos(login, headers, fetchWithRetry);
    for (const r of repos) {
      if (r !== repo) {
        repoCount[r] = (repoCount[r] || 0) + 1;
      }
    }
  }

  const top5 = Object.entries(repoCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ repo: name, sharedContributors: count }));

  return reply.send(top5);
};

export const sharedReposV2 = async (request, reply) => {
  const { repo } = request.query;
  if (!repo) throw reply.badRequest('repo query parameter is required');

  const headers = getHeaders(request.server.config.GITHUB_TOKEN);
  const fetchWithRetry = makeFetchWithRetry(request.server.redis);

  const contributors = await getContributors(repo, headers, fetchWithRetry);
  request.log.info({ contributors }, 'Got contributors v2');

  const allRepos = await Promise.all(
    contributors.map((login) =>
      getContributorRepos(login, headers, fetchWithRetry),
    ),
  );

  const repoCount = {};
  contributors.forEach((login, i) => {
    for (const r of allRepos[i]) {
      if (r !== repo) {
        repoCount[r] = (repoCount[r] || 0) + 1;
      }
    }
  });

  const top5 = Object.entries(repoCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ repo: name, sharedContributors: count }));

  return reply.send(top5);
};
