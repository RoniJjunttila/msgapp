// @ts-nocheck
import {
  Skia,
} from '@shopify/react-native-skia';

/* 
pixelShader  
waveShader  
vignetteShader  
edgeDetectShader  
chromaticAberrationShader  
radialBlurShader  
rainbowShader  
rippleShader  
sepiaShader  
invertShader  
grayscaleShader  
glitchShader  
scanlineShader  
swirlShader  
noiseDistortionShader  
posterizeShader  
halftoneShader  
*/

export const whiteShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  half4 main(float2 xy) {
    return half4(1.0, 1.0, 1.0, 0.1); 
  }`
);

export const purpleShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  half4 main(float2 xy) {
    half4 original = image.eval(xy);
    
    float red = 0.6;
    float green = 0.6;
    float blue = 0.6;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    return half4(tinted, original.a); 
  }`
);

export const redShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  half4 main(float2 xy) {
    half4 original = image.eval(xy);
    
    float red = 0.8;
    float green = 0.3;
    float blue = 0.3;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    return half4(tinted, original.a); 
  }`
);

export const greenShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  half4 main(float2 xy) {
    half4 original = image.eval(xy);
    
    float red = 0.3;
    float green = 0.8;
    float blue = 0.3;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    return half4(tinted, original.a); 
  }`
);

export const blueShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  half4 main(float2 xy) {
    half4 original = image.eval(xy);
    
    float red = 0.3;
    float green = 0.3;
    float blue = 1;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    return half4(tinted, original.a); 
  }`
);

export const cyanShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  half4 main(float2 xy) {
    half4 original = image.eval(xy);
    
    float red = 0.0;
    float green = 1.0;
    float blue = 1.0;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    return half4(tinted, original.a); 
  }`
);

export const yellowShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  half4 main(float2 xy) {
    half4 original = image.eval(xy);
    
    float red = 1;
    float green = 0.8;
    float blue = 0.2;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    return half4(tinted, original.a); 
  }`
);

export const purpleBlendShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  float random(float2 st) {
    return fract(sin(dot(st, float2(12.9898, 78.233))) * 43758.5453123);
  }

  float randomInRange(float2 st, float minVal, float maxVal) {
      return mix(minVal, maxVal, random(st));
  }

  half4 main(float2 xy) {
    half4 original = image.eval(xy);

    float blend = 0.1;
    float red = 0.6;
    float green = 0.6;
    float blue = 0.6;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    half3 blended = mix(original.rbg, tint, blend);

    return half4(blended, original.a);
  }`
);

export const yellowBlendShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  float random(float2 st) {
    return fract(sin(dot(st, float2(12.9898, 78.233))) * 43758.5453123);
  }

  float randomInRange(float2 st, float minVal, float maxVal) {
      return mix(minVal, maxVal, random(st));
  }

  half4 main(float2 xy) {
    half4 original = image.eval(xy);

    float blend = 0.1;
    float red = 1;
    float green = 0.8;
    float blue = 0.2;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    half3 blended = mix(original.rbg, tint, blend);

    return half4(blended, original.a);
  }`
);

export const cyanBlendShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  float random(float2 st) {
    return fract(sin(dot(st, float2(12.9898, 78.233))) * 43758.5453123);
  }

  float randomInRange(float2 st, float minVal, float maxVal) {
      return mix(minVal, maxVal, random(st));
  }

  half4 main(float2 xy) {
    half4 original = image.eval(xy);

    float blend = 0.1;
    float red = 0.0;
    float green = 1.0;
    float blue = 1.0;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    half3 blended = mix(original.rbg, tint, blend);

    return half4(blended, original.a);
  }`
);

