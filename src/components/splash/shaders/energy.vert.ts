
export const energyVertexShader = `
  uniform float uTime;
  uniform float uStage;
  attribute float aSize;
  attribute vec3 aTarget;
  varying vec3 vPosition;

  void main() {
    vPosition = position;
    vec3 pos = position;

    // Transition progress (0.0 to 1.0)
    float progress = clamp(uStage, 0.0, 1.0);
    pos = mix(position, aTarget, progress);

    // Subtle energy movement
    pos.x += sin(uTime * 2.0 + position.y * 2.0) * 0.04 * (1.0 - progress);
    pos.y += cos(uTime * 2.0 + position.x * 2.0) * 0.04 * (1.0 - progress);

    // Final dimension transition (Exit)
    if (uStage > 2.0) {
      float exitProgress = (uStage - 2.0) * 4.0;
      pos *= (1.0 + exitProgress);
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * (35.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;
