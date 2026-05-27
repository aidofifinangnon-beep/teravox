module.exports = {
  apps: [
    {
      name: 'teravox',
      script: '/home/z/my-project/.next/standalone/server.js',
      cwd: '/home/z/my-project',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        HOSTNAME: '0.0.0.0'
      },
      max_restarts: 100,
      restart_delay: 2000,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G'
    }
  ]
}
