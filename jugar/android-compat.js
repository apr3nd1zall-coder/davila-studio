/* Android WebViews predating Chromium 112. All game paths use a single radius. */
(function(){
 const proto=window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype
 if(proto && !proto.roundRect){
  Object.defineProperty(proto,'roundRect',{configurable:true,writable:true,value:function(x,y,w,h,r=0){
   const radius=Math.min(r,Math.abs(w)/2,Math.abs(h)/2)
   this.moveTo(x+radius,y)
   this.arcTo(x+w,y,x+w,y+h,radius)
   this.arcTo(x+w,y+h,x,y+h,radius)
   this.arcTo(x,y+h,x,y,radius)
   this.arcTo(x,y,x+w,y,radius)
   this.closePath()
  }})
 }
 if(!Object.hasOwn) Object.defineProperty(Object,'hasOwn',{configurable:true,writable:true,
  value:(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key)})
})()
