module.exports = {
  apps: [
    {
      name: 'tropical-high-school',
      script: 'server/src/server.js',
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        PORT: 50000,
      },
      watch: false,
      max_memory_restart: '500M',
      exp_backoff_restart_delay: 100,
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      merge_logs: true,
      time: true,
    },
  ],
};
