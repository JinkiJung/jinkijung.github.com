import test from 'node:test';
import assert from 'node:assert/strict';
import { harborCourse } from '../src/components/endtoend/harborRoutes.ts';

for (const portrait of [false,true]) {
  test(`harbor traffic clears the tank farm and both piers in ${portrait?'portrait':'landscape'}`,()=>{
    const limit=portrait?23:60;
    for(let i=-limit*20;i<=limit*20;i++){
      const x=i/20;
      for(const eastbound of [false,true]){
        const {z,yaw}=harborCourse(x,eastbound,portrait);
        // Bound the full hull including bow, stern and side fenders.
        const scale=eastbound?.62:.95;
        for(const longitudinal of [-2.7,3.05])for(const lateral of [-1.15,1.15]){
          const X=x+scale*(longitudinal*Math.cos(yaw)+lateral*Math.sin(yaw));
          const Z=z+scale*(lateral*Math.cos(yaw)-longitudinal*Math.sin(yaw));
          // Transform each corner into the local coordinates of the rotated banks.
          const bankZ=(Z-(portrait?39:34))*Math.cos(.19)-X*Math.sin(.19);
          assert.ok(bankZ < -10.5, `Tank farm at x=${x}`);
          const dz=Z+(portrait?25:14);
          const pierX=X*Math.cos(.16)-dz*Math.sin(.16);
          const pierZ=X*Math.sin(.16)+dz*Math.cos(.16);
          const edge=pierX >= -35 && pierX <= -23 ? 13 : pierX >= 17 && pierX <= 37 ? 12.4 : 2.54;
          assert.ok(pierZ>edge+.3,`Pier at x=${x}`);
        }
      }
    }
  });
}
