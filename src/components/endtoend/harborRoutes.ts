// Position and tangent for each through lane. The two banks converge at
// the west end, so turn both lanes away from the tank farm together.
export function harborCourse(x:number,eastbound:boolean,portrait:boolean) {
  if(portrait) {
    return eastbound ? {z:7.6,yaw:0} : {z:-7.4-.15*x,yaw:Math.PI+Math.atan(.15)};
  }
  const bend=Math.hypot(x,10);
  const slope=-.15*x/bend;
  const z=(eastbound?13.5:17)-.15*(bend-10);
  return {z,yaw:(eastbound?0:Math.PI)-Math.atan(slope)};
}