export const lemonBlendShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  float random(float2 st) {
    return fract(sin(dot(st, float2(12.9898, 78.233))) * 43758.5453123);
  }

  float randomInRange(float2 st, float minVal, float maxVal) {
      return mix(minVal, maxVal, random(st));
  }

  half4 main(float2 xy) {
    half4 original = image.eval(xy);

    float blend = 0.1;
    float red = 1.0;
    float green = 1.0;
    float blue = 0.85;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    half3 blended = mix(original.rbg, tint, blend);

    return half4(blended, original.a);
  }`
);

export const lavenderBlendShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  float random(float2 st) {
    return fract(sin(dot(st, float2(12.9898, 78.233))) * 43758.5453123);
  }

  float randomInRange(float2 st, float minVal, float maxVal) {
      return mix(minVal, maxVal, random(st));
  }

  half4 main(float2 xy) {
    half4 original = image.eval(xy);

    float blend = 0.1;
    float red = 0.9;
    float green = 0.8;
    float blue = 1.0;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    half3 blended = mix(original.rbg, tint, blend);

    return half4(blended, original.a);
  }`
);

export const bluePinkBlendShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  float random(float2 st) {
    return fract(sin(dot(st, float2(12.9898, 78.233))) * 43758.5453123);
  }

  float randomInRange(float2 st, float minVal, float maxVal) {
      return mix(minVal, maxVal, random(st));
  }

  half4 main(float2 xy) {
    half4 original = image.eval(xy);

    float blend = 0.1;
    float red = 1.0;
    float green = 0.8;
    float blue = 0.9;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    half3 blended = mix(original.rbg, tint, blend);

    return half4(blended, original.a);
  }`
);

export const mintBlendShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  float random(float2 st) {
    return fract(sin(dot(st, float2(12.9898, 78.233))) * 43758.5453123);
  }

  float randomInRange(float2 st, float minVal, float maxVal) {
      return mix(minVal, maxVal, random(st));
  }

  half4 main(float2 xy) {
    half4 original = image.eval(xy);

    float blend = 0.1;
    float red = 0.8;
    float green = 1.0;
    float blue = 0.9;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    half3 blended = mix(original.rbg, tint, blend);

    return half4(blended, original.a);
  }`
);

export const greenBlendShader = Skia.RuntimeEffect.Make(`
  uniform vec2 u_resolution;
  uniform shader image;

  float random(float2 st) {
    return fract(sin(dot(st, float2(12.9898, 78.233))) * 43758.5453123);
  }

  float randomInRange(float2 st, float minVal, float maxVal) {
      return mix(minVal, maxVal, random(st));
  }

  half4 main(float2 xy) {
    half4 original = image.eval(xy);

    float blend = 0.1;
    float red = 0.0;
    float green = 0.8;
    float blue = 0.0;

    half3 tint = half3(red, green, blue);
    half3 tinted = original.rbg * tint;

    half3 blended = mix(original.rbg, tint, blend);

    return half4(blended, original.a);
  }`
);

export const pixelShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  float pixel_size = 0.005;
  vec2 uv = xy / u_resolution;
  vec2 pixelatedUV = floor(uv / pixel_size) * pixel_size;
  return image.eval(pixelatedUV * u_resolution);
}`);

export const waveShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;
half4 main(float2 xy) {
  float time = 0.1;
  float wave = sin(xy.y * 0.05 + time) * 5.0;
  return image.eval(xy + vec2(wave, 0.0));
}`);

