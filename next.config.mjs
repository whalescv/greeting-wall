const config={poweredByHeader:false,async headers(){return [{source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'X-Frame-Options',value:'DENY'},{key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'}]}]}}; 
    // GW_NATIVE_ROUTING_V14
    config.rewrites = async () => ({
      beforeFiles: [
        { source: '/', destination: '/experience.html' },
        { source: '/send', destination: '/experience.html' },
        { source: '/wall', destination: '/experience.html' },
        { source: '/find', destination: '/experience.html' },
        { source: '/admin', destination: '/experience.html' },
        { source: '/greeting/:id', destination: '/experience.html' }
      ],
      afterFiles: [],
      fallback: []
    });

    // GW_NEW_YEAR_2027
const previousRewrites=config.rewrites;
config.rewrites=async()=>{
 const old=previousRewrites?await previousRewrites.call(config):[];
 const added=[{source:'/new-year',destination:'/new-year.html'},{source:'/new-year/admin',destination:'/new-year-admin.html'}];
 return Array.isArray(old)?{beforeFiles:added,afterFiles:old,fallback:[]}:{beforeFiles:[...added,...(old.beforeFiles||[])],afterFiles:old.afterFiles||[],fallback:old.fallback||[]};
};

// GW_NEW_YEAR_ONLY
config.redirects = async () => [
  { source: '/', destination: '/new-year', permanent: false },
  { source: '/send', destination: '/new-year', permanent: false },
  { source: '/wall', destination: '/new-year', permanent: false },
  { source: '/find', destination: '/new-year', permanent: false },
  { source: '/greeting/:path*', destination: '/new-year', permanent: false },
  { source: '/experience.html', destination: '/new-year', permanent: false },
  { source: '/admin', destination: '/new-year/admin', permanent: false }
];

export default config;

  
