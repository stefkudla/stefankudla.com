module.exports = {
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