export const vignetteShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;
half4 main(float2 xy) {
  vec2 uv = xy / u_resolution;
  float dist = distance(uv, vec2(0.5));
  float vignette = smoothstep(0.8, 0.5, dist);
  return image.eval(xy) * vignette;
}`);

export const edgeDetectShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  float2 texel = 5.0 / u_resolution;
  half4 tc = image.eval(xy);

  float3 Gx = -1.0 * image.eval(xy + texel * vec2(-1, -1)).rgb +
               1.0 * image.eval(xy + texel * vec2(1, -1)).rgb +
              -2.0 * image.eval(xy + texel * vec2(-1, 0)).rgb +
               2.0 * image.eval(xy + texel * vec2(1, 0)).rgb +
              -1.0 * image.eval(xy + texel * vec2(-1, 1)).rgb +
               1.0 * image.eval(xy + texel * vec2(1, 1)).rgb;

  float3 Gy = -1.0 * image.eval(xy + texel * vec2(-1, -1)).rgb +
              -2.0 * image.eval(xy + texel * vec2(0, -1)).rgb +
              -1.0 * image.eval(xy + texel * vec2(1, -1)).rgb +
               1.0 * image.eval(xy + texel * vec2(-1, 1)).rgb +
               2.0 * image.eval(xy + texel * vec2(0, 1)).rgb +
               1.0 * image.eval(xy + texel * vec2(1, 1)).rgb;

  float edge = length(Gx + Gy) * 5.0;
  edge = clamp(edge, 0.0, 1.0);
  return half4(vec3(edge), 1);
}`);

export const chromaticAberrationShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  vec2 offset = vec2(2.0, 0.0);
  float2 uv = xy;

  float r = image.eval(uv - offset).r;
  float g = image.eval(uv).g;
  float b = image.eval(uv + offset).b;

  return half4(r, g, b, 1.0);
}`);

export const radialBlurShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  vec2 center = u_resolution * 0.5;
  vec2 dir = (xy - center) * 0.01;
  half4 color = half4(0);
  for (int i = 0; i < 10; i++) {
    color += image.eval(xy - dir * float(i));
  }
  return color / 10.0;
}`);

export const rainbowShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  vec2 uv = xy / u_resolution;
  float hue = uv.x;
  float angle = hue * 6.28318;
  vec3 colorShift = vec3(cos(angle), sin(angle), cos(angle + 2.57));
  return half4(colorShift * image.eval(xy).rgb, 1.0);
}`);

export const rippleShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  float time = 0.1;
  vec2 center = u_resolution * 0.5;
  float2 dir = xy - center;
  float dist = length(dir);
  float ripple = sin(dist * 0.1 - time * 4.0) * 5.0;
  return image.eval(xy + normalize(dir) * ripple);
}`);

export const sepiaShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;
half4 main(float2 xy) {
  half4 color = image.eval(xy);
  if (color.a == 0.0) {
    return half4(0.0);
  }
  float r = dot(color.rgb, vec3(0.393, 0.769, 0.189));
  float g = dot(color.rgb, vec3(0.349, 0.686, 0.168));
  float b = dot(color.rgb, vec3(0.272, 0.534, 0.131));
  return half4(clamp(vec3(r, g, b), 0.0, 1.0), color.a);
}`);

export const invertShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;
half4 main(float2 xy) {
  half4 color = image.eval(xy);
  return half4(1.0 - color.rgb, color.a);
}`);

export const grayscaleShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;
half4 main(float2 xy) {
  half4 color = image.eval(xy);
  float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
  return half4(vec3(gray), color.a);
}`);

export const glitchShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  float time = 0.01;
  float yOffset = floor(mod(xy.y + time * 50.0, 10.0)) * 2.0;
  float xShift = sin(xy.y * 0.05 + time * 3.0) * 5.0;
  return image.eval(xy + vec2(xShift + yOffset, 0.0));
}`);

export const scanlineShader = Skia.RuntimeEffect.Make(`
uniform shader image;
uniform vec2 u_resolution;

half4 main(float2 xy) {
  float time = 1.0;
  float intensity = 1.0;
  half4 color = image.eval(xy);
  float line = sin(xy.y * 10.0 + time * 5.0) * 0.5 + 0.5;
  return color * mix(1.0, line, intensity);
}`);

