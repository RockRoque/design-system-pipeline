interface Env {
  GITHUB_TOKEN: string;
  GITHUB_REPO: string; // "owner/repo"
  FIGMA_WEBHOOK_PASSCODE: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    const body = await request.json() as any;

    // Verify passcode
    const passcode = new URL(request.url).searchParams.get('passcode');
    if (passcode !== env.FIGMA_WEBHOOK_PASSCODE) {
      return new Response('Unauthorized', { status: 401 });
    }

    // Only handle LIBRARY_PUBLISH events
    if (body.event_type !== 'LIBRARY_PUBLISH') {
      return new Response(JSON.stringify({ status: 'ignored', event: body.event_type }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Dispatch GitHub Actions workflow
    const [owner, repo] = env.GITHUB_REPO.split('/');
    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/dispatches`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.GITHUB_TOKEN}`,
          Accept: 'application/vnd.github.v3+json',
          'User-Agent': 'design-system-pipeline-webhook',
        },
        body: JSON.stringify({
          event_type: 'figma-token-update',
          client_payload: {
            file_key: body.file?.key || 'unknown',
            timestamp: body.timestamp || new Date().toISOString(),
          },
        }),
      }
    );

    if (!response.ok) {
      const text = await response.text();
      return new Response(JSON.stringify({ status: 'error', github: text }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ status: 'dispatched' }), {
      headers: { 'Content-Type': 'application/json' },
    });
  },
};
