import type {NextConfig} from 'next';
import path from 'node:path';
const config:NextConfig={
 images:{remotePatterns:[{protocol:'https',hostname:'igkabecikbcjsccndjol.supabase.co',pathname:'/storage/v1/object/sign/seraai-exhibitions/**'}]},
 webpack(config,{webpack}){config.plugins.push(new webpack.NormalModuleReplacementPlugin(/^cloudflare:workers$/,path.resolve(process.cwd(),'lib/platform/cloudflare-unavailable.ts')));return config;},
};
export default config;
