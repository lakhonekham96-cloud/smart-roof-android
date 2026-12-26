(function(root){
'use strict';
// Nominal geometry copied from the model, not verified supporting members.
// Only the ordinary rectangular symmetric gable models match this template.
function derive(shape,metrics){
 if(!['gable','modern_gable'].includes(shape)||!metrics)return null;
 const span=Number(metrics.houseZ),depth=Number(metrics.houseX),pitch=Number(metrics.thetaDeg);
 if(!Number.isFinite(span)||span<.1||span>50||!Number.isFinite(depth)||depth<.1||depth>100||!Number.isFinite(pitch)||pitch<3||pitch>45)return null;
 const rise=span/2*Math.tan(pitch*Math.PI/180);
 if(rise<.05||rise>20)return null;
 // Schematic spacing for drawings ONLY; no load or support calculation.
 return {span,rise,depth,frames:Math.ceil(depth/3)+1,panels:2,pattern:'inward'};
}
root.SmartRoofTrussAuto={derive};if(typeof module!=='undefined')module.exports={derive};
})(globalThis);
