// Mistik 4-Digit Generator (berdasarkan pola analisis)
// Pola: shio, zodiak, numerologi, jam (siang/sore vs malam/tengah malam), tanggal
(() => {
  const $ = (sel) => document.querySelector(sel);
  const storageKey = "mistik4_results_v1";

  // Zodiac ranges (Western)
  function getZodiac(date) {
    const d = date.getDate();
    const m = date.getMonth() + 1;
    const ranges = [
      ["Capricorn", [12,22], [1,19]],
      ["Aquarius",  [1,20], [2,18]],
      ["Pisces",    [2,19], [3,20]],
      ["Aries",     [3,21], [4,19]],
      ["Taurus",    [4,20], [5,20]],
      ["Gemini",    [5,21], [6,20]],
      ["Cancer",    [6,21], [7,22]],
      ["Leo",       [7,23], [8,22]],
      ["Virgo",     [8,23], [9,22]],
      ["Libra",     [9,23], [10,22]],
      ["Scorpio",   [10,23], [11,21]],
      ["Sagittarius",[11,22],[12,21]],
    ];
    for (const [name, start, end] of ranges) {
      const afterStart = (m > start[0]) || (m === start[0] && d >= start[1]);
      const beforeEnd  = (m < end[0]) || (m === end[0] && d <= end[1]);
      if (start[0] <= end[0]) {
        if (afterStart && beforeEnd) return name;
      } else {
        if (afterStart || beforeEnd) return name; // Capricorn crosses year end
      }
    }
    return "Unknown";
  }

  const zodiacDigits = {
    "Aries":[1,9],
    "Taurus":[2,8],
    "Gemini":[3,5],
    "Cancer":[2,7],
    "Leo":[1,4,9],
    "Virgo":[2,5,8],
    "Libra":[3,6,9],
    "Scorpio":[1,3,8],
    "Sagittarius":[3,7,9],
    "Capricorn":[4,8],
    "Aquarius":[1,7,8],
    "Pisces":[2,6,9],
    "Unknown":[0,1,2]
  };

  // Shio by year (2020 = Tikus)
  const shioList = ["Tikus","Kerbau","Macan","Kelinci","Naga","Ular","Kuda","Kambing","Monyet","Ayam","Anjing","Babi"];
  function getShio(year) {
    const idx = (year - 2020) % 12;
    return shioList[(idx+12)%12];
  }
  const shioDigits = {
    "Tikus":[2,4,7],
    "Kerbau":[0,1,4],
    "Macan":[1,3,7],
    "Kelinci":[2,3,8],
    "Naga":[0,8,9],
    "Ular":[5,6,9],
    "Kuda":[1,5,7],
    "Kambing":[2,6,8],
    "Monyet":[3,5,9],
    "Ayam":[0,4,9],
    "Anjing":[3,6,7],
    "Babi":[2,5,8]
  };

  // Numerology digit root
  function digitRoot(y,m,d){
    const s = `${y}${String(m).padStart(2,"0")}${String(d).padStart(2,"0")}`.split("").reduce((a,b)=>a+(+b),0);
    const root = (n)=> n>9 ? root(String(n).split("").reduce((a,b)=>a+(+b),0)) : n;
    return root(s);
  }

  function pickWeighted(items, weights) {
    const total = weights.reduce((a,b)=>a+b,0);
    let r = Math.random()*total;
    for (let i=0;i<items.length;i++){
      if (r < weights[i]) return items[i];
      r -= weights[i];
    }
    return items[items.length-1];
  }

  function getMode(now){
    const h = now.getHours();
    if (h >= 13 && h < 17) return "Siang (13:00–16:59)";
    if (h >= 17 && h < 24) return "Malam (17:00–23:59)";
    return "Tengah Malam (00:00–02:59)";
  }

  function generateFourDigits(now = new Date()){
    const y = now.getFullYear(), m = now.getMonth()+1, d = now.getDate();
    const mode = getMode(now);
    const zod = getZodiac(now);
    const zDigits = zodiacDigits[zod] || [1,2,3];
    const shio = getShio(y);
    const sDigits = shioDigits[shio] || [5,6,9];
    const numRoot = digitRoot(y,m,d);

    // Base pool & weights
    let pool = Array.from({length:10}, (_,i)=>i);
    let weights = pool.map(v => 1);

    if (mode.startsWith("Siang")) {
      // Siang: kecil/genap; kadang triple
      for (let i=0;i<10;i++){
        if (i<=4) weights[i]+=1.4;
        if (i%2===0) weights[i]+=1.2;
      }
      for (const v of sDigits) weights[v]+=0.8;
      for (const v of zDigits) weights[v]+=0.6;
      weights[numRoot]+=0.8;
    } else if (mode.startsWith("Malam")) {
      // Malam: besar/ganjil; sering double; digit pertama cenderung tinggi
      for (let i=0;i<10;i++){
        if (i>=5) weights[i]+=1.3;
        if (i%2===1) weights[i]+=1.1;
      }
      for (const v of sDigits) weights[v]+=1.2;
      for (const v of zDigits) weights[v]+=1.0;
      weights[numRoot]+=0.8;
    } else {
      // Tengah malam: ekstrem 0/9 & pengulangan
      weights[0]+=1.5; weights[9]+=1.5;
      for (const v of sDigits) weights[v]+=1.0;
      for (const v of zDigits) weights[v]+=0.8;
      weights[numRoot]+=0.7;
    }

    // Draw 4 digits
    let digits = [];
    for (let i=0;i<4;i++){
      digits.push(pickWeighted(pool, weights));
    }

    // Constraints: include numRoot and shio digit at least once
    if (!digits.includes(numRoot)){
      const pos = Math.floor(Math.random()*4);
      digits[pos] = numRoot;
    }
    if (!digits.some(v => sDigits.includes(v))){
      const pos = Math.floor(Math.random()*4);
      digits[pos] = pickWeighted(sDigits, [1,1,1]);
    }

    // Repetition patterns
    if (mode.startsWith("Malam") && Math.random()<0.35){
      const rep = pickWeighted([5,6,7,8,9], [1,1,1,1,1]);
      const idxs = [0,1,2,3].sort(()=>Math.random()-0.5).slice(0,2);
      for (const idx of idxs) digits[idx] = rep;
    }
    if (mode.startsWith("Siang") && Math.random()<0.12){
      const rep = pickWeighted([0,2,4,6,8], [2,2,2,1,1]);
      const idxs = [0,1,2,3].sort(()=>Math.random()-0.5).slice(0,3);
      for (const idx of idxs) digits[idx] = rep;
    }
    if (mode.startsWith("Tengah") && Math.random()<0.25){
      const rep = Math.random()<0.5 ? 0 : 9;
      const idxs = [0,1,2,3].sort(()=>Math.random()-0.5).slice(0,3);
      for (const idx of idxs) digits[idx] = rep;
    }

    if (mode.startsWith("Malam") && digits[0] < 5 && Math.random()<0.7){
      digits[0] = pickWeighted([5,6,7,8,9], [1,1,1,1,1]);
    }

    const value = digits.join("");
    return { value, mode, zod, shio, numRoot };
  }

  // Storage
  function loadResults(){
    try{
      return JSON.parse(localStorage.getItem(storageKey) || "[]");
    }catch(e){ return []; }
  }
  function saveResults(arr){
    localStorage.setItem(storageKey, JSON.stringify(arr));
  }

  function addResultRow(data, now){
    const tbody = $("#resultTable tbody");
    const tr = document.createElement("tr");
    const locale = navigator.language || "id-ID";
    tr.innerHTML = `
      <td></td>
      <td>${now.toLocaleTimeString(locale)}</td>
      <td>${now.toLocaleDateString(locale)}</td>
      <td><span class="tag">${data.mode}</span></td>
      <td>${data.zod}</td>
      <td>${data.shio}</td>
      <td>${data.numRoot}</td>
      <td style="font-weight:800;letter-spacing:1px;color:var(--accent)">${data.value}</td>
    `;
    tbody.prepend(tr);
    [...tbody.querySelectorAll("tr")].forEach((row, i)=> row.firstElementChild.textContent = String(i+1));
  }

  function renderAll(){
    const tbody = $("#resultTable tbody");
    tbody.innerHTML = "";
    const arr = loadResults();
    [...arr].reverse().forEach(rec=>{
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td></td>
        <td>${rec.time}</td>
        <td>${rec.date}</td>
        <td><span class="tag">${rec.mode}</span></td>
        <td>${rec.zod}</td>
        <td>${rec.shio}</td>
        <td>${rec.numRoot}</td>
        <td style="font-weight:800;letter-spacing:1px;color:var(--accent)">${rec.value}</td>
      `;
      tbody.appendChild(tr);
    });
    [...tbody.querySelectorAll("tr")].forEach((row, i)=> row.firstElementChild.textContent = String(i+1));
    updateStats();
  }

  function updateStats(){
    const arr = loadResults();
    const digits = Array(10).fill(0);
    for (const r of arr){
      r.value.split("").forEach(d => digits[+d]++);
    }
    const total = digits.reduce((a,b)=>a+b,0);
    const stats = $("#stats");
    if (total === 0){ stats.innerHTML = ""; return; }
    stats.innerHTML = digits.map((c,i)=> `<span class="tag">Digit ${i}: ${c}</span>`).join("");
  }

  function autoGenerateOnce(){
    const now = new Date();
    const gen = generateFourDigits(now);
    const locale = navigator.language || "id-ID";
    const rec = {
      ts: now.getTime(),
      time: now.toLocaleTimeString(locale),
      date: now.toLocaleDateString(locale),
      mode: gen.mode,
      zod: gen.zod,
      shio: gen.shio,
      numRoot: gen.numRoot,
      value: gen.value
    };
    const arr = loadResults();
    arr.push(rec);
    saveResults(arr);
    addResultRow(rec, now);
    updateStats();
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    $("#year").textContent = new Date().getFullYear();
    renderAll();
    autoGenerateOnce();
    $("#btnClear").addEventListener("click", ()=>{
      if (confirm("Hapus semua hasil di perangkat ini?")){
        localStorage.removeItem(storageKey);
        renderAll();
      }
    });
    $("#btnGenerate").addEventListener("click", ()=>{
      autoGenerateOnce();
    });
  });
})();
