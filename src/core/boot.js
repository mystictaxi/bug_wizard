if(STUDIO)studioInit();
if(!STUDIO&&/(^|[#&])pub\b/.test(location.hash))setTimeout(()=>pubStart(),40);/* #pub opens on the pub */
resize();requestAnimationFrame(frame);
}
