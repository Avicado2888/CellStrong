const warm=[{name:"Jumping jacks",desc:"Move lightly and keep a comfortable rhythm.",sec:45},{name:"Arm circles",desc:"Small controlled circles, then reverse direction.",sec:30},{name:"High knees",desc:"March or jog in place at an easy pace.",sec:30},{name:"Easy squats",desc:"Practice a comfortable squat range.",sec:15}];
const moves=[
{name:"Push-ups",desc:"Keep your body in one line. Use an easier knee variation if needed.",sec:40},
{name:"Bodyweight squats",desc:"Keep your heels down and move with control.",sec:40},
{name:"Forearm plank",desc:"Brace gently and keep your hips level. Knees down is fine.",sec:40},
{name:"Pike push-ups",desc:"Hips high; bend elbows gently. Substitute shoulder taps if uncomfortable.",sec:40},
{name:"Reverse lunges",desc:"Step back carefully, alternate legs, and use a smaller range if needed.",sec:40}
];
const rest={name:"Rest / transition",desc:"Breathe, relax your shoulders, and get ready for the next movement.",sec:15};
const finish=[{name:"Mountain climbers",desc:"Move steadily, or slow it down to a standing march.",sec:30},{name:"Rest",desc:"Recover and breathe.",sec:15},{name:"Mountain climbers",desc:"One last comfortable round.",sec:30},{name:"Rest",desc:"Recover.",sec:15},{name:"Easy march",desc:"Slow your breathing and bring your heart rate down.",sec:30}];
const cooldown=[{name:"Cool down",desc:"Walk slowly in place and breathe comfortably.",sec:60},{name:"Gentle mobility",desc:"Loosen your shoulders and legs with easy, comfortable movements.",sec:50}];
const round1=moves.flatMap(m=>[m,rest]);
const round2=moves.flatMap(m=>[m,rest]);
let steps=[...warm,...round1,...round2,...finish,...cooldown];
const total=steps.reduce((a,b)=>a+b.sec,0);
function speakStep(){if(!voiceOn||!window.speechSynthesis)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(`${steps[idx].name}. ${steps[idx].desc}`);u.rate=.92;window.speechSynthesis.speak(u)}
let idx=0,remaining=steps[0].sec,elapsed=0,interval=null,running=false,voiceOn=true;
const $=id=>document.getElementById(id);
function render(){let s=steps[idx];$("phase").textContent=running?"IN SESSION":(idx===0?"READY WHEN YOU ARE":"PAUSED");$("round").textContent=idx<4?"WARM-UP":idx<14?"ROUND 1":idx<24?"ROUND 2":idx<29?"FINISHER":"COOL-DOWN";$("number").textContent=String(idx+1).padStart(2,"0");$("exercise").textContent=s.name;$("instruction").textContent=s.desc;$("timer").textContent=`${String(Math.floor(remaining/60)).padStart(2,"0")}:${String(remaining%60).padStart(2,"0")}`;$("bar").style.width=`${Math.min(100,elapsed/total*100)}%`;$("start").textContent=idx===0&&elapsed===0?"Start workout →":"Resume workout →";$("pause").disabled=!running;$("next").disabled=!running}
function advance(){if(idx<steps.length-1){idx++;remaining=steps[idx].sec;render();speakStep()}else{clearInterval(interval);interval=null;running=false;$("phase").textContent="SESSION COMPLETE";$("exercise").textContent="Well done."; $("instruction").textContent="Cool down, breathe, and recover. Consistency matters more than intensity.";$("timer").textContent="DONE";$("start").textContent="Restart workout →";$("pause").disabled=true;$("next").disabled=true;$("bar").style.width="100%"}}
function tick(){if(remaining>0){remaining--;elapsed++;render()}if(remaining<=0)advance()}
$("start").onclick=()=>{if(idx===steps.length-1&&remaining===0){idx=0;remaining=steps[0].sec;elapsed=0}if(!running){running=true;render();speakStep();interval=setInterval(tick,1000)}};
$("pause").onclick=()=>{running=false;clearInterval(interval);interval=null;render()};
$("next").onclick=()=>{if(running){idx<steps.length-1?advance():null}};
const plan=[...warm,...moves,...finish.slice(0,3)];
$("plan").innerHTML=plan.map((s,i)=>`<div class="plan-item"><span class="n">${String(i+1).padStart(2,"0")}</span><div><b>${s.name}</b><small>${s.desc}</small></div><span class="dur">${s.sec}s</span></div>`).join("");
render();
// PWA install prompt (supported browsers only)
let installEvent;$("install").onclick=async()=>{if(installEvent){installEvent.prompt();await installEvent.userChoice;installEvent=null;$("install").hidden=true}};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvent=e;$("install").hidden=false});
// Camera pose counter: rough push-up counter based on shoulder-to-elbow angle; local processing.
let cameraStream=null,pose=null,camRunning=false,stage="up",repCount=0,lastRep=0;
const video=$("video");
function angle(a,b,c){const rad=Math.atan2(c.y-b.y,c.x-b.x)-Math.atan2(a.y-b.y,a.x-b.x);let deg=Math.abs(rad*180/Math.PI);return deg>180?360-deg:deg}
$("camera").onclick=async()=>{
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw new Error("Camera access requires HTTPS and a supported browser.");
  cameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});video.srcObject=cameraStream;await video.play();video.style.display="block";$("camera").disabled=true;$("camstop").disabled=false;$("camstatus").textContent="Camera on. Position yourself side-on; the counter is experimental.";
  if(!window.Pose||!window.Camera)throw new Error("Pose tracking library did not load. Check your connection.");
  pose=new Pose({locateFile:(f)=>`https://cdn.jsdelivr.net/npm/@mediapipe/pose/${f}`});
  pose.setOptions({modelComplexity:0,smoothLandmarks:true,enableSegmentation:false,minDetectionConfidence:.55,minTrackingConfidence:.55});
  pose.onResults(r=>{if(!r.poseLandmarks)return;const p=r.poseLandmarks;const left=angle(p[11],p[13],p[15]),right=angle(p[12],p[14],p[16]);const a=(left+right)/2;const now=Date.now();if(a>155)stage="up";if(a<95&&stage==="up"&&now-lastRep>650){repCount++;$("reps").textContent=repCount;stage="down";lastRep=now}});
  camRunning=true;const cam=new Camera(video,{onFrame:async()=>{if(camRunning)await pose.send({image:video})},width:640,height:480});cam.start();
 }catch(e){$("camstatus").textContent=e.message||"Could not start camera.";if(cameraStream)cameraStream.getTracks().forEach(t=>t.stop());cameraStream=null;video.style.display="none";$("camera").disabled=false;$("camstop").disabled=true}
};
$("camstop").onclick=()=>{camRunning=false;if(cameraStream)cameraStream.getTracks().forEach(t=>t.stop());cameraStream=null;video.pause();video.srcObject=null;video.style.display="none";$("camera").disabled=false;$("camstop").disabled=true;$("camstatus").textContent="Camera is off."};

if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
