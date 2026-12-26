/* ================= the drone: a small real 3D city, in WebGL =================
   Units are metres, [east, north] from the city centre. Sun, moon, haze and weather come from the same L as everywhere else. */
const DR = (() => {
  let gl,
    cvs,
    P_ = {},
    C = null,
    sh = null;
  const F32 = Float32Array;
  const mul4 = (a, b) => {
    const o = new F32(16);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        let s = 0;
        for (let q = 0; q < 4; q++) s += a[q * 4 + j] * b[i * 4 + q];
        o[i * 4 + j] = s;
      }
    return o;
  };
  const persp = (fy, as, n, f) => {
    const t = 1 / tan(fy / 2);
    return new F32([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);
  };
  const ortho = (r, n, f) =>
    new F32([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  const nrm = (v) => {
      const l = hypot(...v) || 1;
      return v.map((q) => q / l);
    },
    crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const look = (e, f, u = [0, 1, 0]) => {
    const z = nrm(f.map((q) => -q)),
      x = nrm(crs(u, z)),
      y = crs(z, x);
    return new F32([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dt(x, e), -dt(y, e), -dt(z, e), 1]);
  };
  const COM = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
uniform mat4 VP,SP;uniform vec3 eye,sun,moon,amb,sunC,moonC,haze,skyT,skyM;uniform float hk,nite,lit,tm,wet;
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`,
    FS = `uniform sampler2DShadow shm;out vec4 o;
float shade(vec3 w){vec4 q=SP*vec4(w,1);vec3 p=q.xyz*.5+.5;if(p.x<.002||p.x>.998||p.y<.002||p.y>.998||p.z>1.)return 1.;float s=0.;for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)-.5;s+=texture(shm,vec3(p.xy+d*.0009,p.z-.0016));}return s*.25;}
vec3 litc(vec3 a,vec3 n,vec3 w,float e,vec3 ec){float s=max(dot(n,sun),0.);if(s>0.&&sunC.r>.01)s*=shade(w);float m=max(dot(n,moon),0.);vec3 c=a*(amb*(.66+.34*n.y)+sunC*s+moonC*m)+ec*e;float d=distance(w,eye),f=1.-exp(-d*hk*(1.-.35*clamp(w.y/220.,0.,1.)));return mix(c,haze,clamp(f,0.,1.));}
`;
  function prog(n, v, f) {
    const p = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, COM + v],
      [gl.FRAGMENT_SHADER, COM + f],
    ]) {
      const q = gl.createShader(t);
      gl.shaderSource(q, s);
      gl.compileShader(q);
      if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.error(n, gl.getShaderInfoLog(q));
      gl.attachShader(p, q);
    }
    gl.linkProgram(p);
    const u = {},
      c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < c; i++) {
      const a = gl.getActiveUniform(p, i);
      u[a.name] = gl.getUniformLocation(p, a.name);
    }
    P_[n] = { p, u };
  }
  function init() {
    cvs = document.createElement('canvas');
    gl = cvs.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    cvs.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      gl = null;
      C = null;
      P_ = {};
      BUF.length = 0;
    });
    prog(
      'b',
      `layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec4 ip;layout(location=3)in vec4 is;layout(location=4)in vec4 ic;out vec3 vw,vn_,vl,vs_;flat out vec4 vc;flat out float se;
 void main(){float c=cos(ip.w),s=sin(ip.w);vec3 l=a*vec3(is.x,is.y,is.z);vl=l;vs_=is.xyz;vec3 w=vec3(l.x*c+l.z*s,l.y,-l.x*s+l.z*c)+ip.xyz;vn_=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);vw=w;vc=ic;se=is.w;gl_Position=VP*vec4(w,1);}`,
      FS +
        `in vec3 vw,vn_,vl,vs_;flat in vec4 vc;flat in float se;void main(){vec3 a=vc.rgb;float e=0.;vec3 ec=vec3(1.,.66,.3);float d=distance(vw,eye),fa=clamp(1.-(d-260.)/700.,0.,1.);
 if(vn_.y>.5){vec2 q=abs(vl.xz)/(vs_.xz*.5);float rim=step(min(vs_.x*.5-abs(vl.x),vs_.z*.5-abs(vl.z)),.35);float t=h1(vec2(se,3.));vec3 r=t<vc.a?(t<vc.a*.45?vec3(.30,.46,.62):t<vc.a*.75?vec3(.62,.36,.27):vec3(.40,.52,.42)):mix(vec3(.60,.57,.53),vec3(.72,.67,.60),h1(vec2(se,5.)));if(t<vc.a)r*=.9+.1*step(.5,fract(vl.x*1.6));else r*=.86+.2*vn(vl.xz*.8+se*9.);a=mix(r,r*1.22,rim*(1.-step(t,vc.a)));}
 else{float u=abs(vn_.x*cos(0.)+0.)>=0.?(abs(vl.x)>vs_.x*.499?vl.z:vl.x):0.;float hw=(abs(vl.x)>vs_.x*.499?vs_.z:vs_.x)*.5;float fl=vl.y/3.1,cu=(u+hw)/2.7;vec2 g=vec2(floor(cu),floor(fl)),f=vec2(fract(cu),fract(fl));float up=step(1.,fl);
  float wn=step(.24,f.x)*step(f.x,.76)*step(.28,f.y)*step(f.y,.78)*up*step(abs(u),hw-.35);float slab=step(.93,f.y);float hs=h1(g*vec2(1.7,3.1)+se*17.+(abs(vl.x)>vs_.x*.499?5.:0.));
  vec3 wc=mix(vec3(.13,.16,.2),skyM*.55,.35+.3*hs);a*=.95+.1*vn(vec2(u,vl.y)*.6+se);a*=mix(1.,.80,smoothstep(2.,0.,vl.y)*.6);
  if(up<.5&&se>1.){float sg=step(.72,f.y);float sc=floor(cu*.5+.001);vec3 sh=mix(vec3(.34,.36,.40),vec3(.24,.40,.52),h1(vec2(sc,se)));vec3 sn=.42+.42*vec3(h1(vec2(sc,se+1.)),h1(vec2(sc,se+2.)),h1(vec2(sc,se+3.)));a=mix(a,mix(sh,sn,sg),fa*step(.06,f.y));float op=step(h1(vec2(sc,se+7.)),lit*1.5);e=op*nite*(.35+.5*sg)*fa*step(.08,f.y);ec=mix(vec3(1.,.74,.44),mix(vec3(1.,.8,.55),sn,.45),sg);}
  else if(up<.5){float dr=step(.32,fract(cu*.5))*step(fract(cu*.5),.6)*step(f.y,.66);a=mix(a,vec3(.24,.19,.15),dr*fa);e=dr*step(hs,lit*.4)*nite*.7*fa;}
  else{a=mix(a,wc,wn*fa);a=mix(a,a*1.18,slab*fa);float on=step(hs,lit);e=mix(lit*.16,wn*on*.95,fa)*nite;ec=mix(vec3(1.,.68,.32),vec3(.95,.92,.82),step(.72,h1(g+se)));}}
 o=vec4(litc(a,normalize(vn_),vw,e,ec),1);}`,
    );
    prog(
      'm',
      `layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec4 c;out vec3 vw,vn_;out vec4 vc;void main(){vw=a;vn_=n;vc=c;gl_Position=VP*vec4(a,1);}`,
      FS +
        `in vec3 vw,vn_;in vec4 vc;void main(){o=vec4(litc(vc.rgb*(.95+.1*vn(vw.xz*2.+vw.y)),normalize(vn_),vw,vc.a*nite,vc.rgb*vec3(1.15,.9,.62)),1);}`,
    );
    prog(
      't',
      `layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec4 ip;layout(location=3)in vec4 is;out vec3 vw,vn_;flat out float se;void main(){se=is.w;float k=.62+.72*vn(a.xz*3.1+a.y*2.7+se*13.);vec3 w=a*is.xyz*k;w.x+=sin(tm*1.1+ip.x*.05)*.12*a.y;vw=w+ip.xyz;vn_=n;gl_Position=VP*vec4(vw,1);}`,
      FS +
        `in vec3 vw,vn_;flat in float se;void main(){float q=vn(vw.xz*1.6+vw.y*1.3);vec3 a=mix(vec3(.13,.23,.09),vec3(.36,.46,.17),q)*(.82+.4*h1(vec2(se,2.)));a=mix(a,vec3(.44,.42,.17),step(.86,h1(vec2(se,9.)))*.5);o=vec4(litc(a,normalize(vn_),vw,0.,vec3(0)),1);}`,
    );
    prog(
      'g',
      `layout(location=0)in vec3 a;layout(location=1)in vec3 n;out vec3 vw,vn_;void main(){vw=a;vn_=n;gl_Position=VP*vec4(a,1);}`,
      FS +
        `in vec3 vw,vn_;uniform sampler2D gt,gll;uniform float ext;uniform vec3 crA,crB;uniform float inn;void main(){vec3 a;float e=0.;vec3 ec=vec3(1.,.62,.28);vec3 n=normalize(vn_);
 if(inn>.5){vec2 uv=vec2(vw.x,vw.z)/ext*.5+.5;a=texture(gt,uv).rgb;a*=.94+.12*vn(vw.xz*1.4);vec3 l=texture(gll,uv).rgb;o=vec4(litc(a,n,vw,nite,a*l*1.9),1);return;}
 vec2 p=vw.xz+vec2(vn(vw.xz*.004)*90.);vec2 q=p/vec2(74.,46.);vec2 c=floor(q),f=fract(q);float h=h1(c);a=h<.62?mix(crA,crB,h1(c+3.)):h<.8?vec3(.38,.47,.20):h<.9?vec3(.50,.42,.28):vec3(.27,.38,.16);a*=.88+.24*vn(vw.xz*.16);a=mix(a,vec3(.40,.38,.22),step(min(f.x,f.y),.03)*.6);
 float sl=1.-n.y;float fr=smoothstep(.004,.03,sl+max(vw.y,0.)*.004);if(crA.r<0.){a=mix(vec3(.60,.44,.36),vec3(.74,.70,.64),h1(floor(p/19.)));a=mix(a,vec3(.27,.34,.18),step(.62,vn(p*.013)));a*=.8+.35*h1(floor(p/7.));}vec3 fo=mix(vec3(.10,.18,.08),vec3(.27,.34,.15),vn(vw.xz*.03)*.6+vn(vw.xz*.13)*.4);float sc=smoothstep(.66,.8,vn(vw.xz*.004+7.))*smoothstep(.2,.45,sl);fo*=.62+.62*vn(vec2(vw.x*.006+vw.y*.004,vw.z*.006))+.22*vn(vw.xz*.02);fo=mix(fo,vec3(.46,.42,.30),sc*.6);fo=mix(fo,vec3(.42,.47,.22),smoothstep(.62,.75,vn(vw.xz*.0022+3.))*.55);a=mix(a,fo,fr);a=mix(a,vec3(.93,.95,1.),smoothstep(2300.,2900.,vw.y+vn(vw.xz*.0012)*900.));o=vec4(litc(a,n,vw,0.,ec),1);}`,
    );
    prog(
      's',
      `layout(location=0)in vec2 a;out vec2 p;void main(){p=a;gl_Position=vec4(a,.99999,1);}`,
      `in vec2 p;out vec4 o;uniform vec3 fx,fy,fz,hor2;uniform float cl,star,mf,disc;void main(){vec3 d=normalize(fz+fx*p.x+fy*p.y);float y=max(d.y,0.);float sd=dot(d,sun);vec3 h=mix(hor2,haze,smoothstep(-.2,.75,dot(normalize(vec2(d.x,d.z)+1e-4),normalize(vec2(sun.x,sun.z)+1e-4))));vec3 c=mix(h,skyM,smoothstep(0.,.26,y));c=mix(c,skyT,smoothstep(.16,.75,y));
 c+=sunC*(pow(max(sd,0.),24.)*.20+pow(max(sd,0.),240.)*.5)*disc;c=mix(c,vec3(1.,.97,.88),smoothstep(.99955,.9998,sd)*disc);
 float md=dot(d,moon);c+=vec3(.55,.64,.85)*pow(max(md,0.),90.)*.28*mf*nite;c=mix(c,vec3(.97,.96,.9),smoothstep(.99985,.99993,md)*(.35+.65*nite)*(1.-cl*.8));
 vec2 q=d.xz/(d.y+.12);float n=0.,a=.5;vec2 z=q*1.1+tm*.004;for(int i=0;i<5;i++){n+=a*vn(z);z=z*2.07+3.7;a*=.5;}float k=smoothstep(.70-cl*.42,.92-cl*.3,n)*smoothstep(.02,.18,y);c=mix(c,mix(skyM*1.06+.10*(1.-nite),haze,.35)+sunC*.12*disc,k*(.55+.35*cl));
 if(star>.02){vec2 g=vec2(atan(d.x,d.z)*160.,d.y*170.);float s=h1(floor(g));vec2 f=fract(g)-.5;c+=star*step(.985,s)*smoothstep(.28,.0,length(f))*(.35+.65*h1(floor(g)+4.))*smoothstep(.03,.25,y);}
 o=vec4(c,1);}`,
    );
    prog(
      'p',
      `layout(location=0)in vec4 a;layout(location=1)in vec3 c;out vec3 vc;void main(){gl_Position=VP*vec4(a.xyz,1);gl_PointSize=clamp(a.w*6200./gl_Position.w,2.2,70.);float d=distance(a.xyz,eye);vc=c*exp(-d*hk*.8);}`,
      `in vec3 vc;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float k=pow(max(1.-d,0.),2.6);o=vec4(vc*k*nite,1);}`,
    );
    prog(
      'd',
      `layout(location=0)in vec3 a;layout(location=2)in vec4 ip;layout(location=3)in vec4 is;uniform float mode;void main(){vec3 w=a;if(mode>.5){float c=cos(ip.w),s=sin(ip.w);vec3 l=a*is.xyz;w=mode>1.5?l+ip.xyz:vec3(l.x*c+l.z*s,l.y,-l.x*s+l.z*c)+ip.xyz;}gl_Position=SP*vec4(w,1);}`,
      `void main(){}`,
    );
    sh = { t: gl.createTexture(), f: gl.createFramebuffer(), n: 2048 };
    gl.bindTexture(gl.TEXTURE_2D, sh.t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, sh.n, sh.n);
    for (const [a, b] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
      [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sh.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sh.t, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return true;
  }
  /* ---- meshes ---- */
  const BUF = [];
  let rs = 1,
    slow = 0,
    lt_ = 0;
  const vbo = (d, dyn) => {
    const b = gl.createBuffer();
    BUF.push(b);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, d, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    return b;
  };
  const at = (i, n, st, of, div) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, st * 4, of * 4);
    gl.vertexAttribDivisor(i, div || 0);
  };
  const CUBE = (() => {
    const v = [],
      q = (a, b, c, d, n) => {
        for (const p of [a, b, c, a, c, d]) v.push(...p, ...n);
      };
    const e = 0.5;
    q([-e, 0, e], [e, 0, e], [e, 1, e], [-e, 1, e], [0, 0, 1]);
    q([e, 0, -e], [-e, 0, -e], [-e, 1, -e], [e, 1, -e], [0, 0, -1]);
    q([e, 0, e], [e, 0, -e], [e, 1, -e], [e, 1, e], [1, 0, 0]);
    q([-e, 0, -e], [-e, 0, e], [-e, 1, e], [-e, 1, -e], [-1, 0, 0]);
    q([-e, 1, e], [e, 1, e], [e, 1, -e], [-e, 1, -e], [0, 1, 0]);
    return new F32(v);
  })();
  const BLOB = (() => {
    const v = [],
      N = 9,
      M = 5,
      p = (i, j) => {
        const a = (i / N) * TAU,
          b = (j / M - 0.5) * PI;
        return [cos(a) * cos(b) * 0.5, sin(b) * 0.5 + 0.62, sin(a) * cos(b) * 0.5];
      };
    for (let j = 0; j < M; j++)
      for (let i = 0; i < N; i++) {
        const a = p(i, j),
          b = p(i + 1, j),
          c = p(i + 1, j + 1),
          d = p(i, j + 1);
        for (const q of [a, c, b, a, d, c]) v.push(...q, ...nrm([q[0], (q[1] - 0.62) * 1.2 + 0.18, q[2]]));
      }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU,
        b = ((i + 1) / 4) * TAU,
        r = 0.05;
      for (const q of [
        [cos(a) * r, 0, sin(a) * r],
        [cos(b) * r, 0.3, sin(b) * r],
        [cos(b) * r, 0, sin(b) * r],
        [cos(a) * r, 0, sin(a) * r],
        [cos(a) * r, 0.3, sin(a) * r],
        [cos(b) * r, 0.3, sin(b) * r],
      ])
        v.push(...q, q[0] * 9, 0, q[2] * 9);
    }
    return new F32(v);
  })();
  class Mesh {
    constructor() {
      this.v = [];
    }
    tri(a, b, c, col, e = 0) {
      const n = nrm(crs([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]));
      for (const p of [a, b, c]) this.v.push(...p, ...n, ...col, e);
    }
    quad(a, b, c, d, col, e) {
      this.tri(a, b, c, col, e);
      this.tri(a, c, d, col, e);
    }
    // lathe: rings [[radius,height]...]; sides 4 gives square towers and hipped roofs
    lathe(x, y, z, R_, s, col, rot = 0, e = 0, sx_ = 1) {
      const cs = Array.isArray(col[0]) ? col : null;
      for (let j = 0; j < R_.length - 1; j++)
        for (let i = 0; i < s; i++) {
          const f = (q, r) => {
              const a = rot + ((q + 0.5) / s) * TAU,
                k = s === 4 ? 1.41421 : 1,
                c = cos(a) * r[0] * k,
                d = sin(a) * r[0] * k;
              const cr = cos(rot),
                sr = sin(rot),
                lx = (c * cr + d * sr) * sx_,
                lz = -c * sr + d * cr;
              return [x + lx * cr - lz * sr, y + r[1], z + lx * sr + lz * cr];
            },
            A = f(i, R_[j]),
            B = f(i + 1, R_[j]),
            D = f(i + 1, R_[j + 1]),
            E_ = f(i, R_[j + 1]),
            cc = cs ? cs[j % cs.length] : col;
          this.tri(A, D, B, cc, e);
          this.tri(A, E_, D, cc, e);
        }
    }
    box(x, y, z, w, h, d, col, rot = 0, e = 0) {
      this.lathe(
        x,
        y,
        z,
        [
          [d / 2, 0],
          [d / 2, h],
          [0, h],
        ],
        4,
        col,
        rot,
        e,
        w / d,
      );
    }
  }
  const C3 = (h) => hex(h).map((v) => v / 255);
  /* ---- landmark models: x,z on the ground, facing rot ---- */
  const LM = {
    clock(m, x, z, r, o) {
      const c = C3(o.c || '#f2ead8'),
        t = C3(o.t || '#b5302c'),
        h = o.h || 23,
        w = o.w || 2.6;
      m.box(x, 0, z, w * 3.4, 1.2, w * 3.4, C3('#c9bda6'), r);
      m.lathe(
        x,
        1.2,
        z,
        [
          [w * 1.25, 0],
          [w * 1.1, h * 0.2],
          [w, h * 0.22],
          [w * 0.92, h * 0.62],
          [w * 1.15, h * 0.64],
          [w * 1.15, h * 0.82],
          [w * 1.35, h * 0.84],
          [w * 1.35, h * 0.87],
        ],
        4,
        [c, t, c, t, c, t, t],
        r,
      );
      for (let i = 0; i < 4; i++) {
        const a = r + (i * PI) / 2,
          d = w * 1.17;
        m.box(x + sin(a) * d, h * 0.66 + 1.2, z + cos(a) * d, w * 1.5, w * 1.5, 0.25, [0.98, 0.97, 0.92], a, 0.9);
        m.box(
          x + sin(a) * (d + 0.16),
          h * 0.66 + 1.2 + w * 0.7,
          z + cos(a) * (d + 0.16),
          0.22,
          w * 0.55,
          0.1,
          [0.1, 0.1, 0.12],
          a,
        );
        m.box(
          x + sin(a) * (d + 0.16),
          h * 0.66 + 1.2 + w * 0.68,
          z + cos(a) * (d + 0.16),
          w * 0.45,
          0.2,
          0.1,
          [0.1, 0.1, 0.12],
          a,
        );
      }
      m.lathe(
        x,
        h * 0.87 + 1.2,
        z,
        o.dome
          ? [
              [w * 1.1, 0],
              [w * 1.05, w * 0.6],
              [w * 0.7, w * 1.2],
              [0.1, w * 1.7],
            ]
          : [
              [w * 1.4, 0],
              [w * 0.7, h * 0.08],
              [0.1, h * 0.16],
            ],
        o.dome ? 14 : 4,
        t,
        r,
      );
      m.lathe(
        x,
        h * 1.0 + 1.2,
        z,
        [
          [0.25, 0],
          [0.05, 3],
        ],
        6,
        C3('#e6b740'),
      );
    },
    pagoda(m, x, z, r, o) {
      const s = o.s || 1,
        n = o.n || 2,
        b = C3('#9c4a30'),
        rf = C3(o.rf || '#8a4a35'),
        g = C3('#e2ad36');
      let y = 0;
      m.box(x, 0, z, 16 * s, 1.2 * s, 16 * s, C3('#a5705a'), r);
      m.box(x, 1.2 * s, z, 12.5 * s, 1 * s, 12.5 * s, C3('#a5705a'), r);
      y = 2.2 * s;
      for (let i = 0; i < n; i++) {
        const w = (3.6 - i * 0.9) * s;
        m.lathe(
          x,
          y,
          z,
          [
            [w, 0],
            [w, 3.4 * s],
          ],
          4,
          b,
          r,
        );
        y += 3 * s;
        m.lathe(
          x,
          y,
          z,
          [
            [w * 1.95, 0],
            [w * 1.9, 0.25 * s],
            [w * 0.62, 2.3 * s],
          ],
          4,
          i === n - 1 && o.gold !== 0 ? g : rf,
          r,
        );
        y += 2.1 * s;
      }
      m.lathe(
        x,
        y,
        z,
        [
          [0.5 * s, 0],
          [0.7 * s, 0.6 * s],
          [0.15 * s, 1.4 * s],
          [0.05, 2.6 * s],
        ],
        8,
        g,
      );
    },
    temple(m, x, z, r, o) {
      const s = o.s || 1,
        c = C3(o.c || '#f3e6cf'),
        t = C3(o.t || '#d9762e'),
        g = C3('#e2ad36');
      m.box(x, 0, z, 22 * s, 1.4 * s, 18 * s, C3('#d8c4a4'), r);
      m.box(x, 1.4 * s, z, 16 * s, 5 * s, 12 * s, c, r);
      for (let i = -3; i < 4; i++) {
        const a = i * 2.4 * s;
        m.box(
          x + cos(r) * a + sin(r) * 7.4 * s,
          1.4 * s,
          z - sin(r) * a + cos(r) * 7.4 * s,
          0.7 * s,
          5 * s,
          0.7 * s,
          c,
          r,
        );
      }
      m.box(x, 6.4 * s, z, 18 * s, 0.8 * s, 17 * s, t, r);
      m.lathe(
        x,
        7.2 * s,
        z,
        [
          [4 * s, 0],
          [3.9 * s, 3 * s],
          [3.3 * s, 6.5 * s],
          [2.1 * s, 10 * s],
          [1.5 * s, 11 * s],
          [1.9 * s, 11.6 * s],
          [0.5 * s, 12.8 * s],
        ],
        12,
        [c, t, c, t, g, g],
      );
      m.lathe(
        x,
        20 * s,
        z,
        [
          [0.4 * s, 0],
          [0.05, 2 * s],
        ],
        6,
        g,
      );
      for (const [a, b] of [
        [-6, -4],
        [6, -4],
        [-6, 4],
        [6, 4],
      ])
        m.lathe(
          x + cos(r) * a * s + sin(r) * b * s,
          7.2 * s,
          z - sin(r) * a * s + cos(r) * b * s,
          [
            [1.6 * s, 0],
            [1.4 * s, 2.4 * s],
            [0.1, 4.6 * s],
          ],
          10,
          [t, c],
        );
    },
    mosque(m, x, z, r, o) {
      const s = o.s || 1,
        w = C3('#f1efe6'),
        g = C3('#2f8a5a');
      m.box(x, 0, z, 26 * s, 7 * s, 16 * s, w, r);
      m.box(x, 7 * s, z, 27 * s, 0.8 * s, 17 * s, g, r);
      for (const [a, q] of [
        [0, 1.5],
        [-8, 1],
        [8, 1],
      ]) {
        const X_ = x + cos(r) * a * s,
          Z_ = z - sin(r) * a * s;
        m.lathe(
          X_,
          7.8 * s,
          Z_,
          [
            [2.6 * q * s, 0],
            [3 * q * s, 1.4 * q * s],
            [2.4 * q * s, 3.2 * q * s],
            [1 * q * s, 4.6 * q * s],
            [0.1, 5.6 * q * s],
          ],
          14,
          g,
        );
      }
      for (const a of [-14.5, 14.5]) {
        const X_ = x + cos(r) * a * s + sin(r) * 8 * s,
          Z_ = z - sin(r) * a * s + cos(r) * 8 * s;
        m.lathe(
          X_,
          0,
          Z_,
          [
            [1.5 * s, 0],
            [1.2 * s, 12 * s],
            [1.9 * s, 12.3 * s],
            [1.9 * s, 13 * s],
            [1.1 * s, 13.2 * s],
            [1 * s, 18 * s],
            [1.7 * s, 18.3 * s],
            [1.3 * s, 19.6 * s],
            [0.1, 22.5 * s],
          ],
          10,
          [w, g, w, g, w, g, g, g],
        );
      }
    },
    gate(m, x, z, r, o) {
      const s = o.s || 1,
        c = C3(o.c || '#ead9b0'),
        t = C3(o.t || '#b5452e'),
        w = (o.w || 22) * s;
      for (const a of [-1, 1]) {
        const X_ = x + (cos(r) * a * w) / 2,
          Z_ = z - (sin(r) * a * w) / 2;
        m.box(X_, 0, Z_, 4 * s, 13 * s, 5 * s, c, r);
        m.lathe(
          X_,
          13 * s,
          Z_,
          [
            [3.2 * s, 0],
            [2.9 * s, 0.5 * s],
            [1.2 * s, 3 * s],
            [0.1, 5 * s],
          ],
          4,
          t,
          r,
        );
      }
      m.box(x, 10 * s, z, w + 4 * s, 3.4 * s, 4 * s, c, r);
      m.box(x, 10.6 * s, z, w * 0.8, 2 * s, 4.3 * s, t, r, 0.35);
      m.lathe(
        x,
        13.4 * s,
        z,
        [
          [5 * s, 0],
          [4.6 * s, 0.5 * s],
          [1.6 * s, 3.4 * s],
        ],
        4,
        t,
        r,
      );
      m.lathe(
        x,
        16.8 * s,
        z,
        [
          [1.4 * s, 0],
          [1.4 * s, 1.6 * s],
          [2.4 * s, 1.7 * s],
          [0.1, 4.4 * s],
        ],
        4,
        [c, t, t],
        r,
      );
    },
    stadium(m, x, z, r, o) {
      const s = o.s || 1;
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * TAU,
          b = ((i + 1) / 44) * TAU,
          q = (u, k) => {
            const X_ = sin(u) * 78 * s * k,
              Z_ = cos(u) * 56 * s * k;
            return [x + X_ * cos(r) + Z_ * sin(r), z - X_ * sin(r) + Z_ * cos(r)];
          },
          A = q(a, 1),
          B = q(b, 1),
          D = q(b, 1.16),
          E_ = q(a, 1.16),
          hh = i % 22 < 9 ? 7 : 3;
        m.quad(
          [A[0], 0.4, A[1]],
          [E_[0], hh, E_[1]],
          [D[0], hh, D[1]],
          [B[0], 0.4, B[1]],
          C3(i % 2 ? '#c9c2b4' : '#b8433a'),
        );
        m.quad([E_[0], 0, E_[1]], [B[0] * 0 + D[0], 0, D[1]], [D[0], hh, D[1]], [E_[0], hh, E_[1]], C3('#a39a8a'));
      }
    },
    dharahara(m, x, z, r) {
      const w = C3('#f4f2ea');
      m.lathe(
        x,
        0,
        z,
        [
          [16, 0],
          [16, 1.5],
          [13, 1.6],
          [13, 3],
        ],
        16,
        C3('#d8d0c0'),
      );
      m.lathe(
        x,
        3,
        z,
        [
          [6.6, 0],
          [5.6, 18],
          [5.1, 34],
          [4.7, 48],
          [4.5, 55],
        ],
        18,
        w,
        0,
        0.1,
      );
      for (const y of [20, 36, 50])
        m.lathe(
          x,
          y,
          z,
          [
            [5.8, 0],
            [6.3, 0.5],
            [5.3, 1.1],
          ],
          18,
          C3('#d9d2c2'),
        );
      m.lathe(
        x,
        58,
        z,
        [
          [4.6, 0],
          [6.6, 1.4],
          [6.6, 2.6],
          [4.3, 2.7],
          [4.1, 7],
          [5, 7.4],
          [4.1, 9],
          [2.4, 11.6],
          [0.6, 13],
        ],
        18,
        [w, C3('#cfc6b2'), w, w, w, w, C3('#c9b27a'), C3('#c9b27a')],
        0,
        0.12,
      );
      m.lathe(
        x,
        71,
        z,
        [
          [0.35, 0],
          [0.05, 6],
        ],
        6,
        C3('#d9a53a'),
      );
    },
    chimney(m, x, z, r, o) {
      m.lathe(
        x,
        0,
        z,
        [
          [2.6, 0],
          [1.7, o.h || 42],
        ],
        12,
        [C3('#b56a4a')],
      );
      m.lathe(
        x,
        (o.h || 42) * 0.8,
        z,
        [
          [2.05, 0],
          [1.9, 3],
        ],
        12,
        C3('#efe6d6'),
      );
    },
    shed(m, x, z, r, o) {
      const n = o.n || 6,
        w = o.w || 16,
        l = o.l || 90;
      for (let i = 0; i < n; i++) {
        const a = (i - (n - 1) / 2) * w,
          X_ = x + cos(r) * a,
          Z_ = z - sin(r) * a,
          P = (u, h, v) => [X_ + cos(r) * u + sin(r) * v, h, Z_ - sin(r) * u + cos(r) * v];
        const c = C3(o.c || '#b9ada0'),
          t = C3(['#7d8a94', '#8a7a70', '#6f7f8a'][i % 3]);
        m.quad(P(-w / 2, 0, l / 2), P(w / 2, 0, l / 2), P(w / 2, 7, l / 2), P(-w / 2, 7, l / 2), c);
        m.quad(P(w / 2, 0, -l / 2), P(-w / 2, 0, -l / 2), P(-w / 2, 7, -l / 2), P(w / 2, 7, -l / 2), c);
        m.quad(P(w / 2, 0, l / 2), P(w / 2, 0, -l / 2), P(w / 2, 7, -l / 2), P(w / 2, 7, l / 2), c);
        m.quad(P(-w / 2, 0, -l / 2), P(-w / 2, 0, l / 2), P(-w / 2, 7, l / 2), P(-w / 2, 7, -l / 2), c);
        m.quad(P(-w / 2, 7, l / 2), P(0, 10.5, l / 2), P(0, 10.5, -l / 2), P(-w / 2, 7, -l / 2), t);
        m.quad(P(0, 10.5, l / 2), P(w / 2, 7, l / 2), P(w / 2, 7, -l / 2), P(0, 10.5, -l / 2), t);
        m.tri(P(-w / 2, 7, l / 2), P(w / 2, 7, l / 2), P(0, 10.5, l / 2), c);
        m.tri(P(w / 2, 7, -l / 2), P(-w / 2, 7, -l / 2), P(0, 10.5, -l / 2), c);
      }
    },
    block(m, x, z, r, o) {
      const c = C3(o.c || '#e6dcc8'),
        t = C3(o.t || '#a8543c');
      m.box(x, 0, z, o.w || 40, o.h || 12, o.d || 14, c, r, 0);
      for (let f = 0; f < (o.h || 12) / 3.6 - 1; f++)
        m.box(x, 1.1 + f * 3.6, z, (o.w || 40) * 0.96, 1.7, (o.d || 14) + 0.3, [0.22, 0.25, 0.3], r, 0.75);
      if (o.hip !== 0)
        m.lathe(
          x,
          o.h || 12,
          z,
          [
            [(o.d || 14) / 2 + 1, 0],
            [1, 4],
          ],
          4,
          t,
          r,
          0,
          ((o.w || 40) + 2) / ((o.d || 14) + 2),
        );
    },
    palace(m, x, z, r, o) {
      const w = C3('#f3f0e6');
      m.box(x, 0, z, 120, 16, 26, w, r);
      for (let f = 0; f < 3; f++) m.box(x, 1.6 + f * 5, z, 116, 2.9, 26.4, [0.3, 0.32, 0.36], r, 0.6);
      for (let i = -9; i < 10; i++) {
        const a = i * 6;
        m.box(x + cos(r) * a + sin(r) * 13.6, 0, z - sin(r) * a + cos(r) * 13.6, 1.1, 16, 1.1, w, r);
      }
      m.box(x, 16, z, 124, 1.4, 29, w, r);
      m.lathe(
        x,
        17.4,
        z,
        [
          [7, 0],
          [6, 3],
          [0.2, 8],
        ],
        4,
        w,
        r,
      );
    },
    mound(m, x, z, r, o) {},
    statue(m, x, z, r, o) {
      m.lathe(
        x,
        0,
        z,
        [
          [7, 0],
          [7, 0.8],
          [4, 0.9],
          [4, 1.8],
        ],
        16,
        [C3('#d8d0c0'), C3('#6f9a4a'), C3('#d8d0c0')],
      );
      m.box(x, 1.8, z, 2.6, 4.2, 2.6, C3('#8f8a80'), r);
      m.lathe(
        x,
        6,
        z,
        [
          [0.9, 0],
          [1, 1.8],
          [0.7, 3.2],
          [0.45, 3.4],
          [0.5, 4.2],
          [0.1, 4.6],
        ],
        8,
        C3('#5a4c3c'),
      );
    },
    tank(m, x, z) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        m.box(x + cos(a) * 5, 0, z + sin(a) * 5, 0.7, 18, 0.7, C3('#cfc8ba'), a);
      }
      m.lathe(
        x,
        18,
        z,
        [
          [3, 0],
          [6.6, 2.4],
          [6.6, 8],
          [5, 10],
          [0.3, 11],
        ],
        16,
        C3('#d9d6cc'),
      );
    },
    bridge(m, x, z, r, o) {
      const L_ = o.l || 140,
        P = (u, h, v) => [x + cos(r) * v + sin(r) * u, h, z - sin(r) * v + cos(r) * u];
      for (const u of [-L_ / 2, L_ / 2])
        for (const v of [-1.6, 1.6]) {
          const q = P(u, 0, v);
          m.box(q[0], 0, q[2], 0.8, 17, 0.8, C3('#c23a30'), r);
        }
      const n = 26;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 - 1,
          b = ((i + 1) / n) * 2 - 1,
          y = (q) => 7 - 1.6 * (1 - q * q),
          k = (q) => 7 + 10 * q * q + 1;
        m.quad(
          P((a * L_) / 2, y(a), -1.4),
          P((b * L_) / 2, y(b), -1.4),
          P((b * L_) / 2, y(b), 1.4),
          P((a * L_) / 2, y(a), 1.4),
          C3('#8d949a'),
        );
        for (const v of [-1.6, 1.6]) {
          m.quad(
            P((a * L_) / 2, k(a), v),
            P((b * L_) / 2, k(b), v),
            P((b * L_) / 2, k(b) + 0.25, v),
            P((a * L_) / 2, k(a) + 0.25, v),
            C3('#5a6066'),
          );
          m.quad(
            P((b * L_) / 2, k(b), v),
            P((a * L_) / 2, k(a), v),
            P((a * L_) / 2, k(a) + 0.25, v),
            P((b * L_) / 2, k(b) + 0.25, v),
            C3('#5a6066'),
          );
          m.quad(
            P((a * L_) / 2, y(a), v),
            P((a * L_) / 2 + 0.12, y(a), v),
            P((a * L_) / 2 + 0.12, k(a), v),
            P((a * L_) / 2, k(a), v),
            C3('#6a7076'),
          );
        }
      }
    },
    stupa(m, x, z, r, o) {
      const s = o.s || 1,
        y = o.y || 0;
      m.lathe(
        x,
        y,
        z,
        [
          [12 * s, 0],
          [12 * s, 1.4 * s],
          [9.6 * s, 1.5 * s],
          [9.4 * s, 3 * s],
          [8.2 * s, 6 * s],
          [5 * s, 8.6 * s],
          [1.8 * s, 9.4 * s],
        ],
        20,
        C3('#f6f2e8'),
        0,
        0.12,
      );
      m.box(x, y + 9.2 * s, z, 3.4 * s, 2.6 * s, 3.4 * s, C3('#e9bd4a'), r, 0.3);
      m.lathe(
        x,
        y + 11.8 * s,
        z,
        [
          [1.9 * s, 0],
          [0.6 * s, 6 * s],
          [1.1 * s, 6.2 * s],
          [0.05, 8.6 * s],
        ],
        12,
        C3('#e2ad36'),
        0,
        0.2,
      );
    },
    mill(m, x, z, r, o) {},
  };
  /* ---- city growing ---- */
  function grow(c) {
    seed = c.seed || 7;
    const X_ = c.ext,
      G = 2,
      N = floor((X_ * 2) / G),
      oc = new Uint8Array(N * N),
      ix = (v) => floor((v + X_) / G);
    const stamp = (x, z, r, v) => {
      const a = ix(x - r),
        b = ix(x + r),
        d = ix(z - r),
        e = ix(z + r);
      for (let j = max(0, d); j <= min(N - 1, e); j++)
        for (let i = max(0, a); i <= min(N - 1, b); i++)
          if (hypot(i * G - X_ - x, j * G - X_ - z) <= r) oc[j * N + i] = v;
    };
    const roads = [];
    for (const r of c.roads) roads.push({ w: r[0], p: r[1], m: r[0] >= 9 });
    // side lanes sprout from the main roads, bend a little, and carry the neighbourhoods
    const main = roads.slice();
    for (const r of main) {
      let acc = rr(20, 50);
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i],
          b = r.p[i + 1],
          l = hypot(b[0] - a[0], b[1] - a[1]),
          d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
        while (acc < l) {
          const q = [a[0] + d[0] * acc, a[1] + d[1] * acc],
            ce = 1 - clamp(hypot(q[0] - (c.cx || 0), q[1] - (c.cy || 0)) / (c.core || 900));
          for (const s of [-1, 1])
            if (rnd() < 0.7 + 0.3 * ce) {
              let p = [q],
                ang = atan2(d[0] * s, -d[1] * s) + rr(-0.12, 0.12),
                L_ = rr(90, 230) * (0.6 + ce * 0.8);
              let cur = q;
              for (let k_ = 0; k_ < 3; k_++) {
                cur = [cur[0] + (cos(ang) * L_) / 3, cur[1] + (sin(ang) * L_) / 3];
                ang += rr(-0.16, 0.16);
                p.push(cur);
              }
              roads.push({ w: rr(4, 5.6), p, m: false });
            }
          acc += rr(40, 70) * (1.4 - ce * 0.6);
        }
        acc -= l;
      }
    }
    const along = (r, st, f) => {
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i],
          b = r.p[i + 1],
          l = hypot(b[0] - a[0], b[1] - a[1]);
        if (l < 0.1) continue;
        for (let u = 0; u < l; u += st)
          f(a[0] + ((b[0] - a[0]) * u) / l, a[1] + ((b[1] - a[1]) * u) / l, (b[0] - a[0]) / l, (b[1] - a[1]) / l, u);
      }
    };
    for (const w of c.water || []) {
      if (w.line) along({ p: w.line }, 6, (x, y) => stamp(x, -y, w.w / 2 + 8, 3));
      else stamp(w.at[0], -w.at[1], w.r + 6, 3);
    }
    for (const g of c.green || [])
      for (let a = 0; a < g.w; a += 5)
        for (let b = 0; b < g.h; b += 5) {
          const u = a - g.w / 2,
            v = b - g.h / 2,
            q = g.a || 0;
          stamp(g.at[0] + u * cos(q) - v * sin(q), -(g.at[1] + u * sin(q) + v * cos(q)), 4, 4);
        }
    for (const l of c.marks) stamp(l.at[0], -l.at[1], l.r || 18, 5);
    for (const r of roads) along(r, 3, (x, y) => stamp(x, -y, r.w / 2 + (r.m ? 3.2 : 1), 2));
    const B = [],
      T_ = [],
      K = [],
      pal = (
        c.pal || [
          '#d9c9a8',
          '#c98f72',
          '#e6dccb',
          '#b7c4c4',
          '#d6b48a',
          '#c9b7a4',
          '#a9b79a',
          '#e2c9b0',
          '#c77d62',
          '#b9c9d9',
          '#efe3c8',
          '#d9a58a',
        ]
      ).map(C3);
    const fits = (x, z, w, d, r) => {
      if (c.hill && c.hill(x, -z) > 0.5) return false;
      const c_ = cos(r),
        s = sin(r);
      for (let a = -1; a <= 1; a += 0.5)
        for (let b = -1; b <= 1; b += 0.5) {
          const u = (a * w) / 2,
            v = (b * d) / 2,
            X0 = ix(x + u * c_ + v * s),
            Z0 = ix(z - u * s + v * c_);
          if (X0 < 0 || Z0 < 0 || X0 >= N || Z0 >= N || oc[Z0 * N + X0]) return false;
        }
      return true;
    };
    const putB = (x, z, w, d, r, fl, shop) => {
      const c_ = cos(r),
        s = sin(r);
      for (let a = -w / 2; a <= w / 2; a += G)
        for (let b = -d / 2; b <= d / 2; b += G) {
          const X0 = ix(x + a * c_ + b * s),
            Z0 = ix(z - a * s + b * c_);
          if (X0 >= 0 && Z0 >= 0 && X0 < N && Z0 < N) oc[Z0 * N + X0] = 1;
        }
      const h = fl * 3.1 + rr(0.3, 0.9),
        q = pick(pal),
        sd = rnd() * 0.98 + (shop ? 1 : 0);
      B.push(x, 0, z, r, w, h, d, sd, ...q, c.tin ?? 0.22);
      if (fl >= 2 && rnd() < 0.75) {
        const u = rr(-0.3, 0.3) * w,
          v = rr(-0.3, 0.3) * d;
        K.push(x + u * c_ + v * s, h, z - u * s + v * c_, r, 1.7, 1.9, 1.7, 0, 0.08, 0.08, 0.09, 0);
        if (rnd() < 0.5) K.push(x - u * c_, h, z + u * s, r, w * 0.34, 2.5, d * 0.34, 0, ...q.map((v) => v * 0.94), 0);
      }
      if (fl >= 2 && rnd() < 0.22)
        K.push(x + rr(-0.2, 0.2) * w, h + 0.9, z + rr(-0.2, 0.2) * d, r + 0.2, 2.6, 0.12, 1.6, 0, 0.1, 0.14, 0.3, 0);
      if (rnd() < 0.2) {
        const cc = C3(pick(['#d94f4f', '#e8d9b8', '#4f7fc9', '#e0a53c', '#f2f0ea']));
        K.push(x + rr(-0.3, 0.3) * w, h + 0.8, z, r, 2.8, 1.1, 0.08, 0, ...cc, 0);
      }
      if (fl < 3 && rnd() < 0.35)
        for (const a of [-0.42, 0.42])
          for (const b of [-0.42, 0.42])
            K.push(
              x + a * w * c_ + b * d * s,
              h,
              z - a * w * s + b * d * c_,
              r,
              0.35,
              1.5,
              0.35,
              0,
              0.55,
              0.52,
              0.48,
              0,
            );
    };
    const ce = (x, z) => 1 - clamp(hypot(x - (c.cx || 0), z + (c.cy || 0)) / (c.core || 900));
    for (const r of roads)
      for (const s of [-1, 1]) {
        let u = rr(0, 6);
        for (let i = 0; i < r.p.length - 1; i++) {
          const a = r.p[i],
            b = r.p[i + 1],
            l = hypot(b[0] - a[0], b[1] - a[1]),
            d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
          while (u < l) {
            const w = r.m ? rr(7, 13) : rr(7, 12),
              dp = r.m ? rr(11, 17) : rr(8, 13),
              of = r.w / 2 + (r.m ? 3.6 : 1.6) + dp / 2,
              x = a[0] + d[0] * (u + w / 2) - d[1] * s * of,
              y = a[1] + d[1] * (u + w / 2) + d[0] * s * of,
              k_ = ce(x, -y);
            if (rnd() < (r.m ? 0.98 : 0.62 + 0.36 * k_) && fits(x, -y, w, dp, atan2(d[1], d[0]))) {
              const fl = max(
                1,
                Math.round((r.m ? rr(1.6, 5.4) : rr(1, 3.6)) * (0.45 + k_ * 0.75) + (rnd() < 0.05 * k_ ? 2 : 0)),
              );
              putB(x, -y, w, dp, atan2(d[1], d[0]), min(fl, c.maxF || 7), r.m || rnd() < 0.18);
            }
            u += w + (r.m ? rr(0.2, 1.4) : rr(1, 7) * (1.4 - k_));
          }
          u -= l;
        }
      }
    for (let i = 0; i < 46000 && B.length < 12 * (c.maxB || 9500); i++) {
      const x = rr(-X_, X_),
        z = rr(-X_, X_),
        k_ = ce(x, z);
      if (rnd() > 0.03 + k_ * 1.5) continue;
      const w = rr(7, 12),
        d = rr(7, 12),
        r = (c.ang || 0) + (floor(rnd() * 2) * PI) / 2 + rr(-0.1, 0.1);
      if (fits(x, z, w + 1.2, d + 1.2, r)) putB(x, z, w, d, r, max(1, Math.round(rr(1, 3) * (0.5 + k_ * 0.6))));
    }
    for (let i = 0; i < (c.trees || 5200) * 3 && T_.length < (c.trees || 5200) * 8; i++) {
      const x = rr(-X_, X_),
        z = rr(-X_, X_),
        i0 = ix(x) + ix(z) * N,
        v = oc[i0];
      if (v && v !== 4) continue;
      const s = rr(4, 9.5) * (v === 4 ? 1.2 : 1) * (ce(x, z) > 0.4 ? 0.8 : 1.1);
      if (v === 4 && rnd() < 0.5) continue;
      T_.push(x, 0, z, 0, s * rr(0.8, 1.2), s * rr(0.9, 1.35), s * rr(0.8, 1.2), rnd());
    }
    for (const r of roads)
      if (r.m)
        along(r, rr(13, 19), (x, y, dx, dy) => {
          for (const s of [-1, 1])
            if (rnd() < (c.avenue || 0.3)) {
              const o_ = r.w / 2 + 2.2,
                s_ = rr(4, 6.5);
              T_.push(x - dy * s * o_, 0, -(y + dx * s * o_), 0, s_, s_ * 1.15, s_, rnd());
            }
        });
    return { roads, B: new F32(B), T: new F32(T_), K: new F32(K), oc, N, ix, along };
  }
  function paint(c, g_) {
    const S = 3072,
      q = S / (c.ext * 2),
      t = mk(S, S),
      l = mk(1536, 1536),
      g = t.getContext('2d'),
      e = l.getContext('2d');
    const cr = crop(L.ms),
      A = hex(cr.h[1]),
      Bc = hex(cr.g[0]);
    g.translate(S / 2, S / 2);
    g.scale(q, -q);
    e.translate(768, 768);
    e.scale(q / 2, -q / 2);
    seed = c.seed + 3;
    g.fillStyle = '#7f8a4a';
    g.fillRect(-c.ext, -c.ext, c.ext * 2, c.ext * 2);
    for (let i = 0; i < 2600; i++) {
      g.save();
      g.translate(rr(-c.ext, c.ext), rr(-c.ext, c.ext));
      g.rotate((c.ang || 0) + rr(-0.06, 0.06));
      g.fillStyle = css(pick([A, A, Bc, [128, 138, 70], [150, 128, 84], mix(A, Bc, 0.5)]));
      g.fillRect(0, 0, rr(28, 80), rr(18, 46));
      g.strokeStyle = 'rgba(110,104,64,.8)';
      g.lineWidth = 1;
      g.strokeRect(0, 0, rr(28, 80), rr(18, 46));
      g.restore();
    }
    const path = (g, p) => {
      g.beginPath();
      p.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])));
    };
    g.lineCap = g.lineJoin = 'round';
    {
      const cx_ = c.cx || 0,
        cy_ = c.cy || 0,
        R_ = (c.core || 900) * 1.05,
        q_ = g.createRadialGradient(cx_, cy_, R_ * 0.25, cx_, cy_, R_);
      q_.addColorStop(0, 'rgba(150,136,110,.95)');
      q_.addColorStop(0.6, 'rgba(134,132,94,.86)');
      q_.addColorStop(1, 'rgba(134,140,88,0)');
      g.fillStyle = q_;
      g.fillRect(-c.ext, -c.ext, c.ext * 2, c.ext * 2);
      for (let i = 0; i < 8200; i++) {
        const a = rr(0, TAU),
          b = sqrt(rnd()) * R_;
        g.fillStyle = pick([
          'rgba(96,118,62,.55)',
          'rgba(112,126,72,.45)',
          'rgba(186,166,134,.4)',
          'rgba(130,112,86,.35)',
          'rgba(84,106,54,.5)',
        ]);
        g.save();
        g.translate(cx_ + cos(a) * b, cy_ + sin(a) * b);
        g.rotate((c.ang || 0) + rr(-0.2, 0.2));
        g.fillRect(0, 0, rr(5, 20), rr(4, 16));
        g.restore();
      }
    }
    // built-up ground
    for (const r of g_.roads) {
      g.strokeStyle = 'rgba(168,146,116,.42)';
      g.lineWidth = r.m ? 110 : 52;
      path(g, r.p);
      g.stroke();
    }
    for (const r of g_.roads) {
      g.strokeStyle = 'rgba(176,156,128,.6)';
      g.lineWidth = r.m ? 60 : 26;
      path(g, r.p);
      g.stroke();
    }
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = pick(['rgba(120,104,82,.18)', 'rgba(200,184,156,.16)', 'rgba(86,104,56,.20)']);
      g.beginPath();
      g.ellipse(rr(-c.ext, c.ext), rr(-c.ext, c.ext), rr(3, 16), rr(3, 12), 0, 0, TAU);
      g.fill();
    }
    for (const w of c.water || []) {
      if (w.line) {
        g.strokeStyle = w.bed || '#b8ad94';
        g.lineWidth = w.w * 1.5;
        path(g, w.line);
        g.stroke();
        g.strokeStyle = '#cfc6ae';
        g.lineWidth = w.w * 1.15;
        path(g, w.line);
        g.stroke();
        g.strokeStyle = w.c || '#5d7f86';
        g.lineWidth = w.w * (w.f || 0.5);
        path(g, w.line);
        g.stroke();
        g.strokeStyle = 'rgba(200,224,228,.35)';
        g.lineWidth = w.w * 0.1;
        path(g, w.line);
        g.stroke();
      } else {
        g.fillStyle = '#c9bda2';
        g.fillRect(w.at[0] - w.r - 5, w.at[1] - w.r * (w.k || 1) - 5, w.r * 2 + 10, w.r * 2 * (w.k || 1) + 10);
        g.fillStyle = w.c || '#4f7a72';
        g.fillRect(w.at[0] - w.r, w.at[1] - w.r * (w.k || 1), w.r * 2, w.r * 2 * (w.k || 1));
        g.fillStyle = 'rgba(190,220,214,.25)';
        g.fillRect(w.at[0] - w.r, w.at[1], w.r * 2, w.r * 0.3);
      }
    }
    for (const f of c.green || []) {
      g.save();
      g.translate(f.at[0], f.at[1]);
      g.rotate(f.a || 0);
      g.fillStyle = f.c || '#6f9447';
      g.fillRect(-f.w / 2, -f.h / 2, f.w, f.h);
      for (let i = 0; i < (f.w * f.h) / 90; i++) {
        g.fillStyle = pick(['rgba(60,96,40,.25)', 'rgba(170,190,110,.2)', 'rgba(170,150,100,.22)']);
        g.fillRect(rr(-f.w / 2, f.w / 2 - 6), rr(-f.h / 2, f.h / 2 - 6), rr(3, 12), rr(3, 9));
      }
      g.strokeStyle = '#d6ccb6';
      g.lineWidth = 2;
      g.strokeRect(-f.w / 2, -f.h / 2, f.w, f.h);
      if (f.pitch) {
        g.strokeStyle = 'rgba(255,255,255,.8)';
        g.lineWidth = 0.8;
        g.strokeRect(-34, -50, 68, 100);
        g.beginPath();
        g.arc(0, 0, 9, 0, TAU);
        g.stroke();
        g.beginPath();
        g.moveTo(-34, 0);
        g.lineTo(34, 0);
        g.stroke();
      }
      if (f.runway) {
        g.fillStyle = '#6a6a6c';
        g.fillRect(-f.w / 2 + 20, -14, f.w - 40, 28);
        g.fillStyle = '#f0eee6';
        for (let x = -f.w / 2 + 40; x < f.w / 2 - 40; x += 30) g.fillRect(x, -0.6, 16, 1.2);
        g.fillStyle = '#7a7a7a';
        g.fillRect(-60, 14, 16, 40);
        g.fillRect(-110, 50, 120, 46);
      }
      g.restore();
    }
    for (const r of g_.roads)
      if (!r.m) {
        g.strokeStyle = '#a89a86';
        g.lineWidth = r.w + 1.6;
        path(g, r.p);
        g.stroke();
        g.strokeStyle = '#8f867a';
        g.lineWidth = r.w - 0.6;
        path(g, r.p);
        g.stroke();
      }
    for (const r of g_.roads)
      if (r.m) {
        g.strokeStyle = '#b9ac96';
        g.lineWidth = r.w + 5.5;
        path(g, r.p);
        g.stroke();
        g.strokeStyle = '#63605e';
        g.lineWidth = r.w;
        path(g, r.p);
        g.stroke();
        if (r.w >= 15) {
          g.strokeStyle = '#8a9a62';
          g.lineWidth = 1.8;
          path(g, r.p);
          g.stroke();
        }
        g.setLineDash([4, 5]);
        g.strokeStyle = 'rgba(245,242,230,.75)';
        g.lineWidth = 0.35;
        if (r.w < 15) {
          path(g, r.p);
          g.stroke();
        }
        g.setLineDash([]);
      }
    for (const m of c.marks) {
      if (m.round) {
        g.fillStyle = '#63605e';
        g.beginPath();
        g.arc(m.at[0], m.at[1], m.round, 0, TAU);
        g.fill();
        g.fillStyle = '#7f9a56';
        g.beginPath();
        g.arc(m.at[0], m.at[1], m.round * 0.42, 0, TAU);
        g.fill();
        g.strokeStyle = '#e8e2d2';
        g.lineWidth = 0.8;
        g.stroke();
      } else if (m.yard) {
        g.fillStyle = m.yc || '#c4ab86';
        g.fillRect(m.at[0] - m.yard, m.at[1] - m.yard, m.yard * 2, m.yard * 2);
      }
    }
    e.fillStyle = '#000';
    e.fillRect(-c.ext, -c.ext, c.ext * 2, c.ext * 2);
    e.globalCompositeOperation = 'lighter';
    const gw = (x, y, r, cc, a) => {
      const q = e.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, `rgba(${cc},${a})`);
      q.addColorStop(0.4, `rgba(${cc},${a * 0.35})`);
      q.addColorStop(1, `rgba(${cc},0)`);
      e.fillStyle = q;
      e.fillRect(x - r, y - r, 2 * r, 2 * r);
    };
    g_.lamps = [];
    for (const r of g_.roads)
      g_.along(r, r.m ? 27 : 52, (x, y, dx, dy, u) => {
        const s = (u / 27) & 1 ? 1 : -1,
          o_ = r.w / 2 + 1;
        if (!r.m && rnd() < 0.4) return;
        const X0 = x - dy * s * o_,
          Y0 = y + dx * s * o_;
        gw(X0, Y0, r.m ? 30 : 18, r.m ? '255,196,120' : '255,176,96', r.m ? 1 : 0.62);
        g_.lamps.push(X0, r.m ? 7.5 : 5, -Y0, r.m ? 0.055 : 0.035, ...(r.m ? [1, 0.78, 0.46] : [1, 0.66, 0.34]));
      });
    for (const m of c.marks) gw(m.at[0], m.at[1], (m.r || 18) * 2, '255,206,140', 0.7);
    return [t, l];
  }
  function tex(c) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const a = gl.getExtension('EXT_texture_filter_anisotropic');
    a && gl.texParameteri(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  }
  function inst(geo, data, n, cols) {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    vbo(geo);
    at(0, 3, 6, 0);
    at(1, 3, 6, 3);
    const b = vbo(data, cols === 3);
    at(2, 4, n, 0, 1);
    at(3, 4, n, 4, 1);
    if (n > 8) at(4, 4, n, 8, 1);
    return { v, b, c: geo.length / 6, n: data.length / n, data };
  }
  function free() {
    if (!C) return;
    for (const b of C.del) gl.deleteVertexArray(b);
    for (const t of C.tx) gl.deleteTexture(t);
    for (const b of BUF) gl.deleteBuffer(b);
    BUF.length = 0;
    C = null;
  }
  function build(c) {
    if (!gl && !init()) return false;
    free();
    const g = grow(c),
      [ga, gb] = paint(c, g),
      m = new Mesh();
    for (const l of c.marks) LM[l.k] && LM[l.k](m, l.at[0], -l.at[1], l.a || 0, l);
    C = { c, g, tx: [tex(ga), tex(gb)], del: [] };
    C.b = inst(CUBE, g.B, 12);
    C.k = inst(CUBE, g.K, 12);
    C.t = inst(BLOB, g.T, 8);
    const md = new F32(m.v);
    C.m = { v: gl.createVertexArray(), n: md.length / 10 };
    gl.bindVertexArray(C.m.v);
    vbo(md);
    at(0, 3, 10, 0);
    at(1, 3, 10, 3);
    at(2, 4, 10, 6);
    const e = c.ext,
      q = new F32([
        -e,
        0,
        -e,
        0,
        1,
        0,
        -e,
        0,
        e,
        0,
        1,
        0,
        e,
        0,
        e,
        0,
        1,
        0,
        -e,
        0,
        -e,
        0,
        1,
        0,
        e,
        0,
        e,
        0,
        1,
        0,
        e,
        0,
        -e,
        0,
        1,
        0,
      ]);
    C.q = { v: gl.createVertexArray(), n: 6 };
    gl.bindVertexArray(C.q.v);
    vbo(q);
    at(0, 3, 6, 0);
    at(1, 3, 6, 3);
    // surrounding land: fields running to the horizon, or real hills
    const M = 150,
      Z = c.far || 9000,
      H = (E_, N_) => (c.hill ? c.hill(E_, N_) : 0),
      o = [],
      G_ = (i) => {
        const u = (i / M) * 2 - 1;
        return Math.sign(u) * abs(u) ** 1.9 * Z;
      },
      hgt = (x, z) => {
        const h = H(x, -z);
        return h <= 0.5 ? -0.6 : h;
      },
      pt = (i, j) => {
        const x = G_(i),
          z = G_(j);
        return [x, hgt(x, z), z];
      },
      nn = (p) => {
        const s = 30;
        return nrm([hgt(p[0] - s, p[2]) - hgt(p[0] + s, p[2]), 2 * s, hgt(p[0], p[2] - s) - hgt(p[0], p[2] + s)]);
      };
    for (let i = 0; i < M; i++)
      for (let j = 0; j < M; j++) {
        const a = pt(i, j),
          b = pt(i, j + 1),
          d = pt(i + 1, j + 1),
          f = pt(i + 1, j);
        for (const p of [a, b, d, a, d, f]) o.push(...p, ...nn(p));
      }
    const od = new F32(o);
    C.o = { v: gl.createVertexArray(), n: od.length / 6 };
    gl.bindVertexArray(C.o.v);
    vbo(od);
    at(0, 3, 6, 0);
    at(1, 3, 6, 3);
    // traffic and people
    seed = c.seed + 9;
    const mr_ = g.roads.filter((r) => r.m),
      lane = g.roads.filter((r) => !r.m),
      len = (r) => r.L || (r.L = r.p.slice(1).reduce((s, p, i) => s + hypot(p[0] - r.p[i][0], p[1] - r.p[i][1]), 0));
    C.car = [];
    const tr = c.traffic || [
        ['erick', 5],
        ['moto', 7],
        ['car', 3],
        ['bus', 1],
        ['truck', 1],
        ['cycle', 3],
      ],
      W_ = [];
    tr.forEach((t) => {
      for (let i = 0; i < t[1]; i++) W_.push(t[0]);
    });
    for (let i = 0; i < (c.cars || 420); i++) {
      const r = rnd() < 0.8 ? pick(mr_) : pick(lane),
        t = r.m ? pick(W_) : pick(['moto', 'erick', 'cycle', 'moto']);
      C.car.push({
        r,
        t,
        u: rnd() * len(r),
        d: rnd() < 0.5 ? 1 : -1,
        v:
          { moto: 9, car: 8, bus: 7, truck: 6, erick: 5, cycle: 3.4, rick: 3, tanga: 3.2, tempo: 6, micro: 8 }[t] *
          rr(0.75, 1.2),
        o: rr(0.22, 0.42),
        c: rnd(),
      });
    }
    C.ped = [];
    for (let i = 0; i < (c.people || 900); i++) {
      const r = rnd() < 0.6 ? pick(mr_) : pick(lane);
      C.ped.push({
        r,
        u: rnd() * len(r),
        d: rnd() < 0.5 ? 1 : -1,
        v: rr(0.7, 1.4),
        o: r.w / 2 + rr(0.4, 2.6),
        s: rnd() < 0.5 ? 1 : -1,
        c: C3(
          pick(['#c0392b', '#2f6f8a', '#e0b43c', '#f0ece0', '#7d3c78', '#3a3f4a', '#d9762e', '#2f7a52', '#b84a6a']),
        ),
      });
    }
    C.v = inst(CUBE, new F32((C.car.length * 3 + C.ped.length) * 12), 12, 3);
    C.pt = { v: gl.createVertexArray() };
    gl.bindVertexArray(C.pt.v);
    C.pt.d = new F32(g.lamps.length + C.car.length * 14);
    C.pt.d.set(g.lamps);
    C.pt.b = vbo(C.pt.d, 1);
    at(0, 4, 7, 0);
    at(1, 3, 7, 4);
    C.del = [C.b.v, C.k.v, C.t.v, C.m.v, C.q.v, C.o.v, C.v.v, C.pt.v];
    gl.bindVertexArray(null);
    // the flight: a smooth closed loop through the waypoints, sampled by distance
    const p = c.path,
      n = p.length,
      S = [];
    let d = 0;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 40; j++) {
        const t = j / 40,
          a = p[(i + n - 1) % n],
          b = p[i],
          e_ = p[(i + 1) % n],
          f = p[(i + 2) % n],
          v = [0, 1, 2].map(
            (q) =>
              0.5 *
              (2 * b[q] +
                (e_[q] - a[q]) * t +
                (2 * a[q] - 5 * b[q] + 4 * e_[q] - f[q]) * t * t +
                (3 * b[q] - a[q] - 3 * e_[q] + f[q]) * t * t * t),
          );
        if (S.length) d += hypot(v[0] - S[S.length - 1][0], v[1] - S[S.length - 1][1]);
        v.push(d);
        S.push(v);
      }
    C.S = S;
    C.len = d + hypot(S[0][0] - S[S.length - 1][0], S[0][1] - S[S.length - 1][1]);
    return true;
  }
  const at_ = (u) => {
    const S = C.S;
    u = ((u % C.len) + C.len) % C.len;
    let a = 0,
      b = S.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      S[m][3] > u ? (b = m) : (a = m);
    }
    const A = S[a],
      B = u >= S[S.length - 1][3] ? S[0] : S[b],
      e = (u >= S[S.length - 1][3] ? C.len : B[3]) - (u >= S[S.length - 1][3] ? S[S.length - 1][3] : A[3]),
      t = (u - (u >= S[S.length - 1][3] ? S[S.length - 1][3] : A[3])) / (e || 1),
      A_ = u >= S[S.length - 1][3] ? S[S.length - 1] : A;
    return [0, 1, 2].map((q) => lerp(A_[q], B[q], t));
  };
  const onRoad = (r, u, L_) => {
    u = ((u % L_) + L_) % L_;
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i],
        b = r.p[i + 1],
        l = hypot(b[0] - a[0], b[1] - a[1]);
      if (u <= l || i === r.p.length - 2)
        return [a[0] + ((b[0] - a[0]) * u) / l, a[1] + ((b[1] - a[1]) * u) / l, (b[0] - a[0]) / l, (b[1] - a[1]) / l];
      u -= l;
    }
  };
  function move(t) {
    const d = C.v.data,
      bz = busy(5, 21);
    let i = 0;
    const add = (x, y, z, r, w, h, l, c) => {
      d.set([x, y, z, r, w, h, l, 0, c[0], c[1], c[2], 0], i * 12);
      i++;
    };
    let j = C.g.lamps.length;
    const P = C.pt.d;
    C.car.forEach((q, n) => {
      if ((n % 50) / 50 > max(0.12, bz)) return;
      const L_ = q.r.L,
        [x, y, dx, dy] = onRoad(q.r, q.u + q.d * q.v * t, L_),
        D = q.d,
        of = q.r.w * q.o * 0.5 + (q.r.w >= 15 ? 1.2 : 0.3),
        X0 = x - dy * D * of * 1,
        Y0 = y + dx * D * of,
        r = atan2(dy * D, dx * D),
        Z0 = -Y0,
        f = [dx * D, -dy * D];
      const S = {
          moto: [1.9, 1.1, 0.6],
          car: [4, 1.0, 1.75],
          bus: [10.5, 2.9, 2.5],
          truck: [8, 2.7, 2.4],
          erick: [2.7, 0.9, 1.1],
          cycle: [1.7, 1.1, 0.5],
          rick: [2.3, 0.9, 1],
          tanga: [3.4, 1.1, 1.4],
          tempo: [3.1, 1.6, 1.4],
          micro: [4.9, 1.9, 1.9],
        }[q.t],
        pa = {
          moto: ['#22252b', '#8a2a26', '#2a3f6a'],
          car: ['#e8e6e0', '#b9bcc0', '#8f2f2a', '#26303c'],
          bus: ['#2f7a52', '#c93f34', '#3a6fb0', '#e8b43c'],
          truck: ['#c9632c', '#3a6a9a', '#b5302c'],
          erick: ['#2f7fc4', '#3aa06a', '#c93f34'],
          cycle: ['#2a2a2e'],
          rick: ['#c9302e', '#d9a32e'],
          tanga: ['#7a5236'],
          tempo: ['#3a9a5a', '#e8c03c'],
          micro: ['#f0eee6', '#3a6fb0'],
        }[q.t],
        c = C3(pa[floor(q.c * pa.length)]);
      add(X0, 0.25, Z0, r, S[0], S[1], S[2], c);
      if (q.t === 'erick' || q.t === 'rick' || q.t === 'tanga')
        add(X0, 1.95, Z0, r, S[0] * 0.72, 0.14, S[2] * 1.05, C3(q.t === 'erick' ? '#e8e2d0' : '#8a2f3a'));
      else if (q.t === 'car') add(X0 - f[0] * 0.2, 1.25, Z0 - f[1] * 0.2, r, 2.1, 0.6, 1.6, [0.12, 0.14, 0.18]);
      else if (q.t === 'truck') add(X0 + f[0] * 3.2, 0.25, Z0 + f[1] * 3.2, r, 2, 2.9, 2.4, C3('#e8c03c'));
      else if (q.t === 'bus' || q.t === 'micro')
        add(X0, S[1] * 0.55, Z0, r, S[0] * 0.94, S[1] * 0.3, S[2] * 1.02, [0.12, 0.14, 0.18]);
      if (q.t === 'moto' || q.t === 'cycle' || q.t === 'rick' || q.t === 'erick')
        add(X0 - f[0] * 0.1, 1, Z0 - f[1] * 0.1, r, 0.45, 0.8, 0.45, C3(pick2(floor(q.c * 30))));
      if (q.t === 'tanga') add(X0 + f[0] * 2.6, 0.7, Z0 + f[1] * 2.6, r, 1.7, 0.9, 0.6, C3('#6a4428'));
      if (q.t !== 'cycle' && q.t !== 'rick' && q.t !== 'tanga') {
        P.set(
          [
            X0 + f[0] * S[0] * 0.55,
            0.9,
            Z0 + f[1] * S[0] * 0.55,
            0.05,
            1,
            0.94,
            0.8,
            X0 - f[0] * S[0] * 0.55,
            0.9,
            Z0 - f[1] * S[0] * 0.55,
            0.026,
            1,
            0.12,
            0.07,
          ],
          j,
        );
        j += 14;
      }
    });
    C.ped.forEach((q, n) => {
      if ((n % 50) / 50 > bz) return;
      const [x, y, dx, dy] = onRoad(q.r, q.u + q.d * q.v * t, q.r.L);
      add(x - dy * q.s * q.o, 0, -(y + dx * q.s * q.o), 0, 0.5, 1.65, 0.45, q.c);
    });
    C.v.n = i;
    gl.bindBuffer(gl.ARRAY_BUFFER, C.v.b);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, i * 12);
    C.pt.n = j / 7;
    gl.bindBuffer(gl.ARRAY_BUFFER, C.pt.b);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, P, 0, j);
  }
  let cam = null;
  function render(t, u) {
    if (!C) return;
    const nw_ = performance.now(),
      dt_ = nw_ - lt_;
    lt_ = nw_;
    if (dt_ < 900) slow = slow * 0.95 + dt_ * 0.05;
    if (slow > 88 && rs > 0.55) {
      rs -= 0.15;
      slow = 50;
    }
    const w = Math.round(W * rs),
      h = Math.round(H * rs);
    if (cvs.width !== w || cvs.height !== h) {
      cvs.width = w;
      cvs.height = h;
    }
    move(t);
    const e = at_(u),
      f1 = at_(u + 90),
      f2 = at_(u + 170),
      fa = [(f1[0] + f2[0]) / 2 - e[0], (f1[1] + f2[1]) / 2 - e[1]],
      yaw = atan2(fa[0], fa[1]),
      pit = -lerp(0.24, 0.4, clamp((e[2] - 50) / 130)),
      eye = [e[0] + sin(t * 0.31) * 0.6, e[2] + sin(t * 0.43) * 0.5, -e[1]],
      fw = [sin(yaw) * cos(pit), sin(pit), -cos(yaw) * cos(pit)],
      fy = 0.92,
      as = w / h;
    const V = look(eye, fw),
      PJ = persp(fy, as, 1.5, 16000),
      VP = mul4(PJ, V);
    const sd = (o) => {
        const a = o.alt * R,
          z = o.az * R;
        return [cos(a) * sin(z), sin(a), -cos(a) * cos(z)];
      },
      s = sd(L.s),
      m = sd(L.m),
      up = clamp((L.s.alt + 0.6) / 2.2),
      cl = 1 - L.c * 0.86,
      w1 = clamp(L.s.alt / 12),
      sc = [1.0, 0.46 + 0.5 * w1, 0.24 + 0.66 * w1].map((v) => v * up * cl * 0.92 * (L.fogc ? 0.2 : 1)),
      A = [0.56, 0.61, 0.68].map((v, i) => (L.amb[i] / 255) * v * (1 + 0.3 * L.c) * (1 + 0.5 * L.night)),
      hz = L.haze.map((v) => v / 255);
    const foc = [eye[0] + sin(yaw) * 250, 0, eye[2] - cos(yaw) * 250],
      ld = s[1] > 0.05 ? s : [s[0], 0.05, s[2]],
      SP = mul4(
        ortho(430, 1, 2600),
        look(
          [foc[0] + ld[0] * 1200, ld[1] * 1200, foc[2] + ld[2] * 1200],
          ld.map((v) => -v),
        ),
      );
    const U = (n, x = {}) => {
      const p = P_[n];
      gl.useProgram(p.p);
      const q = p.u,
        M = (k_, v) => q[k_] && gl.uniformMatrix4fv(q[k_], false, v),
        v3 = (k_, v) => q[k_] && gl.uniform3fv(q[k_], v),
        v1 = (k_, v) => q[k_] && gl.uniform1f(q[k_], v);
      M('VP', VP);
      M('SP', SP);
      v3('eye', eye);
      v3('sun', s);
      v3('moon', m);
      v3('amb', A);
      v3('sunC', sc);
      v3(
        'moonC',
        [0.13, 0.16, 0.25].map((v) => v * L.mo * L.night),
      );
      v3('haze', hz);
      v3(
        'skyT',
        L.top.map((v) => v / 255),
      );
      v3(
        'skyM',
        L.mid.map((v) => v / 255),
      );
      v1('hk', (C.c.hk || 0.00016) * (1 + L.fog * 7 + (L.fogc ? 14 : 0) + L.c * 1.2));
      v1('nite', ss(0.15, 0.8, L.night));
      v1('lit', winC.f * 1.25 + 0.02);
      v1('tm', t);
      for (const k_ in x) Array.isArray(x[k_]) ? v3(k_, x[k_]) : v1(k_, x[k_]);
      return q;
    };
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    if (up > 0) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, sh.f);
      gl.viewport(0, 0, sh.n, sh.n);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(2, 3);
      U('d', { mode: 1 });
      for (const o of [C.b, C.k, C.v]) {
        gl.bindVertexArray(o.v);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, o.c, o.n);
      }
      U('d', { mode: 2 });
      gl.bindVertexArray(C.t.v);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, C.t.c, C.t.n);
      U('d', { mode: 0 });
      gl.bindVertexArray(C.m.v);
      gl.drawArrays(gl.TRIANGLES, 0, C.m.n);
      gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    if (!C.sq) {
      C.sq = gl.createVertexArray();
      gl.bindVertexArray(C.sq);
      vbo(new F32([-1, -1, 3, -1, -1, 3]));
      at(0, 2, 2, 0);
      C.del.push(C.sq);
    }
    const tx = tan(fy / 2),
      x_ = nrm(crs(fw, [0, 1, 0])),
      y_ = crs(x_, fw);
    gl.depthMask(false);
    U('s', {
      fx: x_.map((v) => v * tx * as),
      fy: y_.map((v) => v * tx),
      fz: fw,
      hor2: mix(L.mid, L.hor, 0.55).map((v) => v / 255),
      cl: L.c,
      star: L.star,
      mf: L.mo,
      disc: up * cl,
    });
    gl.bindVertexArray(C.sq);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthMask(true);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, sh.t);
    const SH = (q) => q.shm && gl.uniform1i(q.shm, 2),
      cr = crop(L.ms),
      cA = C.c.urban ? [-1, 0, 0] : hex(cr.h[1]).map((v) => v / 255),
      cB = hex(cr.g[0]).map((v) => v / 255);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, C.tx[0]);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, C.tx[1]);
    let q = U('g', { ext: C.c.ext, inn: 0, crA: cA, crB: cB });
    SH(q);
    gl.uniform1i(q.gt, 0);
    gl.uniform1i(q.gll, 1);
    gl.bindVertexArray(C.o.v);
    gl.drawArrays(gl.TRIANGLES, 0, C.o.n);
    gl.uniform1f(q.inn, 1);
    gl.bindVertexArray(C.q.v);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    SH(U('b'));
    gl.bindVertexArray(C.b.v);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, C.b.c, C.b.n);
    // small props use the plain look: no windows
    SH(U('b', { lit: 0 }));
    for (const o of [C.k, C.v]) {
      gl.bindVertexArray(o.v);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, o.c, o.n);
    }
    SH(U('m'));
    gl.bindVertexArray(C.m.v);
    gl.drawArrays(gl.TRIANGLES, 0, C.m.n);
    SH(U('t'));
    gl.bindVertexArray(C.t.v);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, C.t.c, C.t.n);
    if (L.night > 0.2) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      U('p');
      gl.bindVertexArray(C.pt.v);
      gl.drawArrays(gl.POINTS, 0, C.pt.n);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
    cam = { VP, eye };
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.drawImage(cvs, 0, 0, W, H);
    X.setTransform(k, 0, 0, k, 0, 0);
    // names of the places we pass
    X.textAlign = 'center';
    for (const l of C.c.marks) {
      if (!l.ne) continue;
      const p = [l.at[0], l.top || 24, -l.at[1]],
        d = hypot(p[0] - eye[0], p[2] - eye[2]),
        a = ss(620, 430, d) * ss(60, 120, d);
      if (a < 0.03) continue;
      const z = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15];
      if (z < 5) continue;
      const x = (VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12]) / z,
        y = (VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13]) / z;
      if (abs(x) > 0.94 || abs(y) > 0.94) continue;
      const px = (x * 0.5 + 0.5) * VW,
        py = (0.5 - y * 0.5) * VH;
      X.globalAlpha = a;
      X.strokeStyle = 'rgba(255,255,255,.75)';
      X.lineWidth = 1.3;
      X.beginPath();
      X.moveTo(px, py - 3);
      X.lineTo(px, py - 34);
      X.stroke();
      X.font = '500 21px "Nirmala UI","Noto Sans Devanagari",sans-serif';
      const w_ = X.measureText(l.ne).width;
      X.fillStyle = 'rgba(10,16,28,.52)';
      X.beginPath();
      X.roundRect(px - w_ / 2 - 11, py - 65, w_ + 22, 32, 7);
      X.fill();
      X.fillStyle = '#fff';
      X.fillText(l.ne, px, py - 42);
    }
    X.globalAlpha = 1;
    X.textAlign = 'left';
  }
  return {
    build,
    render,
    free,
    get len() {
      return C ? C.len : 1;
    },
    get on() {
      return !!C;
    },
    stat: () => C && { b: C.b.n, t: C.t.n, r: C.g.roads.length, len: C.len | 0 },
  };
})();