export const swirlShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  float strength = 0.8;
  vec2 center = u_resolution * 0.5;
  vec2 coord = xy - center;
  float dist = length(coord);
  float angle = atan(coord.y, coord.x) + dist * 0.01 * strength;
  vec2 newCoord = vec2(cos(angle), sin(angle)) * dist + center;
  return image.eval(newCoord);
}`);

export const noiseDistortionShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

float noise(float2 p) {
  return fract(sin(dot(p, float2(12.9898, 78.233))) * 43758.5453);
}

half4 main(float2 xy) {
  float time = 1;
  float n = noise(xy * 0.05 + time);
  float offset = (n - 0.5) * 5.0;
  return image.eval(xy + vec2(offset, offset));
}`);

export const posterizeShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution; 
uniform shader image;

half4 main(float2 xy) {
  float levels = 4.0;
  half4 color = image.eval(xy);
  if (color.a == 0.0) {
    return half4(0.0);
  }
  color.rgb = floor(color.rgb * float(levels)) / float(levels);
  return color;
}`);

export const halftoneShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  float dotSpacing = 4.0;
  float2 grid = floor(xy / dotSpacing) * dotSpacing;

  half4 color = image.eval(grid);
  float brightness = dot(color.rgb, vec3(0.299, 0.587, 0.114));
  float radius = brightness * dotSpacing * 0.5;

  float2 localCoord = mod(xy, dotSpacing);
  float dist = distance(localCoord, float2(dotSpacing / 2.0));
  float dotColor = dist < radius ? 0.0 : 1.0;

  return half4(vec3(dotColor), 1.0);
}`);

export const groovyShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  vec2 uv = xy / u_resolution;
  float x = uv.x * 10.0 + 1.0 * 0.5;
  float y = uv.y * 10.0 + 1.0 * 0.3;

  float v = sin(x) + sin(y) + sin(x + y) + sin(sqrt(x*x + y*y + 1.0) + 1.0);
  v = v / 4.0;

  vec3 color = vec3(0.5 + 0.5 * cos(6.2831 * v + vec3(0.0, 2.0, 4.0)));
  return half4(color, 1.0);
}`);

export const lensShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  float strength = 0.05;
  vec2 uv = (xy / u_resolution) * 2.0 - 1.0;
  uv.x *= u_resolution.x / u_resolution.y;
  
  float r = length(uv);
  if (r > 1.0) {
    return half4(0.0); 
  }

  float theta = atan(uv.y, uv.x);
  float radius = pow(r, 2 - strength);
  
  vec2 distorted = radius * vec2(cos(theta), sin(theta));
  distorted.x /= u_resolution.x / u_resolution.y;
  vec2 newUV = (distorted + 1.0) * 0.5 * u_resolution;
  
  return image.eval(newUV);
}`);


//testaamatta

export const watercolorShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  float time = 1.0;
  float blurSize = 2.5;
  vec2 offset = vec2(sin(xy.y * 0.01 + time) * 0.5, cos(xy.x * 0.01 + time) * 0.5);

  half4 base = image.eval(xy);
  half4 blur1 = image.eval(xy + offset * blurSize);
  half4 blur2 = image.eval(xy - offset * blurSize);

  half4 mixed = (base + blur1 + blur2) / 3.0;

  float desaturate = 0.3;
  float gray = dot(mixed.rgb, vec3(0.3, 0.59, 0.11));
  vec3 watercolor = mix(mixed.rgb, vec3(gray), desaturate);

  return half4(watercolor, 1.0);
}`);

export const vintageShader = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform shader image;

half4 main(float2 xy) {
  half4 color = image.eval(xy);

  // Desaturate
  float gray = dot(color.rgb, vec3(0.3, 0.59, 0.11));
  color.rgb = mix(vec3(gray), color.rgb, 0.6);

  // Add warm vintage tone
  color.r += 0.05;
  color.g += 0.02;
  color.b -= 0.03;

  // Fade blacks
  color.rgb = mix(vec3(0.2), color.rgb, 0.9);

  // Add slight vignette
  vec2 uv = xy / u_resolution;
  vec2 pos = uv - 0.5;
  float vignette = smoothstep(0.7, 0.0, length(pos));
  color.rgb *= vignette;

  return half4(color.rgb, 1.0);
}`);