import { FastifyInstance, FastifyPluginOptions } from 'fastify';

export async function healthRoutes(
  fastify: FastifyInstance,
  _options: FastifyPluginOptions
): Promise<void> {
  // Simple health check
  fastify.get('/health', async (_request, reply) => {
    return reply.send({
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'orchestrator',
      version: process.env.npm_package_version || '1.0.0',
    });
  });

  // Detailed health check
  fastify.get('/health/detailed', async (_request, reply) => {
    const checks = {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      nodeVersion: process.version,
      pid: process.pid,
    };

    return reply.send({
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'orchestrator',
      checks,
    });
  });

  // Readiness check (for Kubernetes/container orchestration)
  fastify.get('/ready', async (_request, reply) => {
    // Add checks for dependencies here (database, cache, etc.)
    const isReady = true;

    if (isReady) {
      return reply.send({ ready: true });
    } else {
      return reply.status(503).send({ ready: false });
    }
  });
}

