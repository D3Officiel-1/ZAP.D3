
export const energyFragmentShader = `
  varying vec3 vPosition;
  uniform float uTime;

  void main() {
    // Particule circulaire douce
    float dist = distance(gl_PointCoord, vec2(0.5));
    if (dist > 0.5) discard;

    float alpha = smoothstep(0.5, 0.1, dist);
    
    // Couleur orange signature avec pulsation
    vec3 color = vec3(1.0, 0.58, 0.0);
    float glow = 0.5 + 0.5 * sin(uTime * 3.0);
    
    gl_FragColor = vec4(color, alpha * (0.6 + glow * 0.4));
  }
`;
