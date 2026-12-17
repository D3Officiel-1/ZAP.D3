export const energyVertexShader = `
  uniform float uTime;
  uniform float uStage;
  uniform vec2 uMouse;
  attribute float aSize;
  attribute vec3 aTarget;
  attribute vec3 aColor;
  varying vec3 vPosition;
  varying vec3 vColor;

  // Simple noise function
  float noise(vec3 p) {
    return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
  }

  void main() {
    vPosition = position;
    vColor = aColor;
    vec3 pos = position;

    // Transition progress (0.0 to 1.6)
    float progress = clamp(uStage, 0.0, 1.6);
    float tProgress = smoothstep(0.0, 1.0, progress);
    
    pos = mix(position, aTarget, tProgress);

    // Liquid energy movement with Simplex-like noise
    float n = noise(pos * 0.5 + uTime * 0.1);
    pos.x += sin(uTime * 1.5 + pos.y * 0.5) * 0.15 * tProgress;
    pos.y += cos(uTime * 1.5 + pos.x * 0.5) * 0.15 * tProgress;
    pos.z += sin(uTime * 1.2 + pos.z * 0.5) * 0.15 * tProgress;

    // Mouse influence
    float dist = distance(pos.xy, uMouse * 5.0);
    float force = smoothstep(5.0, 0.0, dist);
    pos.xy += uMouse * force * 0.5;

    // Final dimension transition (Exit)
    if (uStage > 2.0) {
      float exitProgress = (uStage - 2.0) * 0.5;
      pos *= (1.0 + exitProgress * exitProgress * 15.0);
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    
    // Scale particles based on stage
    float sizeScale = 1.0;
    if (uStage > 2.0) sizeScale = 1.0 + (uStage - 2.0) * 5.0;
    
    gl_PointSize = aSize * sizeScale * (80.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;
