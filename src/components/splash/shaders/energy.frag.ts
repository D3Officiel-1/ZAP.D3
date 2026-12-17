export const energyFragmentShader = `
  varying vec3 vPosition;
  varying vec3 vColor;
  uniform float uTime;

  void main() {
    float dist = distance(gl_PointCoord, vec2(0.5));
    if (dist > 0.5) discard;

    // Soft radial shape
    float alpha = smoothstep(0.5, 0.1, dist);
    
    // Glowing core
    float core = smoothstep(0.3, 0.0, dist);
    
    // Dynamic shimmer
    float shimmer = 0.7 + 0.3 * sin(uTime * 8.0 + vPosition.x * 10.0);
    
    vec3 finalColor = mix(vColor, vec3(1.0, 1.0, 1.0), core * 0.8);
    
    gl_FragColor = vec4(finalColor, alpha * shimmer * 0.9);
  }
`;
