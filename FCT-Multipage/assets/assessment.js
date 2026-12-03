
    // Lead-capture integration:
    // Set this to your Zoho CRM / form provider HTTPS endpoint before production.
    // The endpoint should accept JSON via POST and handle consent, validation and spam protection.
    const LEAD_WEBHOOK_URL = "";
    const calendarUrl = "https://tidycal.com/fridrick-cyber-tech/discovery-call";
    const answers = Array(6).fill(null);
    let current = 0;
    const questions = [...document.querySelectorAll(".question")];
    const next = document.getElementById("nextBtn");
    const prev = document.getElementById("prevBtn");
    const bar = document.getElementById("progressBar");
    const label = document.getElementById("stepLabel");
    const pct = document.getElementById("progressPct");

    function renderQuestion(){
      questions.forEach((q,i)=>q.classList.toggle("active",i===current));
      label.textContent=`Question ${current+1} of ${questions.length}`;
      const p=Math.round(((current+1)/questions.length)*100);
      pct.textContent=p+"%";bar.style.width=p+"%";
      prev.disabled=current===0;
      next.disabled=answers[current]===null;
      next.textContent=current===questions.length-1?"View my profile →":"Next question →";
    }
    questions.forEach((q,i)=>q.querySelectorAll(".answer").forEach(btn=>{
      btn.addEventListener("click",()=>{
        answers[i]=Number(btn.dataset.v);
        q.querySelectorAll(".answer").forEach(b=>b.classList.toggle("selected",b===btn));
        next.disabled=false;
      });
    }));
    next.addEventListener("click",()=>{
      if(answers[current]===null)return;
      if(current<questions.length-1){current++;renderQuestion();return;}
      showResult();
    });
    prev.addEventListener("click",()=>{if(current>0){current--;renderQuestion();}});
    function showResult(){
      const total=answers.reduce((a,b)=>a+b,0);
      const score=Math.round((total/12)*100);
      let title,desc;
      if(score<40){title="Foundational visibility needs attention";desc="Your answers suggest that business context, ownership and executive reporting may be underdeveloped. Start by identifying critical services, priority scenarios and accountable owners.";}
      else if(score<75){title="Some foundations are in place; consistency is the opportunity";desc="Your answers suggest partial visibility, but some decision and evidence processes may be inconsistent. Focus on connecting priority risks to business impact and repeatable leadership reporting.";}
      else{title="A stronger executive foundation is indicated";desc="Your answers indicate more established risk visibility and ownership. The next step is to validate evidence, assumptions and whether reporting supports real investment and business decisions.";}
      document.getElementById("quiz").style.display="none";
      const result=document.getElementById("result");result.style.display="block";
      document.getElementById("scoreValue").textContent=score+"/100";
      document.getElementById("resultTitle").textContent=title;
      document.getElementById("resultDesc").textContent=desc;
      result.dataset.score=score;result.dataset.title=title;result.dataset.desc=desc;
      result.scrollIntoView({behavior:"smooth",block:"start"});
    }
    function buildBrief(){
      const r=document.getElementById("result");
      const fields=["name","workEmail","company","role","trigger","timeline","context"];
      const formData={};fields.forEach(id=>formData[id]=document.getElementById(id)?.value||"");
      return [
        "FRIDRICK CYBER TECH — Executive Cyber-Risk Readiness",
        "Indicative score: "+(r.dataset.score||"Not calculated")+"/100",
        "Profile: "+(r.dataset.title||""),
        "Interpretation: "+(r.dataset.desc||""),
        "Answers (0=No / 1=Partial / 2=Yes): "+answers.join(", "),
        "Name: "+formData.name,"Work email: "+formData.workEmail,"Company: "+formData.company,
        "Role: "+formData.role,"Trigger: "+formData.trigger,"Timeline: "+formData.timeline,
        "Context: "+formData.context,
        "Note: Self-assessment only; not an audit or measured security rating."
      ].join("\n");
    }
    document.getElementById("copyBrief").addEventListener("click",async()=>{
      try{await navigator.clipboard.writeText(buildBrief());document.getElementById("formMessage").style.display="block";document.getElementById("formMessage").textContent="Assessment brief copied. You can paste it into your enquiry or meeting notes.";}
      catch(e){document.getElementById("formMessage").style.display="block";document.getElementById("formMessage").textContent="Clipboard access is unavailable in this browser. Please select and copy your details manually.";}
    });
    document.getElementById("leadForm").addEventListener("submit",async e=>{
      e.preventDefault();
      if(!e.currentTarget.reportValidity())return;
      const payload={...Object.fromEntries(new FormData(e.currentTarget).entries()),assessmentScore:document.getElementById("result").dataset.score,assessmentProfile:document.getElementById("result").dataset.title,answers,submittedAt:new Date().toISOString(),source:"Board Scrutiny Readiness landing page"};
      const msg=document.getElementById("formMessage");msg.style.display="block";
      if(LEAD_WEBHOOK_URL){
        try{
          const response=await fetch(LEAD_WEBHOOK_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
          if(!response.ok)throw new Error("Submission failed");
          msg.textContent="Thank you. Your enquiry has been submitted. You can now book an executive discussion.";
        }catch(err){msg.textContent="We couldn't submit your enquiry. Please copy your assessment brief and contact FCT through the main website, or book a discussion below.";}
      }else{
        msg.textContent="Your assessment is ready, but online lead delivery has not yet been connected. Before publishing, connect this form to Zoho CRM or your approved lead-management endpoint. You can still book a discussion below.";
      }
      document.getElementById("calendarLink").style.display="inline-flex";
      document.getElementById("calendarLink").href=calendarUrl;
    });
    renderQuestion();
  