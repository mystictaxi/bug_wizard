if(STUDIO)studioInit();
if(!STUDIO&&/(^|[#&])pub\b/.test(location.hash))setTimeout(()=>pubStart(),40);/* #pub opens on the pub */
if(!STUDIO&&/(^|[#&])ride\b/.test(location.hash))setTimeout(()=>rideStart(),40);/* #ride opens on the cart ride */
resize();requestAnimationFrame(frame);
}
