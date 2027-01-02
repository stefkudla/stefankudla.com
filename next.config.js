module.exports = {
  // Next.js would otherwise write its own notes into AGENTS.md when `next dev` runs.
  agentRules: false,
  experimental: { agentUpgrade: false },
  async redirects() {
    // Two old addresses that still get visits from inbound links.
    return [
      {
        source: '/publications',
        destination: '/#publications',
        permanent: true,
      },
      { source: '/tools', destination: '/projects', permanent: true },
    ]
  },
}
