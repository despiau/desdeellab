(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,52058,a=>{"use strict";var b=a.i(43476),c=a.i(71645);let d=`#version 300 es
precision highp float;
in vec2 aPoint;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uFrame;
uniform float uAmplitude;
uniform float uDistance;
uniform vec2 uMouse;
uniform float uCount;
uniform float uThickness;
uniform float uSoftness;
uniform float uWaves;
uniform float uSplit;
uniform float uFray;
uniform float uSeed;
uniform vec2 uTurn;
uniform vec4 uPart;
uniform float uTaper;
out float vEdge;
out float vBand;
out float vDraw;
out float vAlpha;
out float vIndex;

float Perlin2D(vec2 P) {
  vec2 Pi = floor(P);
  vec4 Pf_Pfmin1 = P.xyxy - vec4(Pi, Pi + 1.0);
  vec4 Pt = vec4(Pi.xy, Pi.xy + 1.0);
  Pt = Pt - floor(Pt * (1.0 / 71.0)) * 71.0;
  Pt += vec2(26.0, 161.0).xyxy;
  Pt *= Pt;
  Pt = Pt.xzxz * Pt.yyww;
  vec4 hash_x = fract(Pt * (1.0 / 951.135664));
  vec4 hash_y = fract(Pt * (1.0 / 642.949883));
  vec4 grad_x = hash_x - 0.49999;
  vec4 grad_y = hash_y - 0.49999;
  vec4 grad_results = inversesqrt(grad_x * grad_x + grad_y * grad_y) * (grad_x * Pf_Pfmin1.xzxz + grad_y * Pf_Pfmin1.yyww);
  grad_results *= 1.4142135623730950;
  vec2 blend = Pf_Pfmin1.xy * Pf_Pfmin1.xy * Pf_Pfmin1.xy * (Pf_Pfmin1.xy * (Pf_Pfmin1.xy * 6.0 - 15.0) + 10.0);
  vec4 blend2 = vec4(blend, vec2(1.0 - blend));
  return dot(grad_results, blend2.zxzx * blend2.wwyy);
}

void main() {
  float perc = float(gl_InstanceID) / uCount;
  float x = aPoint.x;
  float pixel = 1.0 / max(uResolution.x, uResolution.y);
  float splitPoint = uSplit + perc * uFray;
  float amplitudeNormal = smoothstep(splitPoint, max(0.7, splitPoint + 0.2), x);
  float finalAmplitude = amplitudeNormal * 0.5 * uAmplitude * (1.0 + (uMouse.y - 0.5) * 0.2);
  float timeScaled = uTime / 10.0 + (uMouse.x - 0.5);
  float blur = smoothstep(splitPoint, splitPoint + 0.05, x) * perc;
  float xnoise = mix(
    Perlin2D(vec2(timeScaled * 2.5 + uSeed, (x * uWaves + perc) * 2.5)),
    Perlin2D(vec2(timeScaled * 3.5 + uSeed, (x * uWaves + timeScaled) * 3.5)) / 1.5,
    x * 0.3
  );
  float y = 0.5 + (perc - 0.5) * uDistance + xnoise / 2.0 * finalAmplitude;
  vec2 local = vec2((x - 0.5) * uFrame.x, (y - 0.5) * uFrame.y);
  if (uPart.z > 0.0) {
    vec2 delta = local - uPart.xy;
    float reach = uPart.w;
    float pull = exp(-dot(delta, delta) / (reach * reach));
    local.y += delta.y * pull * uPart.z;
  }
  float width = 7.0 * uThickness * pixel * (1.0 - perc);
  float band = (width / 2.0 + 10.0 * uSoftness * pixel * blur) * uFrame.y;
  float draw = max(band, 1.0);
  local.y += aPoint.y * draw;
  vec2 turned = vec2(local.x * uTurn.x - local.y * uTurn.y, local.x * uTurn.y + local.y * uTurn.x);
  gl_Position = vec4(turned / (uResolution * 0.5), 0.0, 1.0);
  vEdge = aPoint.y * draw;
  vBand = band;
  vDraw = draw;
  vAlpha = 1.0 - smoothstep(0.0, 1.0, pow(perc, 0.3)) * uTaper;
  vIndex = perc;
}`,e=`#version 300 es
precision highp float;
in float vEdge;
in float vBand;
in float vDraw;
in float vAlpha;
in float vIndex;
uniform vec3 uColor;
uniform vec3 uAccent;
out vec4 outColor;
void main() {
  float coverage = (1.0 - smoothstep(0.0, vDraw, abs(vEdge))) * (vBand / vDraw) * vAlpha;
  outColor = vec4(mix(uColor, uAccent, vIndex) * coverage, coverage);
}`,f=`#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,g=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uLines;
uniform vec2 uResolution;
uniform float uFade;
uniform float uOpacity;
uniform float uCurve;
out vec4 outColor;

float smootherstep(float edge, float x) {
  float t = clamp(x / edge, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec4 lines = texture(uLines, vUv);
  float alpha = lines.a;
  vec3 color = alpha > 0.0001 ? lines.rgb / alpha : vec3(0.0);
  float mask = uOpacity;
  if (uFade > 0.0) {
    vec2 px = vUv * uResolution;
    float edge = uFade * min(uResolution.x, uResolution.y) * 0.5;
    mask *= smootherstep(edge, px.x) * smootherstep(edge, uResolution.x - px.x);
    mask *= smootherstep(edge, px.y) * smootherstep(edge, uResolution.y - px.y);
  }
  outColor = vec4(color * pow(alpha, uCurve), alpha) * mask;
}`,h=(a,b,c)=>Math.min(c,Math.max(b,a)),i=(a,b,c)=>{let d=a.createShader(b);return d?(a.shaderSource(d,c),a.compileShader(d),a.getShaderParameter(d,a.COMPILE_STATUS))?d:(a.deleteShader(d),null):null},j=(a,b,c)=>{let d=i(a,a.VERTEX_SHADER,b),e=i(a,a.FRAGMENT_SHADER,c),f=a.createProgram();return d&&e&&f?(a.attachShader(f,d),a.attachShader(f,e),a.linkProgram(f),a.deleteShader(d),a.deleteShader(e),a.getProgramParameter(f,a.LINK_STATUS))?f:(a.deleteProgram(f),null):null},k=(a,b,c)=>{let d={};for(let e of c)d[e]=a.getUniformLocation(b,e);return d};a.s(["default",0,({color:a=[1,1,1],accentColor:i,amplitude:l=1.7,distance:m=.4,enableMouseInteraction:n=!1,lineCount:o=90,thickness:p=.6,softness:q=1.3,speed:r=.6,waves:s=1.05,split:t=.04,fray:u=.5,angle:v=25,seed:w=0,parting:x=0,taper:y=.85,brightness:z=1.4,fade:A=0,opacity:B=1,paused:C=!1,...D})=>{let E=(0,c.useRef)(null),F=(0,c.useRef)(null),G=(0,c.useRef)(null),H=`${Array.isArray(a)?a.join(","):String(a)}|${Array.isArray(i)?i.join(","):String(i??"")}`,I={color:a,accentColor:i,colorKey:H,amplitude:l,distance:m,enableMouseInteraction:n,lineCount:h(Math.round(o),1,400),thickness:Math.max(0,p),softness:Math.max(0,q),speed:r,waves:Math.max(0,s),split:h(t,0,1),fray:h(u,0,1),angle:v,seed:w,parting:h(x,0,1),taper:h(y,0,1),brightness:h(z,.25,2),fade:h(A,0,1),opacity:h(B,0,1),paused:C},J=(0,c.useRef)(I);J.current=I,(0,c.useEffect)(()=>{let a=E.current,b=F.current,c=b?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!a||!b||!c)return;let i=j(c,d,e),l=j(c,f,g);if(!i||!l)return;let m=k(c,i,["uTime","uResolution","uFrame","uAmplitude","uDistance","uMouse","uCount","uThickness","uSoftness","uWaves","uSplit","uFray","uSeed","uTurn","uPart","uTaper","uColor","uAccent"]),n=k(c,l,["uLines","uResolution","uFade","uOpacity","uCurve"]),o=c.createVertexArray(),p=c.createBuffer();c.bindVertexArray(o),c.bindBuffer(c.ARRAY_BUFFER,p);let q=c.getAttribLocation(i,"aPoint");c.enableVertexAttribArray(q),c.vertexAttribPointer(q,2,c.FLOAT,!1,0,0);let r=c.createVertexArray(),s=c.createBuffer();c.bindVertexArray(r),c.bindBuffer(c.ARRAY_BUFFER,s),c.bufferData(c.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),c.STATIC_DRAW);let t=c.getAttribLocation(l,"aPosition");c.enableVertexAttribArray(t),c.vertexAttribPointer(t,2,c.FLOAT,!1,0,0),c.bindVertexArray(null);let u=c.createTexture(),v=c.createFramebuffer();c.bindTexture(c.TEXTURE_2D,u),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.NEAREST),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MAG_FILTER,c.NEAREST),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_WRAP_S,c.CLAMP_TO_EDGE),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_WRAP_T,c.CLAMP_TO_EDGE);let w=document.createElement("canvas");w.width=1,w.height=1;let x=w.getContext("2d",{willReadFrequently:!0}),y=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,z={time:0,width:1,height:1,segments:0,colorKey:"",color:[1,1,1],accent:[1,1,1],mouse:[.5,.5],targetMouse:[.5,.5],pointer:[0,0],targetPointer:[0,0],presence:0,inside:!1},A=0,B=0,C=!0,D=!0,H=a=>{if(Array.isArray(a))return[0,1,2].map(b=>h(Number(a[b]??1),0,1));if(!x)return[1,1,1];x.clearRect(0,0,1,1),x.fillStyle="#ffffff",x.fillStyle=String(a),x.fillRect(0,0,1,1);let[b,c,d]=x.getImageData(0,0,1,1).data;return[b/255,c/255,d/255]},I=()=>{let d=Math.max(1,a.clientWidth),e=Math.max(1,a.clientHeight),f=Math.min(window.devicePixelRatio||1,2),g=Math.max(d,e)*f,i=g>1920?1920*f/g:f;b.width=Math.max(1,Math.round(d*i)),b.height=Math.max(1,Math.round(e*i)),z.width=d,z.height=e,c.bindTexture(c.TEXTURE_2D,u),c.texImage2D(c.TEXTURE_2D,0,c.RGBA,b.width,b.height,0,c.RGBA,c.UNSIGNED_BYTE,null),c.bindFramebuffer(c.FRAMEBUFFER,v),c.framebufferTexture2D(c.FRAMEBUFFER,c.COLOR_ATTACHMENT0,c.TEXTURE_2D,u,0),c.bindFramebuffer(c.FRAMEBUFFER,null),(a=>{if(a===z.segments)return;z.segments=a;let b=new Float32Array((a+1)*4);for(let c=0;c<=a;c++){let d=c/a;b.set([d,-1,d,1],4*c)}c.bindBuffer(c.ARRAY_BUFFER,p),c.bufferData(c.ARRAY_BUFFER,b,c.STATIC_DRAW)})(h(Math.round(d/3),96,640)),K()},K=()=>{let a=J.current;a.colorKey!==z.colorKey&&(z.colorKey=a.colorKey,z.color=H(a.color),z.accent=void 0===a.accentColor||null===a.accentColor?z.color:H(a.accentColor));let d=b.width,e=b.height,f=a.angle*Math.PI/180,g=Math.cos(f),h=Math.sin(f),j=Math.abs(d*g)+Math.abs(e*h),k=Math.abs(d*h)+Math.abs(e*g),p=d/z.width,q=a.enableMouseInteraction?z.mouse:[.5,.5],s=a.parting*z.presence*2,t=z.pointer[0]*p,w=z.pointer[1]*p,x=[t*g+w*h,-t*h+w*g];c.bindFramebuffer(c.FRAMEBUFFER,v),c.viewport(0,0,d,e),c.clearColor(0,0,0,0),c.clear(c.COLOR_BUFFER_BIT),c.enable(c.BLEND),c.blendFunc(c.ONE,c.ONE_MINUS_SRC_ALPHA),c.useProgram(i),c.uniform1f(m.uTime,z.time),c.uniform2f(m.uResolution,d,e),c.uniform2f(m.uFrame,j,k),c.uniform1f(m.uAmplitude,a.amplitude),c.uniform1f(m.uDistance,a.distance),c.uniform2f(m.uMouse,q[0],q[1]),c.uniform1f(m.uCount,a.lineCount),c.uniform1f(m.uThickness,a.thickness),c.uniform1f(m.uSoftness,a.softness),c.uniform1f(m.uWaves,a.waves),c.uniform1f(m.uSplit,a.split),c.uniform1f(m.uFray,a.fray),c.uniform1f(m.uSeed,13.37*a.seed),c.uniform2f(m.uTurn,g,h),c.uniform4f(m.uPart,x[0],x[1],s,.16*Math.min(d,e)),c.uniform1f(m.uTaper,a.taper),c.uniform3f(m.uColor,z.color[0],z.color[1],z.color[2]),c.uniform3f(m.uAccent,z.accent[0],z.accent[1],z.accent[2]),c.bindVertexArray(o),c.drawArraysInstanced(c.TRIANGLE_STRIP,0,(z.segments+1)*2,a.lineCount),c.bindFramebuffer(c.FRAMEBUFFER,null),c.viewport(0,0,d,e),c.disable(c.BLEND),c.clear(c.COLOR_BUFFER_BIT),c.useProgram(l),c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,u),c.uniform1i(n.uLines,0),c.uniform2f(n.uResolution,d,e),c.uniform1f(n.uFade,a.fade),c.uniform1f(n.uOpacity,a.opacity),c.uniform1f(n.uCurve,2/a.brightness),c.bindVertexArray(r),c.drawArrays(c.TRIANGLES,0,3),c.bindVertexArray(null)},L=a=>{if(A=0,!D||!C||document.hidden)return;let b=J.current,c=B?Math.min(.05,(a-B)/1e3):1/60;B=a;let d=!b.paused&&!y;d&&(z.time+=c*b.speed);let e=1-Math.exp(-(3*c));z.mouse[0]+=(z.targetMouse[0]-z.mouse[0])*e,z.mouse[1]+=(z.targetMouse[1]-z.mouse[1])*e;let f=1-Math.exp(-(10*c));z.pointer[0]+=(z.targetPointer[0]-z.pointer[0])*f,z.pointer[1]+=(z.targetPointer[1]-z.pointer[1])*f,z.presence+=((z.inside&&b.parting>0?1:0)-z.presence)*(1-Math.exp(-(4*c))),K();let g=Math.abs(z.targetMouse[0]-z.mouse[0])>5e-4||Math.abs(z.targetMouse[1]-z.mouse[1])>5e-4||Math.abs(z.targetPointer[0]-z.pointer[0])>.05||Math.abs(z.targetPointer[1]-z.pointer[1])>.05||Math.abs((z.inside&&b.parting>0?1:0)-z.presence)>.002;d||g?A=requestAnimationFrame(L):B=0},M=()=>{!A&&D&&C&&!document.hidden&&(A=requestAnimationFrame(L))},N=b=>{let c=a.getBoundingClientRect(),d=(b.clientX-c.left)/Math.max(1,c.width),e=(b.clientY-c.top)/Math.max(1,c.height),f=d>=0&&d<=1&&e>=0&&e<=1;f?(z.targetMouse=[d,1-e],z.targetPointer=[b.clientX-c.left-c.width/2,c.height/2-(b.clientY-c.top)],!z.inside&&z.presence<.01&&(z.pointer=[...z.targetPointer])):z.inside&&(z.targetMouse=[.5,.5]),z.inside=f,M()},O=()=>{z.inside=!1,z.targetMouse=[.5,.5],M()},P=()=>{B=0,M()},Q=new ResizeObserver(I);Q.observe(a);let R=new IntersectionObserver(a=>{(C=a.some(a=>a.isIntersecting))&&(B=0,M())});return R.observe(a),window.addEventListener("pointermove",N,{passive:!0}),document.documentElement.addEventListener("pointerleave",O),document.addEventListener("visibilitychange",P),I(),G.current=()=>{A||K(),M()},()=>{D=!1,cancelAnimationFrame(A),G.current=null,Q.disconnect(),R.disconnect(),window.removeEventListener("pointermove",N),document.documentElement.removeEventListener("pointerleave",O),document.removeEventListener("visibilitychange",P),c.deleteFramebuffer(v),c.deleteTexture(u),c.deleteBuffer(p),c.deleteBuffer(s),c.deleteVertexArray(o),c.deleteVertexArray(r),c.deleteProgram(i),c.deleteProgram(l)}},[]),(0,c.useEffect)(()=>{G.current?.()});let{className:K="",...L}=D;return(0,b.jsx)("div",{ref:E,className:`relative h-full w-full${K?` ${K}`:""}`,...L,children:(0,b.jsx)("canvas",{ref:F,className:"absolute inset-0 block h-full w-full","aria-hidden":"true"})})}])},34730,function(a){a.n(a.i(52058))}]);