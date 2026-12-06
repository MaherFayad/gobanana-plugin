Reference, load on demand: read with `gobanana-draft/static` when a `brand_identity` application is a package (box, carton, bag, can, bottle, jar, tin, pouch; `tokens.artboards` says "a package shown as a 3D still").

# Packages in quick 3D

A package is a real 3D object in code on its own 1920x1080 artboard, never a flat mockup, a generated picture or a stock one. Its faces are the brand's own: the mark, the named colours, the type pair and the brief's copy, in HTML, SVG or a canvas texture. The still is a 3/4 view, turned about 30 degrees, on the system's ground with a soft floor shadow.

## Box, carton, bag: CSS faces

Cut the faces from the dieline, fold them with `preserve-3d`, then turn the box. A bag is the same box, shallower, with a handle drawn on the top edge.

```html
<style>.f{position:absolute;backface-visibility:hidden}</style>
<div data-3d role="img" aria-label="<name> box" style="position:absolute;left:660px;top:200px;width:600px;height:680px;perspective:2400px">
<div style="--w:360px;--h:480px;--d:200px;position:absolute;inset:0;margin:auto;width:var(--w);height:var(--h);transform-style:preserve-3d;transform:rotateX(-14deg) rotateY(30deg)">
<div class="f" style="width:var(--w);height:var(--h);transform:translateZ(calc(var(--d)/2))">front</div>
<div class="f" style="width:var(--d);height:var(--h);left:calc((var(--w) - var(--d))/2);transform:rotateY(-90deg) translateZ(calc(var(--w)/2))">side</div>
<div class="f" style="width:var(--w);height:var(--d);top:calc((var(--h) - var(--d))/2);transform:rotateX(90deg) translateZ(calc(var(--h)/2))">top</div>
</div>
<div style="position:absolute;inset:auto 18% 2%;height:48px;background:radial-gradient(closest-side,rgb(0 0 0/.28),transparent)"></div>
</div>
```

The light is up and to the right, so the box turns to show its left side, the shadow side: shade it a step darker than the front and the top a half step lighter. Build the object's real shape: a carton's gable top, a bottle's cap, neck and shoulder.

## Can, bottle, jar, tin: three.js

A GLB the user supplies is their own asset: load it with `GLTFLoader` instead of building faces. Otherwise load `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js` (pinned, global `THREE`). Paint the label on a canvas after `await document.fonts.load('<weight> <px>px "<face>"')` for every face it uses (`document.fonts.ready` can resolve before a face is requested): `fillText`, or `drawImage` of your own SVG. Its aspect is the wrap, 2πr by h: 2.42:1 for r 1 and h 2.6 (2048x846); a 2:1 canvas stretches the type. Wrap it on a cylinder (a bottle: a `LatheGeometry` profile) with the seam at the back:

```js
const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(640,720);r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.outputEncoding=THREE.sRGBEncoding;
const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,640/720,.1,50);cam.position.set(0,1.3,6);cam.lookAt(0,0,0);
const tex=new THREE.CanvasTexture(label);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=r.capabilities.getMaxAnisotropy();
const lid=new THREE.MeshStandardMaterial({color:0xcccccc,metalness:.8,roughness:.3});
const can=new THREE.Mesh(new THREE.CylinderGeometry(1,1,2.6,96,1,false,Math.PI),[new THREE.MeshStandardMaterial({map:tex,roughness:.45}),lid,lid]);
can.rotation.y=-Math.PI/6;s.add(can,new THREE.HemisphereLight(0xffffff,0x666666,1.1));
const key=new THREE.DirectionalLight(0xffffff,.8);key.position.set(3,4,5);s.add(key);r.render(s,cam);
```

`thetaStart` `Math.PI` puts the label's centre facing the camera and its seam at the back. Put the canvas inside the `data-3d` box, with the same floor shadow under it. A blank shot (no WebGL in the headless browser): build it from CSS faces instead (24 narrow faces turned around a centre).

## One light across the set

The key light matches the set's one light source (playbook `gobanana-draft/craft-brand`, mockup realism): here up and to the right, `key.position.set(3,4,5)`, and the CSS box's darker side and floor shadow agree with it. A 3D object is a part in the hero's layout, never a generated mockup.

## Checks and the Artifact

Before the still, shoot the object from the front, at 3/4 and from the back (the seam side), and look at all three for stretched type, a visible seam, faces in the wrong order, a missing part (gable top, cap) and a body off its brand colour (a white bottle the brief made green). gb-measure skips text inside `[data-3d]` and does not count its faces as overflow, so judge the faces yourself: the kit's 4.5:1 pairs only, the front face's copy 18px or more as shot, nothing past the frame. The board gets the still.

In the Artifact the still `<img>` with its alt is the first paint and the canvas is `aria-hidden`; no 3D loads on a coarse pointer, reduced motion or Save-Data. It may orbit: a drag past 6px turns it, a click without a drag does nothing, release eases to a stop, the tilt is clamped, the arrow keys turn it too, and Home or a Reset button returns to the 3/4 rest. It never moves on its own, pauses when offscreen or the tab is hidden, and shows the still on `webglcontextlost`.
