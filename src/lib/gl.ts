/** Compila un par de shaders y devuelve el programa con un buscador de uniformes. */
export function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "shader");
  const names = new Map<string, WebGLUniformLocation | null>();
  const u = (name: string) => {
    if (!names.has(name)) names.set(name, gl.getUniformLocation(program, name));
    return names.get(name)!;
  };
  return { program, u };
}
