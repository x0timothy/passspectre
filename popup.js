let currentPassword = "";

function generateAndDisplay() {
  chrome.storage.local.get("config", (result) => {
    const cfg = result.config || {
      length: 20, upper: true, lower: true, digits: true, symbols: true
    };

  
    const chars = [];
    if (cfg.upper) chars.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    if (cfg.lower) chars.push("abcdefghijklmnopqrstuvwxyz");
    if (cfg.digits) chars.push("0123456789");
    if (cfg.symbols) chars.push("!@#$%^&*()_+-=[]{}|;:,.<>?");

    let all = chars.join("");
    let pass = "";

    chars.forEach(set => pass += set[Math.floor(Math.random() * set.length)]);

    for (let i = pass.length; i < cfg.length; i++) {
      pass += all[Math.floor(Math.random() * all.length)];
    }

  
    pass = pass.split('').sort(() => Math.random() - 0.5).join('');
    
    currentPassword = pass;
    document.getElementById("passwordDisplay").textContent = pass;
    
    const strength = Math.min(100, (cfg.length / 64) * 100);
    const fill = document.getElementById("strengthFill");
    fill.style.width = strength + "%";
    fill.style.background = strength > 80 ? "#00cc88" : strength > 50 ? "#ffaa00" : "#ff4466";
   
  });
}

document.getElementById("generateBtn").addEventListener("click", generateAndDisplay);
document.getElementById("copyBtn").addEventListener("click", () => {
  if (currentPassword) {
    navigator.clipboard.writeText(currentPassword).then(() => {
      const orig = document.getElementById("copyBtn").textContent;
      document.getElementById("copyBtn").textContent = "Copied!";
      setTimeout(() => document.getElementById("copyBtn").textContent = orig, 1500);
    });
  }
});


function saveConfig() {
  const config = {
    length: parseInt(document.getElementById("length").value),
    upper: document.getElementById("upper").checked,
    lower: document.getElementById("lower").checked,
    digits: document.getElementById("digits").checked,
    symbols: document.getElementById("symbols").checked
  };
  chrome.storage.local.set({ config });
  const strength = Math.min(100, (config.length / 64) * 100);
  const fill = document.getElementById("strengthFill");
  fill.style.width = strength + "%";
  fill.style.background = strength > 80 ? "#00cc88" : strength > 50 ? "#ffaa00" : "#ff4466";
  generateAndDisplay();
}


document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.local.get("config", (result) => {
    const cfg = result.config || { length: 20, upper:true, lower:true, digits:true, symbols:true };
    
    document.getElementById("length").value = cfg.length;
    document.getElementById("lengthValue").textContent = cfg.length;
    document.getElementById("upper").checked = cfg.upper;
    document.getElementById("lower").checked = cfg.lower;
    document.getElementById("digits").checked = cfg.digits;
    document.getElementById("symbols").checked = cfg.symbols;

    const strength = Math.min(100, (cfg.length / 64) * 100);
    const fill = document.getElementById("strengthFill");
    fill.style.width = strength + "%";
    fill.style.background = strength > 80 ? "#00cc88" : strength > 50 ? "#ffaa00" : "#ff4466";

    generateAndDisplay();
  });

  document.getElementById("length").addEventListener("input", (e) => {
    document.getElementById("lengthValue").textContent = e.target.value;
    saveConfig();
  });

  ["upper","lower","digits","symbols"].forEach(id => {
    document.getElementById(id).addEventListener("change", saveConfig);
  });
});