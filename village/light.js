// Sky, reflections and the picture itself: ambient occlusion by day, a soft bloom by night. Phones draw the scene directly.
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function createSky(scene, renderer) {
  const uniforms = { uTop: { value: new T.Color() }, uLow: { value: new T.Color() }, uSun: { value: new T.Color() }, uDir: { value: new T.Vector3(-0.42, 0.2, -1).normalize() }, uMoon: { value: 0 } };
  const material = new T.ShaderMaterial({ uniforms, side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uTop, uLow, uSun, uDir; uniform float uMoon; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); vec3 c = mix(uLow, uTop, smoothstep(-.13, .13, d.y)); float s = max(0., dot(d, uDir));
        c += uSun * (pow(s, 6.) * .16 + pow(s, 60.) * .22) * (1. - .55 * uMoon); float disc = smoothstep(.99925, .9995, s); c = mix(c, mix(vec3(1.25, 1.18, .95), vec3(1.1, 1.12, 1.05), uMoon), disc);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const dome = new T.Mesh(new T.SphereGeometry(100, 32, 24), material); dome.renderOrder = -10; dome.frustumCulled = false; dome.raycast = () => {}; dome.userData.flat = true; scene.add(dome);
  const pmrem = new T.PMREMGenerator(renderer), room = new T.Scene(), floor = new T.Mesh(new T.CircleGeometry(60, 24).rotateX(-Math.PI / 2).translate(0, -3, 0), new T.MeshBasicMaterial()), copy = new T.Mesh(dome.geometry, material); room.add(copy, floor); let env = null;
  return { dome, set({ top, low, sun, land, moon }) { uniforms.uTop.value.set(top); uniforms.uLow.value.set(low); uniforms.uSun.value.set(sun); uniforms.uMoon.value = moon ? 1 : 0; floor.material.color.set(land).multiplyScalar(0.7); env?.dispose(); env = pmrem.fromScene(room, 0.03, 0.1, 200); scene.environment = env.texture; } };
}

export function createPicture(renderer, scene, camera) {
  const composer = new EffectComposer(renderer, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })), ao = new GTAOPass(scene, camera, 4, 4), bloom = new UnrealBloomPass(new T.Vector2(4, 4), 0.3, 0.5, 0.95);
  ao.updateGtaoMaterial({ radius: 1.1, distanceExponent: 1.4, thickness: 1.4, distanceFallOff: 0.8, scale: 1.45, samples: 16 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 }); ao.blendIntensity = 1;
  // Light beams, smoke and the sky must not cast occlusion.
  const hidden = []; ao._overrideVisibility = () => { hidden.length = 0; scene.traverse(o => { if (o.visible && (o.isPoints || o.isLine || o.userData.flat || o.material?.transparent)) { o.visible = false; hidden.push(o); } }); }; ao._restoreVisibility = () => hidden.forEach(o => o.visible = true);
  const size = ao.setSize.bind(ao); let ratio = 1; ao.setSize = (w, h) => size(Math.round(w / ratio), Math.round(h / ratio));
  composer.addPass(new RenderPass(scene, camera)); composer.addPass(ao); composer.addPass(bloom); composer.addPass(new OutputPass());
  // A last touch of contrast and colour, and slightly darker corners
  composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; c = mix(c, c * c * (3. - 2. * c), .16); float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.06); c *= mix(vec3(.93, .97, 1.08), vec3(1.035, 1.01, .965), smoothstep(.12, .7, l)); vec2 d = vUv - .5; c *= 1. - .2 * smoothstep(.12, .62, dot(d, d) * 1.5); gl_FragColor = vec4(c, 1.); }' }));
  return { reach: k => ao.updateGtaoMaterial({ radius: 1.1 * k, thickness: 1.4 * k }), night(k) { bloom.enabled = k > 0.01; bloom.strength = 0.3 * k; }, size(w, h, r) { ratio = r; composer.setPixelRatio(r); composer.setSize(w, h); }, render: () => composer.render() };
}
