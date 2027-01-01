import React from 'react';

// Small, deterministic line drawings keep the stock photo clear and need no image downloads.
function Burst({x,y,r,count,blue=false}:{x:number;y:number;r:number;count:number;blue?:boolean}){
  return <g transform={'translate('+x+' '+y+')'} strokeLinecap="round" color={blue?'#80cfff':'#ffd48a'}>
    {Array.from({length:count},(_,i)=>{
      const size=r*(i%2?0.72:0.96)*(1-(i%5)*.025);
      return <g key={i} transform={'rotate('+360*i/count+')'} opacity={.63+i%4*.12}>
        <path d={'M0 '+size*.19+'V'+size*.78} fill="none" stroke="currentColor" strokeWidth={i%2?1:1.55}/>
        <circle cy={size*.94} r={i%2?1.25:1.9} fill="currentColor"/>
        {i%3===0&&<circle cy={size*1.12} r={1} fill="#fff4c6"/>}
      </g>;
    })}
    <circle r="3" fill="#fff8db"/>
  </g>;
}
export function NewYearMark() {
  return <div className="ctNewYear" aria-hidden="true">
    <svg viewBox="0 0 320 164" fill="none" focusable="false">
      <Burst x={166} y={75} r={70} count={28}/>
      <Burst x={72} y={100} r={38} count={18} blue/>
      <Burst x={249} y={89} r={36} count={18} blue/>
      {[[25,80,4],[97,40,6],[213,25,3],[283,54,5],[137,120,3],[275,132,3],[49,146,4],[122,15,2],[203,124,4],[300,102,2],[66,49,2],[222,68,2]].map(([x,y,r])=>
        <path key={x} transform={'translate('+x+' '+y+') scale('+r+')'} d="M0-1.6Q.13-.12 1.25 0Q.12.15 0 1.6Q-.14.1-1.25 0Q-.14-.13 0-1.6" fill="#ffe2ad"/>)}
    </svg>
    <b>2027</b>
  </div>;
}
