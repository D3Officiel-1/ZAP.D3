
export const energyVertexShader = `
  uniform float uTime;
  uniform float uStage; // 0: Origin, 1: Reveal, 2+: Final
  attribute float aSize;
  attribute vec3 aTarget;
  varying vec3 vPosition;

  void main() {
    vPosition = position;
    vec3 pos = position;

    // Orchestration du stage
    float progress = clamp(uStage, 0.0, 1.0);
    pos = mix(position, aTarget, progress);

    // Mouvement d'énergie (bruit subtil)
    pos.x += sin(uTime * 2.0 + position.y) * 0.05 * (1.0 - progress);
    pos.y += cos(uTime * 2.0 + position.x) * 0.05 * (1.0 - progress);

    // Effet d'expansion finale (Exit)
    if (uStage > 2.0) {
      float exitProgress = (uStage - 2.0) * 5.0;
      pos *= (1.0 + exitProgress);
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * (30.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;
