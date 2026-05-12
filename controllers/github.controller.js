// GitHub API інтеграція
// v1 - послідовні запити через REST API
// v2 - паралельні запити через Promise.all (швидше)
import { fetchWithRetry } from '#utils/fetchWithRetry';

const GITHUB_API = 'https://api.github.com';

const getHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  'User-Agent': 'students-api',
});

// Отримує список contributors репозиторію
const getContributors = async (repo, headers) => {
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

// Отримує список репозиторіїв користувача
const getContributorRepos = async (login, headers) => {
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

// v1 - послідовні запити до GitHub REST API
export const sharedReposV1 = async (request, reply) => {
  const { repo } = request.query;
  if (!repo) throw reply.badRequest('repo query parameter is required');

  const headers = getHeaders(request.server.config.GITHUB_TOKEN);
  const contributors = await getContributors(repo, headers);
  request.log.info({ contributors }, 'Got contributors v1');

  const repoCount = {};
  for (const login of contributors) {
    const repos = await getContributorRepos(login, headers);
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

// v2 - паралельні запити через Promise.all - швидше ніж v1
export const sharedReposV2 = async (request, reply) => {
  const { repo } = request.query;
  if (!repo) throw reply.badRequest('repo query parameter is required');

  const headers = getHeaders(request.server.config.GITHUB_TOKEN);
  const contributors = await getContributors(repo, headers);
  request.log.info({ contributors }, 'Got contributors v2');

  // Паралельно отримуємо репозиторії всіх contributors
  const allRepos = await Promise.all(
    contributors.map((login) => getContributorRepos(login, headers)),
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
