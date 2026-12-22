// Draft crop knowledge base based on Table 4 of the Phase-I project report.
// These are approximate rules for demonstration, not validated agronomic advice.
const crops = [
  {name:"Rice", emoji:"🌾", soils:["clay","alluvial"], seasons:["Kharif"], minRain:1000,maxRain:2000, water:"high", note:"Clay or alluvial soil and high rainfall / assured irrigation are listed in the report."},
  {name:"Wheat",emoji:"🌾",soils:["loamy","clay"],seasons:["Rabi"],minRain:500,maxRain:1000,water:"moderate",note:"A Rabi crop listed for loam or clay-loam soil with moderate irrigation."},
  {name:"Maize",emoji:"🌽",soils:["loamy","sandy"],seasons:["Kharif","Rabi"],minRain:500,maxRain:1000,water:"moderate",note:"Well-drained loam or sandy-loam soil and moderate water are listed as suitable."},
  {name:"Cotton",emoji:"☁️",soils:["black"],seasons:["Kharif"],minRain:500,maxRain:1000,water:"moderate",note:"Black soil and the Kharif season match the draft knowledge base."},
  {name:"Groundnut",emoji:"🥜",soils:["sandy","red"],seasons:["Kharif"],minRain:500,maxRain:1000,water:"low",note:"Sandy-loam or red soil with low-to-moderate water need is listed."},
  {name:"Bajra (pearl millet)",emoji:"🌿",soils:["sandy"],seasons:["Kharif"],minRain:300,maxRain:600,water:"low",note:"A low-water Kharif crop listed for sandy and light soils."},
  {name:"Chickpea (gram)",emoji:"🫘",soils:["loamy","sandy","black"],seasons:["Rabi"],minRain:400,maxRain:600,water:"low",note:"A Rabi pulse listed for loam, sandy-loam or black soil with low water need."},
  {name:"Sugarcane",emoji:"🎋",soils:["loamy","alluvial"],seasons:["Annual"],minRain:1000,maxRain:1500,water:"very high",note:"The draft table lists deep loam / alluvial soil and very high water need."}
];

const waterLevel = {none:0,limited:1,moderate:2,assured:3};
const waterNeed = {low:1,moderate:2,high:3,"very high":4};
const form = document.getElementById("cropForm");
const results = document.getElementById("results");
const resultCards = document.getElementById("resultCards");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const soil = document.getElementById("soil").value;
  const season = document.getElementById("season").value;
  const rainfall = Number(document.getElementById("rainfall").value);
  const water = document.getElementById("water").value;

  if (!soil || !season || !water || !Number.isFinite(rainfall) || rainfall < 0) {
    alert("Please complete all four farm details.");
    return;
  }

  const ranked = crops.map(crop => {
    let score = 0;
    const reasons = [];
    if (crop.soils.includes(soil)) { score += 35; reasons.push("soil match"); }
    if (crop.seasons.includes(season)) { score += 25; reasons.push("season match"); }
    const rainDistance = rainfall < crop.minRain ? crop.minRain-rainfall : rainfall > crop.maxRain ? rainfall-crop.maxRain : 0;
    if (rainDistance === 0) { score += 25; reasons.push("rainfall within draft range"); }
    else if (rainDistance <= 200) { score += 12; reasons.push("rainfall is near draft range"); }
    const available = waterLevel[water];
    const needed = waterNeed[crop.water];
    if (available >= needed) { score += 15; reasons.push("water availability match"); }
    else if (available === needed-1) { score += 7; reasons.push("water may be limiting"); }

    return {...crop, score, reasons};
  }).filter(crop => crop.score > 0).sort((a,b) => b.score-a.score).slice(0,3);

  resultCards.innerHTML = "";
  if (!ranked.length) {
    resultCards.innerHTML = '<div class="result-card"><h3>No close match found</h3><p>The draft knowledge base does not show a suitable match for these details. Try checking the inputs or consult a local agricultural expert.</p></div>';
  } else {
    ranked.forEach((crop,index) => {
      const card = document.createElement("article");
      card.className = "result-card";
      const score = Math.min(100, Math.round(crop.score));
      card.innerHTML = `
        <div class="rank">RECOMMENDATION 0${index+1}</div>
        <div class="crop-emoji">${crop.emoji}</div>
        <h3>${crop.name}</h3>
        <div class="score">${score}% suitability match*</div>
        <div class="meter"><span style="width:${score}%"></span></div>
        <p>${crop.note}</p>
        <div class="crop-meta">Matched: ${crop.reasons.join(" · ")}</div>`;
      resultCards.appendChild(card);
    });
  }
  results.hidden = false;
  results.scrollIntoView({behavior:"smooth",block:"start"});
});

form.addEventListener("reset", () => {
  results.hidden = true;
  resultCards.innerHTML = "";
});

// The displayed percentage is a simple rule-match score, not a trained-model probability.
