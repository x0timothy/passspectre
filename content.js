const DEFAULT_CONFIG = {
  length: 20,
  upper: true,
  lower: true,
  digits: true,
  symbols: true
};

let config = { ...DEFAULT_CONFIG };

function loadConfig() {
  chrome.storage.local.get("config", (result) => {
    config = result.config ? { ...DEFAULT_CONFIG, ...result.config } : DEFAULT_CONFIG;
  });
}

chrome.storage.onChanged.addListener((changes) => {
  if (changes.config) config = { ...DEFAULT_CONFIG, ...changes.config.newValue };
});

function secureRandomInt(max) {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] % max;
}

function generatePassword() {
  let chars = "";
  let guaranteed = "";

  if (config.upper) {
    chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    guaranteed += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[secureRandomInt(26)];
  }
  if (config.lower) {
    chars += "abcdefghijklmnopqrstuvwxyz";
    guaranteed += "abcdefghijklmnopqrstuvwxyz"[secureRandomInt(26)];
  }
  if (config.digits) {
    chars += "0123456789";
    guaranteed += "0123456789"[secureRandomInt(10)];
  }
  if (config.symbols) {
    chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";
    guaranteed += "!@#$%^&*()_+-=[]{}|;:,.<>?"[secureRandomInt(28)];
  }

  if (!chars) chars = "abcdefghijklmnopqrstuvwxyz"; // fallback

  let password = guaranteed;

  for (let i = guaranteed.length; i < config.length; i++) {
    password += chars[secureRandomInt(chars.length)];
  }

  // Shuffle
  const arr = password.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join("");
}

function handleFocusIn(e) {
  const target = e.target;
  if (target && target.tagName === "INPUT" && target.type === "password" && !target.value.trim()) {
    const password = generatePassword();
    target.value = password;

    const events = ["input", "change", "keyup", "keydown"];
    events.forEach(ev => {
      target.dispatchEvent(new Event(ev, { bubbles: true, cancelable: true }));
    });
  }
}

loadConfig();
document.addEventListener("focusin", handleFocusIn, false);