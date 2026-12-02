/** Responsive menu counts; beverage cards use the denser approved ranges. */
export function getMenuLayout(width, height, beverage = false) {
  if (beverage) {
    if (width <= 600) return {device:"phone",regular:3,fullscreen:6};
    if (width <= 1100) return {device:"tablet",regular:4,fullscreen:8};
    return {device:"desktop",regular:4,fullscreen:8};
  }
  if (width <= 600) return {device:"phone",regular:2,fullscreen:height < 850 ? 3 : 4};
  if (width <= 1100) return {
    device:"tablet",
    regular:width >= 900 && height >= 900 ? 3 : 2,
    fullscreen:height < 800 ? 3 : height < 1000 ? 4 : 5
  };
  return {
    device:"desktop",
    regular:width < 1280 || height < 800 ? 3 : 4,
    fullscreen:height < 740 ? 4 : height < 850 ? 5 : 6
  };
}
export function useMenuLayout(React) {
  const read=()=>typeof window==="undefined" ? [1440,900] : [window.innerWidth,window.innerHeight];
  const [size,setSize]=React.useState(read);
  React.useEffect(()=>{
    let frame=0;
    const resize=()=>{
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const next=read();
        setSize(previous=>previous[0]===next[0]&&previous[1]===next[1] ? previous : next);
      });
    };
    window.addEventListener("resize",resize,{passive:true});
    resize();
    return()=>{cancelAnimationFrame(frame);window.removeEventListener("resize",resize);};
  },[]);
  return {...getMenuLayout(size[0],size[1]),width:size[0],height:size[1]};
}
