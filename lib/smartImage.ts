export async function optimizeScreenshot(file:File):Promise<File>{
 if(!['image/png','image/jpeg','image/webp','image/avif'].includes(file.type))throw Error('Use PNG, JPEG, WebP or AVIF screenshots.');
 if(file.size>20*1024*1024)throw Error('Maximum image size is 20 MB.');
 const image=await createImageBitmap(file);
 try{if(image.width<1||image.height<1||image.width*image.height>40_000_000)throw Error('Unsupported image dimensions.');
 const scale=Math.min(1,2200/Math.max(image.width,image.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));const ctx=canvas.getContext('2d');if(!ctx)return file;ctx.drawImage(image,0,0,canvas.width,canvas.height);
 const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',.90));if(!blob||blob.type!=='image/webp'||blob.size>=file.size&&scale===1)return file;
 return new File([blob],file.name.replace(/\.[^.]+$/,'')+'.webp',{type:'image/webp'});
 }finally{image.close()}
}
