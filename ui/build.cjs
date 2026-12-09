const fs=require('fs'),esbuild=require('esbuild'),postcss=require('postcss'),tailwind=require('tailwindcss');
process.chdir(__dirname);
async function build(){
 await esbuild.build({absWorkingDir:__dirname,entryPoints:['./GlassyCarousel.jsx'],bundle:true,minify:true,format:'iife',target:['es2020'],define:{'process.env.NODE_ENV':'"production"'},legalComments:'eof',outfile:'../Web/wwwroot/Customer/customer.js/glassy-carousel.bundle.js'});
 const css=await postcss([tailwind({content:['./GlassyCarousel.jsx'],corePlugins:{preflight:false},important:'#homeGlassyCarousel',theme:{extend:{}}})]).process(fs.readFileSync('carousel.css','utf8'),{from:'carousel.css'});
 fs.writeFileSync('../Web/wwwroot/Customer/customer.css/glassy-carousel.css',css.css);
}
build().catch(e=>{console.error(e);process.exitCode=1;});
