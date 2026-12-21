// Image coordinates use the original 1942 × 809 aerial photograph.
// Keep the entire vessel, including the mast, outside the wave field.
export function createSea(canvas: HTMLCanvasElement, photo: HTMLImageElement) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
  });
  if (!gl) return fallback(canvas, photo);
  const compile = (type: number, src: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader) || "Ocean shader unavailable");
    return shader;
  };
  const program = gl.createProgram()!;
  const vertex = compile(
    gl.VERTEX_SHADER,
    `
 attribute vec2 pos;
 varying vec2 uv;
 void main(){
   uv=vec2(pos.x*.5+.5,.5-pos.y*.5);
   gl_Position=vec4(pos,0.,1.);
 }`,
  );
  const fragment = compile(
    gl.FRAGMENT_SHADER,
    `
 precision highp float;
 varying vec2 uv;
 uniform sampler2D sea;
 uniform float time;

 // Directional swells overlap with short wind waves. Depth changes wavelength.
 void main(){
  float y=uv.y;
  float x=uv.x-.5;
  float width=.020+.043*smoothstep(.09,.53,y)-.061*smoothstep(.635,.865,y);
  float hull=1.-(1.-smoothstep(width+.003,width+.013,abs(x)))*smoothstep(.095,.135,y)*(1.-smoothstep(.846,.872,y));
  float fade=hull*smoothstep(.01,.18,y);
  float z=log(.48+y)*1.32;
  vec2 p=vec2(x*2.40,z);
  float a=dot(p,vec2(11.,37.))-time*1.14+sin(18.*x+z*8.+.7*time)*1.3;
  float b=dot(p,vec2(-21.,65.))+time*1.34+.95*sin(32.*x-4.*z-time*.63);
  float c=dot(p,vec2(31.,117.))-time*1.91+sin(b*.4)+1.8*sin(29.*x+10.*z+time*.7);
  float d=dot(p,vec2(-43.,205.))+time*2.19+sin(a)*1.2+sin(c*.33);
  float e=dot(p,vec2(75.,318.))-time*2.32+2.*sin(b*.7+c*.22);
  float swell=sin(a)+.56*sin(b)+.28*sin(c)+.15*sin(d)+.068*sin(e);
  vec2 shift=vec2(.00116*(cos(b)-sin(a)+.3*cos(c)),.0045*swell);
  vec3 base=texture2D(sea,clamp(uv+shift*fade*(.58+y),.001,.999)).rgb;
  float slope=.31*cos(a)+.26*cos(b)+.23*cos(c)+.19*cos(d)+.14*cos(e);
  float glints=pow(max(0.,slope),4.);
  vec3 light=vec3(.58,.82,.96)*(.068*slope+.24*glints);
  gl_FragColor=vec4(base+fade*light,1.);
 }`,
  );
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error("Ocean program unavailable");
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const loc = gl.getAttribLocation(program, "pos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const t = gl.getUniformLocation(program, "time");
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, a, gl.CLAMP_TO_EDGE);
  for (const a of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, a, gl.LINEAR);
  let loaded = false;
  return (seconds: number) => {
    if (!photo.complete || !photo.naturalWidth || gl.isContextLost()) {
      canvas.style.opacity = "0";
      return;
    }
    if (!loaded) {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        photo,
      );
      loaded = true;
    }
    gl.uniform1f(t, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.style.opacity = "1";
  };
}

// Scanline renderer for browsers without hardware acceleration.
function fallback(canvas: HTMLCanvasElement, photo: HTMLImageElement) {
  const ctx = canvas.getContext("2d")!;
  const w = canvas.width,
    h = canvas.height;
  return (time: number) => {
    if (!photo.complete || !photo.naturalWidth) return;
    ctx.drawImage(photo, 0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.moveTo(0.48 * w, 0.11 * h);
    ctx.lineTo(0.52 * w, 0.11 * h);
    ctx.lineTo(0.566 * w, 0.665 * h);
    ctx.lineTo(0.5 * w, 0.87 * h);
    ctx.lineTo(0.434 * w, 0.665 * h);
    ctx.closePath();
    ctx.clip("evenodd");
    for (let y = 2; y < h - 3; y += 2) {
      const depth = y / h;
      const phase = Math.log(0.45 + depth) * 52;
      const dy =
        (Math.sin(phase + time * 1.17) +
          0.44 * Math.sin(phase * 2.5 - time * 1.65)) *
        depth *
        4;
      const dx = Math.cos(phase * 0.43 + time * 0.9) * 1.8;
      const k = photo.naturalHeight / h;
      ctx.drawImage(
        photo,
        0,
        (y + dy) * k,
        photo.naturalWidth,
        2.2 * k,
        dx,
        y,
        w,
        2.2,
      );
      ctx.fillStyle =
        "rgba(170,214,245," +
        Math.pow(Math.max(0, Math.cos(phase + time * 1.17)), 4) * 0.052 +
        ")";
      ctx.fillRect(0, y, w, 2);
    }
    ctx.restore();
    canvas.style.opacity = "1";
  };
}
