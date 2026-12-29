// Original alpine backdrop, from The Relay Arc.
module.exports = function alpine(ctx){
function poly(points,fill,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
function line(x,y,xx,yy,color,w=1,dash=[]){ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();ctx.setLineDash([])}
function rect(x,y,w,h,color,r=0){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill()}
function circle(x,y,r,color,stroke,w=1){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(color){ctx.fillStyle=color;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function text(s,x,y,size=10,color='#e8faff',align='left',weight=700){ctx.font=`${weight} ${size}px Arial`;ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(s,x,y)}
function tag(s,x,y,color='#d6ff53'){const w=s.length*5.6+20;rect(x-w/2,y-13,w,23,'#183542e8',5);text(s,x,y+2,9,color,'center');}
function arrow(x,y,dx,dy,color){line(x,y,x+dx,y+dy,color,2);const a=Math.atan2(dy,dx),s=7;poly([[x+dx,y+dy],[x+dx-Math.cos(a-.5)*s,y+dy-Math.sin(a-.5)*s],[x+dx-Math.cos(a+.5)*s,y+dy-Math.sin(a+.5)*s]],color)}
function tree(x,y,h,c){poly([[x,y-h],[x-h*.22,y-h*.38],[x-h*.1,y-h*.38],[x-h*.32,y],[x+h*.32,y],[x+h*.1,y-h*.38],[x+h*.22,y-h*.38]],c);rect(x-1.4,y,2.8,h*.14,c)}
function mountain(x,y,w,h){poly([[x-w/2,y],[x,y-h],[x+w*.18,y-h*.69],[x+w/2,y]],'#6194aa');poly([[x,y-h],[x+w*.18,y-h*.69],[x+w/2,y],[x+w*.04,y-h*.35],[x-w*.1,y-h*.48]],'#46748d');poly([[x-w*.32,y-h*.36],[x,y-h],[x+w*.18,y-h*.69],[x+w*.32,y-h*.36],[x+w*.08,y-h*.56],[x-w*.005,y-h*.52],[x-w*.08,y-h*.7]],'#edfaff');poly([[x,y-h],[x-w*.08,y-h*.7],[x-w*.005,y-h*.52],[x+w*.08,y-h*.56]],'#cae8f4')}
function background(){
 const sky=ctx.createLinearGradient(0,0,0,440);sky.addColorStop(0,'#6fc7e9');sky.addColorStop(.72,'#c5eef0');sky.addColorStop(1,'#afd7d6');rect(0,0,1100,540,sky);
 circle(913,116,43,'#fff9c7');circle(913,116,68,'#fff5c51a');
 for(const [x,y,w]of[[140,90,96],[545,48,142],[773,156,100],[1030,64,130]])poly([[x-w/2,y],[x-w*.22,y-4],[x-w*.15,y-13],[x-w*.05,y-13],[x+w*.03,y-5],[x+w*.3,y-2],[x+w/2,y]],'#e6f9fb9c');
 mountain(138,303,430,207);mountain(492,320,400,182);mountain(957,311,402,241);
 poly([[0,244],[61,247],[127,226],[210,263],[286,257],[354,290],[430,269],[510,298],[610,252],[700,284],[780,261],[899,263],[1012,236],[1100,260],[1100,359],[0,350]],'#72a7aa');
 for(let i=0;i<120;i++){const x=i*9.7,y=293+Math.sin(i*.6)*13;tree(x,y,25+((i*37)%24),'#487f83')}
 const lake=ctx.createLinearGradient(0,300,0,540);lake.addColorStop(0,'#68cdd1');lake.addColorStop(.58,'#328b9c');lake.addColorStop(1,'#103b50');rect(0,310,1100,230,lake);
 poly([[0,317],[47,300],[149,308],[213,326],[125,333],[0,330]],'#88b78b');poly([[0,330],[125,333],[213,326],[190,337],[0,340]],'#315f68');
 poly([[1100,310],[1052,294],[959,308],[927,321],[1030,331],[1100,327]],'#8ab489');poly([[1100,327],[1030,331],[927,321],[951,335],[1100,340]],'#2c6167');
 for(const [x,y,h]of[[14,316,88],[40,315,62],[92,320,53],[115,317,73],[161,320,42],[1018,318,64],[1062,314,86],[1090,324,56]]){tree(x,y,h,'#165b61');tree(x+7,y+3,h*.73,'#2b7d73')}
 for(let i=0;i<95;i++){const x=(i*157)%1100,y=322+((i*43)%210),w=14+(i*7)%48;line(x,y,x+w,y,i%3?'#95e9e82b':'#bdece953',1)}
 for(let i=0;i<5;i++){const x=540+i*20,y=99+Math.sin(i)*7;line(x-4,y,x,y+2,'#538fa3');line(x,y+2,x+4,y,'#538fa3')}
 const fog=ctx.createLinearGradient(0,425,0,540);fog.addColorStop(0,'#081f3100');fog.addColorStop(1,'#081c2bef');rect(0,425,1100,115,fog);
}

background();
}
