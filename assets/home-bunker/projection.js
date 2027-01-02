// Planar projective coordinates; translations happen in object space, not screen space.
export function planeTransform(q){
 const [a,b,c,d]=q,dx1=b[0]-c[0],dx2=d[0]-c[0],dx3=a[0]-b[0]+c[0]-d[0];
 const dy1=b[1]-c[1],dy2=d[1]-c[1],dy3=a[1]-b[1]+c[1]-d[1],det=dx1*dy2-dx2*dy1;
 const g=Math.abs(det)<1e-8?0:(dx3*dy2-dx2*dy3)/det;
 const h=Math.abs(det)<1e-8?0:(dx1*dy3-dx3*dy1)/det;
 const A=b[0]-a[0]+g*b[0],B=d[0]-a[0]+h*d[0],C=a[0],D=b[1]-a[1]+g*b[1],E=d[1]-a[1]+h*d[1],F=a[1];
 return {
  project(u,v){const w=g*u+h*v+1;return [(A*u+B*v+C)/w,(D*u+E*v+F)/w]},
  inverse(x,y){const a=A-x*g,b=B-x*h,c=D-y*g,d=E-y*h,det=a*d-b*c,xx=x-C,yy=y-F;return [(xx*d-b*yy)/det,(a*yy-xx*c)/det]}
 }
}
export function insidePolygon(x,y,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!=(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside}return inside}
export function fanPoint(x,y,f,depth=0){const z=1-f.perspective*y;return [f.center[0]+f.rx*x/z,f.center[1]+(f.ry*y+depth)/z]}
