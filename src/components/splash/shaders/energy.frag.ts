
export const energyFragmentShader = `
  varying vec3 vPosition;
  uniform float uTime;

  void main() {
    float dist = distance(gl_PointCoord, vec2(0.5));
    if (dist > 0.5) discard;

    float alpha = smoothstep(0.5, 0.1, dist);
    
    // Signature Orange (primary)
    vec3 color = vec3(1.0, 0.58, 0.0);
    float pulse = 0.6 + 0.4 * sin(uTime * 4.0);
    
    gl_FragColor = vec4(color, alpha * pulse);
  }
`;
