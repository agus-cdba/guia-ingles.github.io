// script.js - Speech synthesis + simple reveal on scroll
document.addEventListener('DOMContentLoaded', function() {
  // Intersection observer for fade-in
  const observer = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12});

  document.querySelectorAll('.fade-in').forEach(el=>observer.observe(el));

  // Ensure voices list is loaded
  window.speechSynthesis.onvoiceschanged = () => {
    window.voices = window.speechSynthesis.getVoices();
  };
  window.voices = window.speechSynthesis.getVoices();
});

function speak(text, lang='en-US') {
  if(!('speechSynthesis' in window)) {
    alert('Your browser does not support Speech Synthesis API.');
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  // Try to select a matching voice
  const voices = window.voices || window.speechSynthesis.getVoices();
  let selected = voices.find(v=>v.lang && v.lang.startsWith(lang.split('-')[0]));
  if(!selected && voices.length) selected = voices[0];
  if(selected) utter.voice = selected;
  utter.rate = 0.95;
  utter.pitch = 1;
  window.speechSynthesis.speak(utter);
}

function speakExample(enText, esText, which) {
  // sanitize - simple
  const en = enText;
  const es = esText;
  if(which === 'en') speak(en, 'en-US');
  else if(which === 'es') speak(es, 'es-ES');
}

// Optional: provide keyboard shortcuts: press E to read first example EN
document.addEventListener('keydown', (e)=>{
  if(e.key.toLowerCase()==='e') {
    const first = document.querySelector('.example-text');
    if(first) speak(first.textContent, 'en-US');
  }
});
document.getElementById("check-translate")?.addEventListener("click", ()=>{
  let items = document.querySelectorAll("#translate-list li");
  let score=0;
  items.forEach((li,i)=>{
    const ans = li.dataset.answer?.trim().toLowerCase();
    const inp = li.querySelector("input")?.value.trim().toLowerCase();
    if(ans===inp) score++;
  });
  document.getElementById("translate-feedback").textContent="Puntaje: "+score+"/"+items.length;
});

document.getElementById("show-answers")?.addEventListener("click", ()=>{
  let items = document.querySelectorAll("#translate-list li");
  items.forEach(li=>{
    const ans = li.dataset.answer;
    li.querySelector("input").value = ans;
  });
});



// PRACTICE/EXAM CHECKER (automatic)
(function(){
  // helper: normalize strings (remove punctuation, extra spaces)
  function norm(s){
    if(!s) return "";
    return s.toString().toLowerCase().replace(/[.,!?;"]/g,'').replace(/\s+/g,' ').trim();
  }

  // Correct answers (from user)
  const correct = {
    pr1: "she goes to school every day",
    pr2: "did you see the movie" // interpreted as the past question form
  };

  document.getElementById("check-practice")?.addEventListener("click", function(){
    const i1 = document.getElementById("pr1")?.value || "";
    const i2 = document.getElementById("pr2")?.value || "";
    const n1 = norm(i1);
    const n2 = norm(i2);
    let score = 0;
    if(n1 === norm(correct.pr1)) score++;
    if(n2 === norm(correct.pr2)) score++;
    // show per-question feedback plus total
    const fb = document.getElementById("practice-feedback");
    fb.innerHTML = "";
    const li = document.createElement("div");
    li.innerHTML = "<div><strong>Pregunta 1:</strong> " + (n1 === norm(correct.pr1) ? "✔ Correcto" : "✖ Incorrecto. Resp correcta: " + correct.pr1) + "</div>" +
                   "<div><strong>Pregunta 2:</strong> " + (n2 === norm(correct.pr2) ? "✔ Correcto" : "✖ Incorrecto. Resp correcta: " + correct.pr2) + "</div>" +
                   "<div class='mt-2'><strong>Puntaje:</strong> " + score + "/2</div>";
    fb.appendChild(li);
  });

  document.getElementById("show-practice-answers")?.addEventListener("click", function(){
    // Fill inputs with correct answers
    if(document.getElementById("pr1")) document.getElementById("pr1").value = correct.pr1;
    if(document.getElementById("pr2")) document.getElementById("pr2").value = correct.pr2;
  });
})();
