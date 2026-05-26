module.exports = {
  apps: [
    {
      name: "job-frontend",
      cwd: "/opt/node/job-platform-frontend-devopsification-lab",
      script: "npm",
      args: "start",
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: "development",
        PORT: 3000
      }
    }
  ]
};
