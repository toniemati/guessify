/** @type {import('next').NextConfig} */
const path = require('path');

const nextConfig = {
    sassOptions: {
        includePaths: [path.join(__dirname, 'src/styles')],
        prependData: `@import "variables.scss";`
    },
    rewrites() {
        return [
            // {
            //     source: '/xd',
            //     destination: '/playlist/37i9dQZF1DX0XUsuxWHRQd'
            // }
        ]
    },
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "**",
            },
        ],
    },
}

module.exports = nextConfig
